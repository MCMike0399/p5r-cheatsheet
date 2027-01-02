import type { JazzClubSkill } from "../types";

/**
 * Kichijoji Jazz Club — the other way to spend an evening with a Confidant.
 * Unlocked at Justice (Akechi) Rank 4; night only. Whoever you bring keeps the
 * bonus permanently, and it carries into New Game+.
 *
 * On Sundays the drink teaches a skill instead of raising stats, and *which*
 * skill depends only on the date — so the calendar below is the whole trick.
 */
export const jazzClubDrinks: { day: string; effect: string }[] = [
   { day: "Monday", effect: "Level +1, HP +20" },
   { day: "Tuesday", effect: "Str / End / Luck +1, plus a bonus +1 to one of them" },
   { day: "Wednesday", effect: "Level +1, SP +10" },
   { day: "Thursday", effect: "Mag / Agi / Luck +1, plus a bonus +1 to one of them" },
   { day: "Friday", effect: "Str, Mag, End, Agi, Luck +1, HP +10, SP +5" },
   { day: "Saturday", effect: "Varies by date through the weekday drinks; story events can interrupt the rotation" },
   { day: "Sunday", effect: "Teaches a skill — see the dates below" },
];

/** Sunday skill schedule. Futaba gets her own Support boosts instead. */
export const jazzClubSkills: JazzClubSkill[] = [
   { date: "6/26", skill: "Tetrakarn" },
   { date: "7/3", skill: "Matarukaja" },
   { date: "7/17", skill: "Marakukaja" },
   { date: "7/31", skill: "Masukukaja" },
   { date: "8/7", skill: "Matarunda" },
   { date: "8/14", skill: "Marakunda" },
   { date: "8/28", skill: "Masukunda" },
   { date: "9/4", skill: "Charge" },
   { date: "9/25", skill: "Concentrate" },
   { date: "10/2", skill: "Tetrakarn" },
   { date: "10/9", skill: "Matarukaja" },
   { date: "10/16", skill: "Marakukaja" },
   { date: "10/23", skill: "Masukukaja" },
   { date: "10/30", skill: "Makarakarn" },
   { date: "11/6", skill: "Matarunda" },
   { date: "11/13", skill: "Marakunda" },
   { date: "11/27", skill: "Masukunda" },
   { date: "12/4", skill: "Heat Riser" },
   { date: "12/11", skill: "Debilitate" },
   { date: "1/15", skill: "Ali Dance" },
   { date: "1/22", skill: "Arms Master" },
   { date: "1/29", skill: "Spell Master" },
];

export const jazzClubFutaba: string[] = [
   "Support Boost 1 — may cast Masukunda",
   "Support Boost 2 — may cast Masukunda or Marakunda",
   "Support Boost 3 — may cast Masukunda, Marakunda or Matarunda",
   "Support Chance Up — raises the odds of Moral Support",
];
