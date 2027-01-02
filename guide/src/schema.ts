import Ajv, { type ErrorObject, type ValidateFunction } from "ajv";
import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";

const DATA_ROOT = join(import.meta.dir, "../../data");

const TOP_LEVEL: Record<string, string> = {
   "confidants.json": "roster.schema.json",
   "outings.json": "outings.schema.json",
   "negotiation.json": "negotiation.schema.json",
   "crosswords.json": "crosswords.schema.json",
   "darts.json": "darts.schema.json",
   "jazzClub.json": "jazzClub.schema.json",
   "twinOutings.json": "twinOutings.schema.json",
   "fusion/personas.json": "personas.schema.json",
   "fusion/fusionChart.json": "fusionChart.schema.json",
   "fusion/specialRecipes.json": "specialRecipes.schema.json",
   "fusion/treasureRules.json": "treasureRules.schema.json",
   "fusion/wardenRequests.json": "wardenRequests.schema.json",
};

function ajv(): Ajv {
   // Nullable point cells are `integer | null` with a range. Ajv's strict mode rejects that union unless this is set.
   return new Ajv({ allErrors: true, strict: true, allowUnionTypes: true });
}

function formatError(error: ErrorObject): string {
   return `${error.instancePath || "/"} ${error.message ?? "invalid"}`;
}

export function schemaNameFor(relativePath: string): string | undefined {
   if (relativePath.startsWith("confidants/") && !relativePath.slice("confidants/".length).includes("/")) {
      return "confidant.schema.json";
   }
   return TOP_LEVEL[relativePath];
}

export function documentErrors(schema: object, document: unknown): string[] {
   const validate = ajv().compile(schema);
   if (validate(document)) return [];
   return (validate.errors ?? []).map(formatError);
}

function jsonFiles(directory: string, root: string): string[] {
   const found: string[] = [];
   for (const entry of readdirSync(directory, { withFileTypes: true })) {
      if (entry.name === "schema") continue;
      const full = join(directory, entry.name);
      if (entry.isDirectory()) found.push(...jsonFiles(full, root));
      else if (entry.name.endsWith(".json")) found.push(relative(root, full));
   }
   return found;
}

export function schemaDirectoryErrors(root = DATA_ROOT): string[] {
   const errors: string[] = [];
   const files = jsonFiles(root, root).sort();
   const present = new Set(files);
   for (const expected of Object.keys(TOP_LEVEL)) {
      if (!present.has(expected)) errors.push(`${expected}: missing`);
   }

   const compiler = ajv();
   const validators = new Map<string, ValidateFunction>();
   const validatorFor = (schemaFile: string): ValidateFunction => {
      const cached = validators.get(schemaFile);
      if (cached) return cached;
      const schema = JSON.parse(readFileSync(join(root, "schema", schemaFile), "utf8")) as object;
      const validate = compiler.compile(schema);
      validators.set(schemaFile, validate);
      return validate;
   };

   for (const file of files) {
      const schemaFile = schemaNameFor(file);
      if (!schemaFile) {
         errors.push(`${file}: no schema`);
         continue;
      }
      const document = JSON.parse(readFileSync(join(root, file), "utf8")) as unknown;
      const validate = validatorFor(schemaFile);
      if (!validate(document)) {
         for (const error of validate.errors ?? []) errors.push(`${file}: ${formatError(error)}`);
      }
   }
   return errors;
}
