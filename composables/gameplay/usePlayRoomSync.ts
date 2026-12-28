import type { Ref } from "vue";
import type { BoardAlert, GameState, PlayQuery } from "~/utils/types";
import type { GameplayCommand } from "~/utils/gameplay/commands/types";
import { useRealtimeRoom } from "~/composables/gameplay/useRealtimeRoom";
import { createCommandQueue } from "~/utils/gameplay/commands/queue";
import { conflictRoom, requestErrorMessage } from "~/utils/request-error";

interface UsePlayRoomSyncOptions {
  api: Pick<ReturnType<typeof useDatabaseApi>, "getGame" | "sendCommand">;
  playQuery: Ref<PlayQuery>;
  pushAlert: (message: string, tone?: BoardAlert["tone"]) => void;
  roomState: Ref<GameState | null | undefined>;
}

export function usePlayRoomSync({ api, playQuery, pushAlert, roomState }: UsePlayRoomSyncOptions) {
  const seat = computed(() => ({ playerId: playQuery.value.id, room: playQuery.value.room }));

  /** A slow poll can finish after a newer move, so never step back to an older table. */
  function applyRoom(room: GameState) {
    if ((room.last_updated ?? 0) >= (roomState.value?.last_updated ?? 0)) {
      roomState.value = room;
    }
  }

  const realtimeRoom = useRealtimeRoom({
    enabled: computed(() => Boolean(seat.value.room && seat.value.playerId > 0)),
    fetchLatest: async () => applyRoom(await api.getGame(seat.value)),
    room: computed(() => seat.value.room),
  });

  async function reloadRoom() {
    try {
      await realtimeRoom.pullLatest("manual");
    } catch (error) {
      pushAlert(requestErrorMessage(error, "The latest game state could not be loaded."), "error");
    }
  }

  async function deliver(command: GameplayCommand): Promise<boolean> {
    try {
      const response = await api.sendCommand({ ...seat.value, command });
      applyRoom(response.room);
      response.alerts.forEach((alert) => pushAlert(alert.message, alert.tone));
      return true;
    } catch (error) {
      const latestRoom = conflictRoom(error);
      if (latestRoom) applyRoom(latestRoom);
      console.error("[play] Game command failed.", { command: command.type, error });
      pushAlert(
        requestErrorMessage(error, "Your move could not be sent. Try again."),
        latestRoom ? "warning" : "error",
      );
      return false;
    }
  }

  const { send: sendCommand } = createCommandQueue(deliver);

  onBeforeUnmount(() => {
    if (realtimeRoom.status.value !== "disabled") {
      realtimeRoom.disconnect();
    }
  });

  return { realtimeRoom, reloadRoom, sendCommand };
}
