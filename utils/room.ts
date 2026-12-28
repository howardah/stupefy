/** Capital runs, words, other scripts, numbers and symbols such as emoji. */
const WORDS = /\p{Lu}+(?!\p{Ll})|\p{Lu}?\p{Ll}+|[\p{L}\p{M}]+|\p{N}+|\p{So}+/gu;
const ACCENTS_AND_APOSTROPHES = /[\u0300-\u036f'’]/g;

export function normalizeRoomName(room: string): string {
  return room.trim();
}

/** The camel-cased name rooms are stored under, so "Great Hall" and "great-hall" are one room. */
export function normalizeRoomKey(room: string): string {
  const words = room.normalize("NFD").replace(ACCENTS_AND_APOSTROPHES, "").match(WORDS) ?? [];

  return words
    .map((word, index) => {
      const lower = word.toLowerCase();
      return index === 0 ? lower : lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join("");
}
