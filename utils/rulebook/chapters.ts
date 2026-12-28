export const RULEBOOK_CHAPTERS = [
  { id: "overview", icon: "i-lucide-book-open", title: "Overview" },
  { id: "turns", icon: "i-lucide-hourglass", title: "Your turn" },
  { id: "combat", icon: "i-lucide-shield", title: "Attack and defense" },
  { id: "cards", icon: "i-lucide-layers", title: "Card index" },
  { id: "characters", icon: "i-lucide-users", title: "Character index" },
] as const;

export type RulebookChapter = (typeof RULEBOOK_CHAPTERS)[number];
export type RulebookChapterId = RulebookChapter["id"];

export function findChapter(id: unknown): RulebookChapter | undefined {
  return RULEBOOK_CHAPTERS.find((chapter) => chapter.id === id);
}

export function nextChapter(id: RulebookChapterId): RulebookChapter | undefined {
  return RULEBOOK_CHAPTERS[RULEBOOK_CHAPTERS.findIndex((chapter) => chapter.id === id) + 1];
}

/** The overview lives at `/rules` itself. */
export function chapterPath(id: RulebookChapterId): string {
  return id === "overview" ? "/rules" : `/rules/${id}`;
}
