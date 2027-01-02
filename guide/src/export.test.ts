import { expect, test } from "bun:test";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { assertArcana, assertDate, renderExport, stalePaths } from "../../scripts/export-ios-data";

const root = join(import.meta.dir, "../..");

test("an unknown arcana and a non M/D date are rejected", () => {
   expect(() => assertArcana("Love", "fixture")).toThrow(/unknown arcana/);
   expect(() => assertDate("June 26", "fixture")).toThrow(/expected M\/D/);
   expect(assertDate("6/26", "fixture")).toBe("6/26");
});

test("a byte that differs fails the export check", () => {
   const dir = mkdtempSync(join(tmpdir(), "p5r-export-"));
   try {
      const path = join(dir, "guide.json");
      writeFileSync(path, "{}\n");
      expect(stalePaths([[path, "{\"ok\":true}\n"]])).toEqual([path]);
      expect(stalePaths([[path, "{}\n"]])).toEqual([]);
      expect(stalePaths([[join(dir, "missing.json"), "{}\n"]])).toEqual([join(dir, "missing.json")]);
   } finally {
      rmSync(dir, { recursive: true, force: true });
   }
});

test("the committed iOS export matches this data", () => {
   for (const [path, text] of renderExport().files) {
      expect(readFileSync(join(root, path), "utf8")).toBe(text);
   }
});
