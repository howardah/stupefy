import type { House } from "../types";
import { titleCase } from "./core";

/** Names whose punctuation cannot be worked out from the stored id. */
const SPECIAL_NAMES: Record<string, string> = {
  // The stored phase name is misspelled.
  ressurection_stone: "Resurrection Stone",
  weasleys_wizard_weezes: "Weasleys' Wizard Weezes",
  wizards_duel: "Wizard's Duel",
};

const HOUSE_NAMES: Record<Exclude<House, "">, string> = {
  G: "Gryffindor",
  H: "Hufflepuff",
  R: "Ravenclaw",
  S: "Slytherin",
};

/** Turns a stored card, action or phase id, such as `diagon_alley`, into the name players know. */
export function cardDisplayName(id: string): string {
  return SPECIAL_NAMES[id] ?? titleCase(id.replace(/[_-]/g, " "));
}

export function houseName(house: House | undefined): string {
  return house ? HOUSE_NAMES[house] : "";
}
