import { expect, test } from "bun:test";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { documentErrors, schemaDirectoryErrors } from "./schema";

const dataRoot = join(import.meta.dir, "../../data");
const readJson = (path: string) => JSON.parse(readFileSync(path, "utf8")) as unknown;

test("the stored facts match their schemas", () => {
   expect(schemaDirectoryErrors()).toEqual([]);
});

test("a numeric choice value fails, and the stored string does not", () => {
   const schema = readJson(join(dataRoot, "schema/confidant.schema.json")) as object;
   const broken = [{ rank: "Rank 1", responses: [{ response: "Response 1", values: [0] }] }];
   const stored = [{ rank: "Rank 1", responses: [{ response: "Response 1", values: ["Fine. +0"] }] }];
   expect(documentErrors(schema, broken).length).toBeGreaterThan(0);
   expect(documentErrors(schema, stored)).toEqual([]);
});

test("a jazz date written as a month name fails, and 6/26 does not", () => {
   const schema = readJson(join(dataRoot, "schema/jazzClub.schema.json")) as object;
   const document = readJson(join(dataRoot, "jazzClub.json")) as { skills: { date: string }[] };
   expect(documentErrors(schema, document)).toEqual([]);
   const broken = structuredClone(document);
   broken.skills[0].date = "June 26";
   expect(documentErrors(schema, broken).length).toBeGreaterThan(0);
});

test("an extra field fails", () => {
   const schema = readJson(join(dataRoot, "schema/crosswords.schema.json")) as object;
   const broken = [{ clue: "How school years are divided", answer: "Semesters", extra: true }];
   expect(documentErrors(schema, broken).length).toBeGreaterThan(0);
});

test("a json file with no schema fails", () => {
   const dir = mkdtempSync(join(tmpdir(), "p5r-schema-"));
   try {
      mkdirSync(join(dir, "schema"));
      writeFileSync(join(dir, "notes.json"), "{}\n");
      expect(schemaDirectoryErrors(dir)).toContain("notes.json: no schema");
   } finally {
      rmSync(dir, { recursive: true, force: true });
   }
});
