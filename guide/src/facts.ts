import crosswords from "../../data/crosswords.json";
import darts from "../../data/darts.json";
import jazzClub from "../../data/jazzClub.json";
import twinOutings from "../../data/twinOutings.json";
import type { CrosswordItem, DartsAnswer, JazzClubSkill, TwinOuting } from "./types";

export const crosswordData = crosswords as CrosswordItem[];
export const dartsData = darts as DartsAnswer[];
export const twinOutingsData = twinOutings as TwinOuting[];
export const jazzClubDrinks = jazzClub.drinks;
export const jazzClubSkills = jazzClub.skills as JazzClubSkill[];
export const jazzClubFutaba = jazzClub.futaba;
