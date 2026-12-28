import { describe, expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { buildMainDeck } from "../game-data/build-main-deck";
import { CHARACTER_CATALOG } from "../game-data/character-catalog";
import { MAIN_DECK_CATALOG } from "../game-data/main-deck-catalog";
import { CHARACTER_INDEX, DECK_INDEX, DECK_SIZE, searchIndex } from "./card-index";
import { chapterPath, findChapter, nextChapter } from "./chapters";
import { ROLE_COUNTS, ROLE_GUIDE } from "./role-guide";

const deckEntries = DECK_INDEX.flatMap((group) => group.entries);
const characterEntries = CHARACTER_INDEX.flatMap((group) => group.entries);

describe("the rulebook's card indexes", () => {
  test("describe every card in the deck once, with how many there are", () => {
    expect(deckEntries.map((entry) => entry.id).toSorted()).toEqual(
      MAIN_DECK_CATALOG.map((card) => card.name).toSorted(),
    );
    expect(DECK_SIZE).toBe(buildMainDeck().length);
    const stupefy = deckEntries.find((entry) => entry.id === "stupefy");
    expect(stupefy?.details).toEqual(["25 in the deck", "Gray border"]);
  });

  test("describe every character once", () => {
    expect(characterEntries.map((entry) => entry.id).toSorted()).toEqual(
      CHARACTER_CATALOG.map((character) => character.fileName).toSorted(),
    );
    expect(characterEntries.filter((entry) => !entry.text)).toEqual([]);
  });

  test("have a picture for every entry", () => {
    const missing = [...deckEntries, ...characterEntries, ...ROLE_GUIDE].filter(
      ({ art }) => !existsSync(`${import.meta.dir}/../../public/images/stupefy/${art}.jpg`),
    );
    expect(missing).toEqual([]);
  });

  test("can be searched by several words in any order", () => {
    const names = (search: string) =>
      searchIndex(DECK_INDEX, search).flatMap((group) => group.entries.map(({ name }) => name));
    expect(names("WAND larch")).toEqual(["Larch Wand"]);
    expect(names("no such card")).toEqual([]);
    expect(names("  ")).toHaveLength(MAIN_DECK_CATALOG.length);
  });
});

test("the role table accounts for every player", () => {
  expect(ROLE_COUNTS.map(({ players }) => players)).toEqual([2, 3, 4, 5, 6, 7, 8, 9]);
  for (const { counts, players } of ROLE_COUNTS) {
    expect(counts.reduce((total, count) => total + count, 0)).toBe(players);
  }
});

test("chapters are found by id and lead on to the next one", () => {
  expect(findChapter("turns")?.title).toBe("Your turn");
  expect(findChapter("nonsense")).toBeUndefined();
  expect(nextChapter("overview")?.id).toBe("turns");
  expect(nextChapter("characters")).toBeUndefined();
  expect(chapterPath("overview")).toBe("/rules");
  expect(chapterPath("cards")).toBe("/rules/cards");
});
