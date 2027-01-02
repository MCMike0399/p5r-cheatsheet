/**
 * Export data/ to the JSON bundled by the iOS app.
 *
 * Facts stay in data/. This script only normalises shape, and it exits 1
 * naming the record when something is unexpected. Output is deterministic:
 * fixed key order, no timestamps.
 *
 * A confidant id is a slug of the display name (`Ann Takamaki` → `ann-takamaki`).
 * A negotiation id is `neg-` plus the first 10 hex digits of the SHA-256 of the
 * question text, so editing the question changes the id on purpose.
 *
 *   bun run ios:data
 *   bun run ios:data --check
 */
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

import {
   asParsed,
   bestDiffers,
   bestIndices,
   byDate,
   crosswordData,
   dartsData,
   fusionEngine,
   jazzClubDrinks,
   jazzClubFutaba,
   jazzClubSkills,
   loadData,
   parseResponse,
   sortRecipes,
   twinOutingsData,
   type NegotiationAnswer,
   type Outing,
   type OutingChoice,
   type ParsedChoice,
   type Personality,
} from "@p5r/guide";

const SCHEMA_VERSION = 1;

const GUIDE_PATH = "ios/GuideKit/Sources/GuideKit/Resources/guide.json";
const FUSION_PATH = "ios/GuideKit/Sources/GuideKit/Resources/fusion.json";
const EXPECTED_PATH = "ios/GuideKit/Tests/GuideKitTests/Fixtures/expected.json";

const ARCANA = [
   "Fool",
   "Magician",
   "Priestess",
   "Empress",
   "Emperor",
   "Hierophant",
   "Lovers",
   "Chariot",
   "Justice",
   "Hermit",
   "Fortune",
   "Strength",
   "Hanged Man",
   "Death",
   "Temperance",
   "Devil",
   "Tower",
   "Star",
   "Moon",
   "Sun",
   "Judgement",
   "Councillor",
   "Faith",
   "World",
] as const;

const OUTING_KINDS = ["invitation", "outing", "study", "movie", "leblanc", "trip"] as const;
const PERSONALITIES = ["gloomy", "irritable", "timid", "upbeat"] as const;

const OUTCOMES: Record<string, "good" | "ok" | "bad" | "unknown"> = {
   "GOOD🎶": "good",
   "OK💦": "ok",
   "BAD💢": "bad",
   "-": "unknown",
};

export class ExportRejection extends Error {
   constructor(message: string) {
      super(message);
      this.name = "ExportRejection";
   }
}

function fail(message: string): never {
   throw new ExportRejection(message);
}

function slug(name: string): string {
   const value = name
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
   if (!value) fail(`Cannot make a slug from "${name}"`);
   return value;
}

function negotiationId(question: string): string {
   return `neg-${createHash("sha256").update(question).digest("hex").slice(0, 10)}`;
}

/** Drop null and undefined so Swift optionals decode as missing keys. Keep 0 and false. */
function omitEmpty(value: unknown): unknown {
   if (Array.isArray(value)) return value.map(omitEmpty);
   if (value && typeof value === "object") {
      const out: Record<string, unknown> = {};
      for (const [key, entry] of Object.entries(value)) {
         if (entry === null || entry === undefined) continue;
         out[key] = omitEmpty(entry);
      }
      return out;
   }
   return value;
}

export function assertArcana(value: string | undefined, where: string): string {
   if (!value || !ARCANA.includes(value as (typeof ARCANA)[number])) fail(`${where}: unknown arcana "${value ?? ""}"`);
   return value;
}

export function assertDate(value: string, where: string): string {
   const match = /^(\d{1,2})\/(\d{1,2})$/.exec(value);
   if (!match) fail(`${where}: expected M/D, got "${value}"`);
   const month = Number(match[1]);
   const day = Number(match[2]);
   if (month < 1 || month > 12 || day < 1 || day > 31) fail(`${where}: date out of range "${value}"`);
   return value;
}

function assertPoints(value: number | null, where: string): number | null {
   if (value === null) return null;
   if (!Number.isInteger(value)) fail(`${where}: point value ${value} is not an integer`);
   return value;
}

function exportChoice(choice: ParsedChoice, extras: { number?: number | null; guests?: unknown }): Record<string, unknown> {
   return {
      number: extras.number ?? null,
      text: choice.text,
      withMatch: choice.points,
      withoutMatch: choice.wo,
      tag: choice.tag,
      guests: extras.guests ?? null,
   };
}

function exportGuests(choice: OutingChoice, ids: Map<string, string>, where: string): Record<string, unknown>[] | null {
   const also = choice.also ?? {};
   const names = Object.keys(also).sort();
   if (names.length === 0 && choice.alsoWo && Object.keys(choice.alsoWo).length > 0) {
      fail(`${where}: guest points without a with-match value`);
   }
   if (names.length === 0) return null;
   return names.map((name) => {
      const id = ids.get(name);
      if (!id) fail(`${where}: unknown confidant "${name}" in a guest payout`);
      const withMatch = also[name];
      if (withMatch === undefined || !Number.isInteger(withMatch)) fail(`${where}: guest points for ${name} are missing`);
      const without = choice.alsoWo?.[name];
      if (without !== undefined && !Number.isInteger(without)) fail(`${where}: alternate guest points for ${name} are not an integer`);
      return {
         confidant: id,
         withMatch,
         withoutMatch: without ?? null,
      };
   });
}

function bestSnapshot(id: string, choices: ParsedChoice[]): Record<string, unknown> {
   return {
      id,
      withMatch: [...bestIndices(choices, true)].sort((a, b) => a - b),
      withoutMatch: [...bestIndices(choices, false)].sort((a, b) => a - b),
      varies: bestDiffers(choices),
   };
}

function exportGuide(): { guide: unknown; expected: unknown; fusion: string; counts: Record<string, number> } {
   const { confidants, negotiations, outings } = loadData();
   const ids = new Map<string, string>();
   for (const confidant of confidants) {
      const id = slug(confidant.name);
      if (ids.has(confidant.name) || [...ids.values()].includes(id)) fail(`Duplicate confidant slug for ${confidant.name}`);
      ids.set(confidant.name, id);
   }

   const rankTitles = new Set<string>();
   const prompts: Record<string, unknown>[] = [];
   let rankCount = 0;
   let rankPromptCount = 0;
   let rankChoiceCount = 0;

   const exportedConfidants = confidants.map((confidant) => {
      const id = ids.get(confidant.name)!;
      const seenRanks = new Set<string>();
      const ranks = confidant.ranks.map((rank) => {
         if (seenRanks.has(rank.rank)) fail(`${confidant.name}: duplicate rank title "${rank.rank}"`);
         seenRanks.add(rank.rank);
         rankTitles.add(`${id}:${rank.rank}`);
         rankCount++;
         return {
            title: rank.rank,
            prompts: rank.responses.map((response, promptIndex) => {
               if (response.wo && response.wo.length !== response.values.length) {
                  fail(`${confidant.name} ${rank.rank}: wo length does not match values`);
               }
               const parsed = parseResponse(response);
               rankPromptCount++;
               rankChoiceCount += parsed.length;
               parsed.forEach((choice, index) => {
                  if (choice.points === null) fail(`${confidant.name} ${rank.rank} choice ${index + 1}: points did not parse`);
                  assertPoints(choice.points, `${confidant.name} ${rank.rank}`);
                  assertPoints(choice.wo, `${confidant.name} ${rank.rank}`);
               });
               prompts.push(bestSnapshot(`rank:${id}:${rank.rank}:${promptIndex}`, parsed));
               return {
                  title: response.response,
                  choices: parsed.map((choice) => exportChoice(choice, {})),
               };
            }),
         };
      });
      return {
         id,
         name: confidant.name,
         shortName: confidant.shortName ?? fail(`${confidant.name}: missing short name`),
         arcana: assertArcana(confidant.arcana, confidant.name),
         ranks,
      };
   });

   const seenOutingIds = new Set<string>();
   let outingChoiceCount = 0;
   const exportedOutings = outings.map((outing) => exportOuting(outing, ids, seenOutingIds, prompts, (count) => (outingChoiceCount += count)));

   const seenQuestions = new Set<string>();
   const exportedNegotiations = negotiations.map((negotiation) => {
      const id = negotiationId(negotiation.question);
      if (seenQuestions.has(negotiation.question) || seenQuestions.has(id)) fail(`Duplicate negotiation question: ${negotiation.question}`);
      seenQuestions.add(negotiation.question);
      seenQuestions.add(id);
      return {
         id,
         question: negotiation.question,
         shadows: negotiation.shadows ?? [],
         answers: negotiation.answers.map((answer, index) => exportAnswer(answer, `${id} answer ${index + 1}`)),
      };
   });

   const personas = fusionEngine.allPersonas();
   const personaIndex = new Map<string, number>();
   personas.forEach((persona, index) => {
      if (personaIndex.has(persona.name)) fail(`Duplicate persona name ${persona.name}`);
      personaIndex.set(persona.name, index);
   });
   const levelOf = (name: string) => fusionEngine.getPersona(name)?.level ?? 0;
   let recipeCount = 0;
   const recipes = personas.map((persona) => {
      const sorted = sortRecipes(fusionEngine.recipesFor(persona.name), levelOf);
      recipeCount += sorted.length;
      return sorted.map((recipe) =>
         recipe.ingredients.map((name) => {
            const index = personaIndex.get(name);
            if (index === undefined) fail(`Recipe for ${persona.name} uses unknown persona ${name}`);
            return index;
         }),
      );
   });

   const datedOutings = outings
      .filter((outing) => outing.date)
      .slice()
      .sort(byDate)
      .map((outing) => outing.id);

   const guide = {
      schemaVersion: SCHEMA_VERSION,
      confidants: exportedConfidants,
      outings: exportedOutings,
      negotiations: exportedNegotiations,
      crosswords: crosswordData.map((item, index) => ({ number: index + 1, clue: item.clue, answer: item.answer })),
      darts: dartsData.map((item) => ({ character: item.character, encouragement: item.encouragement })),
      twinOutings: twinOutingsData.map((item) => ({
         location: item.location,
         availableDate: item.availableDate,
         requirements: item.requirements,
         rewards: item.rewards,
      })),
      jazzClub: {
         drinks: jazzClubDrinks.map((drink) => ({ day: drink.day, effect: drink.effect })),
         skills: jazzClubSkills.map((skill) => ({ date: assertDate(skill.date, `Jazz Club ${skill.skill}`), skill: skill.skill })),
         futaba: jazzClubFutaba,
      },
      personas: personas.map((persona) => ({
         name: persona.name,
         arcana: assertArcana(persona.arcana, persona.name),
         level: persona.level,
         obtain: persona.dlc ? "dlc" : persona.treasure ? "treasure" : persona.special ? "special" : "fuse",
      })),
   };

   const expected = {
      schemaVersion: SCHEMA_VERSION,
      datedOutings,
      prompts,
   };

   const fusionLines = recipes.map((list) => `      ${JSON.stringify(list)}`);
   const fusion = `{\n   "schemaVersion": ${SCHEMA_VERSION},\n   "recipes": [\n${fusionLines.join(",\n")}\n   ]\n}\n`;

   return {
      guide: omitEmpty(guide),
      expected: omitEmpty(expected),
      fusion,
      counts: {
         confidants: confidants.length,
         ranks: rankCount,
         rankPrompts: rankPromptCount,
         rankChoices: rankChoiceCount,
         outings: outings.length,
         outingChoices: outingChoiceCount,
         negotiations: negotiations.length,
         personas: personas.length,
         recipes: recipeCount,
         datedOutings: datedOutings.length,
         prompts: prompts.length,
         rankTitles: rankTitles.size,
      },
   };
}

function exportOuting(
   outing: Outing,
   ids: Map<string, string>,
   seenIds: Set<string>,
   prompts: Record<string, unknown>[],
   addChoices: (count: number) => void,
): Record<string, unknown> {
   if (seenIds.has(outing.id)) fail(`Duplicate outing id ${outing.id}`);
   seenIds.add(outing.id);
   const host = ids.get(outing.confidant);
   if (!host) fail(`${outing.id}: unknown host "${outing.confidant}"`);
   if (!OUTING_KINDS.includes(outing.kind)) fail(`${outing.id}: unknown kind "${outing.kind}"`);
   const guests = (outing.with ?? []).map((name) => ids.get(name) ?? fail(`${outing.id}: unknown guest "${name}"`));
   let choiceCount = 0;
   const exportedPrompts = outing.prompts.map((prompt, promptIndex) => {
      const parsed = prompt.choices.map(asParsed);
      choiceCount += parsed.length;
      parsed.forEach((choice) => {
         assertPoints(choice.points, outing.id);
         assertPoints(choice.wo, outing.id);
      });
      prompts.push(bestSnapshot(`outing:${outing.id}:${promptIndex}`, parsed));
      return {
         speaker: prompt.speaker ?? null,
         title: prompt.prompt ?? null,
         choices: prompt.choices.map((choice, index) =>
            exportChoice(parsed[index], {
               number: choice.index ?? null,
               guests: exportGuests(choice, ids, `${outing.id} choice ${index + 1}`),
            }),
         ),
      };
   });
   addChoices(choiceCount);
   return {
      id: outing.id,
      confidant: host,
      kind: outing.kind,
      title: outing.title,
      location: outing.location ?? null,
      date: outing.date ? assertDate(outing.date, outing.id) : null,
      invitedOn: outing.invitedOn ? assertDate(outing.invitedOn, `${outing.id} invitedOn`) : null,
      time: outing.time ?? null,
      guests: guests.length > 0 ? guests : null,
      requires: outing.requires ?? null,
      rewards: outing.rewards ?? null,
      gift: outing.gift ?? null,
      note: outing.note ?? null,
      partial: outing.partial ? true : null,
      unverified: outing.unverified ? true : null,
      prompts: exportedPrompts,
   };
}

function exportAnswer(answer: NegotiationAnswer, where: string): Record<string, unknown> {
   const outcomes = Object.fromEntries(
      PERSONALITIES.map((personality) => {
         const raw = answer[personality];
         const outcome = OUTCOMES[raw];
         if (!outcome) fail(`${where}: unexpected ${personality} outcome "${raw}"`);
         return [personality, outcome];
      }),
   );
   const unconfirmed = (answer.unconfirmed ?? []).map((personality) => {
      if (!PERSONALITIES.includes(personality as Personality)) fail(`${where}: unknown unconfirmed personality "${personality}"`);
      return personality;
   });
   const ordered = PERSONALITIES.filter((personality) => unconfirmed.includes(personality));
   return {
      text: answer.answer,
      ...outcomes,
      unconfirmed: ordered.length > 0 ? ordered : null,
   };
}

export function renderExport(): { files: [string, string][]; counts: Record<string, number> } {
   const { guide, expected, fusion, counts } = exportGuide();
   return {
      counts,
      files: [
         [GUIDE_PATH, `${JSON.stringify(guide, null, 3)}\n`],
         [FUSION_PATH, fusion],
         [EXPECTED_PATH, `${JSON.stringify(expected, null, 3)}\n`],
      ],
   };
}

export function stalePaths(files: [string, string][]): string[] {
   return files
      .filter(([path, text]) => {
         try {
            return readFileSync(path, "utf8") !== text;
         } catch {
            return true;
         }
      })
      .map(([path]) => path);
}

function writeFiles(check: boolean): void {
   const { files, counts } = renderExport();

   if (check) {
      const stale = stalePaths(files);
      if (stale.length > 0) {
         for (const path of stale) console.error(`${path} is stale. Run bun run ios:data`);
         process.exit(1);
      }
      console.log("ios data is current");
      return;
   }

   for (const [path, text] of files) {
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, text);
   }
   console.log(JSON.stringify(counts));
}

if (import.meta.main) {
   try {
      writeFiles(process.argv.includes("--check"));
   } catch (error) {
      if (error instanceof ExportRejection) {
         console.error(error.message);
         process.exit(1);
      }
      throw error;
   }
}
