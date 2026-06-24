/**
 * FROZEN CONTRACT — Persona fusion feature.
 *
 * Authored by the Expert during the substrate-freeze step. Every fusion data,
 * engine, and UI worker codes against THESE types. Do NOT change a signature
 * here without flagging the Expert — a change ripples across every fusion packet.
 *
 * Shapes are intentionally minimal: only what the fusion guide needs
 * (search a persona, see how to make it, traverse/backtrack the recipe graph,
 * and validate against the Caroline & Justine "Strength" fusion requests).
 */

/** The 24 Persona 5 Royal arcana (includes Royal-only Councillor & Faith). */
export type Arcana =
   | "Fool"
   | "Magician"
   | "Priestess"
   | "Empress"
   | "Emperor"
   | "Hierophant"
   | "Lovers"
   | "Chariot"
   | "Justice"
   | "Hermit"
   | "Fortune"
   | "Strength"
   | "Hanged Man"
   | "Death"
   | "Temperance"
   | "Devil"
   | "Tower"
   | "Star"
   | "Moon"
   | "Sun"
   | "Judgement"
   | "Councillor"
   | "Faith"
   | "World";

/** Canonical display order for arcana (used by filters/sorts). */
export const ARCANA_ORDER: Arcana[] = [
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
];

/** A single persona in the compendium. `name` is the unique key everywhere. */
export interface Persona {
   name: string;
   arcana: Arcana;
   /** Base level (the level it fuses to / is registered at). */
   level: number;
   /** Special fusion only (made by an exact recipe, not the arcana chart). */
   special?: boolean;
   /** Treasure demon (Regent, Koh-i-Noor, etc.) — not a normal fusion result. */
   treasure?: boolean;
   /** DLC persona — obtainable only via DLC, never fused. */
   dlc?: boolean;
   /** Story/locked or otherwise not obtainable as a normal fusion result. */
   max?: boolean;
   note?: string;
}

/**
 * Arcana fusion chart: chart[a][b] = resulting arcana when fusing an `a`
 * persona with a `b` persona. Symmetric (chart[a][b] === chart[b][a]).
 * Same-arcana fusion (chart[a][a]) resolves to `a` and fuses DOWN.
 */
export type FusionChart = Partial<Record<Arcana, Partial<Record<Arcana, Arcana>>>>;

/** An exact special-fusion recipe (2+ specific personas → one result). */
export interface SpecialRecipe {
   result: string;
   ingredients: string[];
}

export type RecipeKind = "dyad" | "special" | "triad";

/** A computed way to PRODUCE a target persona (reverse fusion output). */
export interface Recipe {
   result: string;
   resultArcana: Arcana;
   /** Persona names: exactly 2 for a dyad, N for a special/triad recipe. */
   ingredients: string[];
   kind: RecipeKind;
   note?: string;
}

/** How a persona is obtained — drives node styling in the graph UI. */
export type Obtainability = "fuse" | "special" | "treasure" | "dlc" | "base";

/** One node of the fusion graph: a persona plus the recipes that make it. */
export interface FusionTreeNode {
   persona: Persona;
   /** All recipes that produce `persona` (empty if it can't be fused). */
   recipes: Recipe[];
   obtainable: Obtainability;
}

/**
 * A Caroline & Justine (Strength confidant) advanced-fusion request.
 * This set is the acceptance test for the engine: every `persona` here MUST
 * resolve to at least one recipe via `recipesFor`.
 */
export interface WardenRequest {
   /** Confidant rank this request unlocks (1-10). */
   rank: number;
   persona: string;
   reward: string;
   note?: string;
}

/**
 * FROZEN ENGINE API. The fusion UI imports and calls this; the engine packet
 * implements it. UI workers may rely on every method existing with this exact
 * signature even before the engine math lands (stub returns safe empties).
 */
export interface FusionEngine {
   /** Every persona in the compendium. */
   allPersonas(): Persona[];
   /** Arcana present in the loaded data, in canonical order. */
   arcanaList(): Arcana[];
   getPersona(name: string): Persona | undefined;
   /** Fuzzy search by persona name or arcana (case-insensitive). */
   searchPersonas(query: string): Persona[];
   /** Reverse fusion: every recipe that PRODUCES `name`. */
   recipesFor(name: string): Recipe[];
   /** Forward fusion: the persona produced by fusing `a` + `b`. */
   fuse(a: string, b: string): Persona | undefined;
   /** One graph node: the persona + how to make it. Drives traversal/backtrack. */
   node(name: string): FusionTreeNode | undefined;
   /** The Caroline & Justine fusion-request validation set. */
   wardenRequests(): WardenRequest[];
}
