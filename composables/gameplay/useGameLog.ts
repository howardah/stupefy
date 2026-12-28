import type { Ref } from "vue";
import type { GameLogEntry, GameState } from "~/utils/types";

/** Newest results first. Those that arrive while the player is watching are also announced. */
export function useGameLog(
  roomState: Ref<GameState | null | undefined>,
  announce: (entry: GameLogEntry) => void,
) {
  const log = computed(() => roomState.value?.log ?? []);
  const lastId = (entries: GameLogEntry[]) => entries.at(-1)?.id ?? 0;

  watch(log, (entries, previous) => {
    // A rematch starts a new log, so its ids begin again.
    const seenId = lastId(entries) < lastId(previous) ? 0 : lastId(previous);
    entries.filter((entry) => entry.id > seenId).forEach(announce);
  });

  return { logEntries: computed(() => log.value.toReversed()) };
}
