import type { CharacterCard, House } from "../types";
import { CHARACTER_CATALOG } from "../game-data/character-catalog";
import { MAIN_DECK_CATALOG } from "../game-data/main-deck-catalog";
import { cardDisplayName, houseName } from "../gameplay/card-names";
import { isGrayCard } from "../gameplay/powers";
import { isCharacterPowerName } from "../types";
import { CARD_GROUPS, CHARACTER_TEXT } from "./card-text";

export interface IndexEntry {
  /** Path under `/images/stupefy/`, without the extension. */
  art: string;
  details: string[];
  house?: House;
  id: string;
  name: string;
  text: string;
}

export interface IndexGroup {
  description?: string;
  entries: IndexEntry[];
  title: string;
}

function deckEntry(name: string, text: string): IndexEntry {
  const card = MAIN_DECK_CATALOG.find((entry) => entry.name === name);
  if (!card) throw new Error(`The rulebook describes a card that is not in the deck: ${name}`);

  const border = isGrayCard({ name, fileName: name, power: card.power }) ? "Gray" : "Purple";
  return {
    art: card.fileNames?.[0] ?? name,
    details: [`${card.count ?? 1} in the deck`, `${border} border`],
    id: name,
    name: cardDisplayName(name),
    text,
  };
}

function characterEntry(character: CharacterCard): IndexEntry {
  const { fileName, health, house, name } = character;
  return {
    art: `characters/${fileName}`,
    details: [houseName(house) || "No house", `${health} life points`],
    house,
    id: fileName,
    name,
    text: isCharacterPowerName(fileName) ? CHARACTER_TEXT[fileName] : "",
  };
}

export const DECK_SIZE = MAIN_DECK_CATALOG.reduce((total, card) => total + (card.count ?? 1), 0);
export const CHARACTER_COUNT = CHARACTER_CATALOG.length;

export const DECK_INDEX: IndexGroup[] = CARD_GROUPS.map(({ cards, description, title }) => ({
  description,
  entries: Object.entries(cards).map(([name, text]) => deckEntry(name, text)),
  title,
}));

const HOUSES: House[] = ["G", "H", "R", "S", ""];

export const CHARACTER_INDEX: IndexGroup[] = HOUSES.map((house) => ({
  entries: CHARACTER_CATALOG.filter((character) => character.house === house).map(characterEntry),
  title: houseName(house) || "No house",
}));

/** Keeps the entries that contain every word of the search, and drops groups left empty. */
export function searchIndex(groups: IndexGroup[], search: string): IndexGroup[] {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const isMatch = ({ details, name, text }: IndexEntry) => {
    const content = [name, text, ...details].join(" ").toLowerCase();
    return words.every((word) => content.includes(word));
  };

  return groups
    .map((group) => ({ ...group, entries: group.entries.filter(isMatch) }))
    .filter((group) => group.entries.length > 0);
}
