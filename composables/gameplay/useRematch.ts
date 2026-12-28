import type { Ref } from "vue";
import type { BoardAlert, PlayQuery } from "~/utils/types";
import { requestErrorMessage } from "~/utils/request-error";

interface UseRematchOptions {
  api: Pick<ReturnType<typeof useDatabaseApi>, "reopenRoom">;
  playQuery: Ref<PlayQuery>;
  pushAlert: (message: string, tone?: BoardAlert["tone"]) => void;
}

/** Takes a player from a finished game back to the same waiting room, in the same seat. */
export function useRematch({ api, playQuery, pushAlert }: UseRematchOptions) {
  const isReopening = ref(false);

  async function playAgain() {
    const { id, room } = playQuery.value;
    isReopening.value = true;

    try {
      await api.reopenRoom({ playerId: id, room });
      await navigateTo({ path: "/waiting-room", query: { id, room } });
    } catch (error) {
      console.error("[play] The room could not be reopened.", error);
      pushAlert(requestErrorMessage(error, "The room could not be reopened. Try again."), "error");
    } finally {
      isReopening.value = false;
    }
  }

  return { isReopening, playAgain };
}
