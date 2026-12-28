import type { ComputedRef, Ref } from "vue";
import type { GameState, PlayQuery } from "~/utils/types";
import { createBoardViewState } from "~/utils/gameplay/bootstrap";

interface UseRoomStateOptions {
  playQuery: ComputedRef<PlayQuery>;
  roomState: Ref<GameState | null | undefined>;
}

export function useRoomState(options: UseRoomStateOptions) {
  // Debug mode only: the server sends real hands then, and this decides whether to draw them.
  const isDebugMode = useRuntimeConfig().public.debugMode === true;
  const showCards = ref(isDebugMode);

  const boardState = computed(() =>
    options.roomState.value
      ? {
          ...createBoardViewState(options.roomState.value, options.playQuery.value),
          showCards: isDebugMode && showCards.value,
        }
      : null,
  );

  function toggleCards() {
    showCards.value = !showCards.value;
  }

  return { boardState, isDebugMode, toggleCards };
}
