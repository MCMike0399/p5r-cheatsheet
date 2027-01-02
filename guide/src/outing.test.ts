import { expect, test } from "bun:test";
import { byDate, dateOrder } from "./outing";
import type { Outing } from "./types";

const dated = (date?: string): Outing => ({ date }) as Outing;

test("the school year runs April through March, so January sorts after December", () => {
   expect(dateOrder("4/1")).toBeLessThan(dateOrder("5/1"));
   expect(dateOrder("12/11")).toBeLessThan(dateOrder("1/15"));
   expect(dateOrder("1/15")).toBeLessThan(dateOrder("3/31"));
   expect(dateOrder(undefined)).toBe(Number.MAX_SAFE_INTEGER);
   expect(byDate(dated("1/15"), dated("12/11"))).toBeGreaterThan(0);
   expect(byDate(dated(), dated("4/1"))).toBeGreaterThan(0);
});
