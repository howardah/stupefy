import { describe, expect, test } from "bun:test";
import { MAIN_DECK_CATALOG } from "../game-data/main-deck-catalog";
import { cardDisplayName, houseName } from "./card-names";

describe("card names", () => {
  test("every card in the deck has a readable name", () => {
    for (const { name } of MAIN_DECK_CATALOG) {
      expect(cardDisplayName(name)).toMatch(/^[A-Z][A-Za-z' ]+$/);
    }
    expect(cardDisplayName("diagon_alley")).toBe("Diagon Alley");
    expect(cardDisplayName("weasleys_wizard_weezes")).toBe("Weasleys' Wizard Weezes");
  });

  test("houses are spelled out", () => {
    expect(houseName("R")).toBe("Ravenclaw");
    expect(houseName("")).toBe("");
    expect(houseName(undefined)).toBe("");
  });
});
