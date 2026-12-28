<script setup lang="ts">
import { useBoardAlerts } from "~/composables/gameplay/useBoardAlerts";
import { useBoardController } from "~/composables/gameplay/useBoardController";
import { useGameLog } from "~/composables/gameplay/useGameLog";
import { usePlayRoomSync } from "~/composables/gameplay/usePlayRoomSync";
import { useRematch } from "~/composables/gameplay/useRematch";
import { useRoomState } from "~/composables/gameplay/useRoomState";
import { requestErrorMessage } from "~/utils/request-error";

definePageMeta({
  middleware: "play-query",
});

const route = useRoute();
const api = useDatabaseApi();

const roomName = computed(() => String(route.query.room || ""));
useHead({ title: () => roomName.value || "Game" });
const playQuery = computed(() => ({
  id: Number(route.query.id || 0),
  room: roomName.value,
}));

const {
  data: roomState,
  error,
  status: loadStatus,
} = await useAsyncData(
  () => `game-room-state:${playQuery.value.room}:${playQuery.value.id}`,
  () => api.getGame({ playerId: playQuery.value.id, room: playQuery.value.room }),
);
const loadError = computed(() =>
  requestErrorMessage(error.value, "The game could not be loaded. Try again."),
);

const { announce, pushAlert } = useBoardAlerts();
const { logEntries } = useGameLog(roomState, announce);
const { isReopening, playAgain } = useRematch({ api, playQuery, pushAlert });
const { boardState, isDebugMode, toggleCards } = useRoomState({ playQuery, roomState });
const { realtimeRoom, reloadRoom, sendCommand } = usePlayRoomSync({
  api,
  playQuery,
  pushAlert,
  roomState,
});
const {
  absentPlayers,
  actions,
  availableTargets,
  canEndTurn,
  chooseAction,
  chooseCharacter,
  endTurn,
  handleApparate,
  handleCharacterClick,
  handleDeckClick,
  handleHandClick,
  handleTableClick,
  handleTableauClick,
  nextTurn,
  orderedPlayers,
  powerActions,
  skipAbsent,
  status,
  usePowerAction,
} = useBoardController(boardState, sendCommand);
const isRulebookOpen = ref(false);
/** A prompt for this player matters more than the general status while they read the rules. */
const rulebookStatus = computed(() =>
  actions.value.message && !actions.value.isBystander ? actions.value.message : status.value.title,
);
const realtimeStatus = computed(() => realtimeRoom.status.value);
const realtimeErrorMessage = computed(() => realtimeRoom.errorMessage.value);
</script>

<template>
  <main class="stu-table">
    <header class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-3 py-2 sm:px-4">
      <h1 class="min-w-0 break-words text-xl font-semibold">{{ roomName }}</h1>
      <div class="flex flex-wrap items-center gap-1">
        <UButton
          v-if="isDebugMode && boardState"
          color="neutral"
          variant="ghost"
          :icon="boardState.showCards ? 'i-lucide-eye-off' : 'i-lucide-eye'"
          :label="boardState.showCards ? 'Hide hands' : 'Show hands'"
          @click="toggleCards"
        />
        <UButton
          color="neutral"
          variant="ghost"
          icon="i-lucide-book-open"
          label="Rules"
          @click="isRulebookOpen = true"
        />
        <UButton
          color="neutral"
          variant="ghost"
          icon="i-lucide-refresh-cw"
          label="Refresh"
          @click="reloadRoom"
        />
        <UButton
          to="/"
          color="neutral"
          variant="ghost"
          icon="i-lucide-arrow-left"
          label="Leave table"
        />
      </div>
    </header>

    <p v-if="loadStatus === 'pending'" class="p-4 text-lg">Loading game...</p>

    <UAlert
      v-else-if="error"
      class="m-4 w-auto"
      color="error"
      variant="outline"
      title="Unable to load this game room"
      :description="loadError"
    />

    <UAlert
      v-else-if="!boardState"
      class="m-4 w-auto"
      color="warning"
      variant="outline"
      title="Room not found"
      description="The requested room could not be loaded."
    />

    <GameplayBoard
      v-else
      :absent-players="absentPlayers"
      :actions="actions"
      :board-state="boardState"
      :can-end-turn="canEndTurn"
      :log-entries="logEntries"
      :next-turn="nextTurn"
      :ordered-players="orderedPlayers"
      :power-actions="powerActions"
      :status="status"
      :targets="availableTargets"
      @choose-action="chooseAction"
      @choose-character="chooseCharacter"
      @click-apparate="handleApparate"
      @click-character="handleCharacterClick"
      @click-deck-pile="handleDeckClick"
      @click-hand="handleHandClick"
      @click-table="handleTableClick"
      @click-tableau="handleTableauClick"
      @end-turn="endTurn"
      @open-rules="isRulebookOpen = true"
      @reset-board="reloadRoom"
      @skip-absent="skipAbsent"
      @use-power-action="usePowerAction"
    >
      <UAlert
        v-if="
          realtimeErrorMessage && (realtimeStatus === 'error' || realtimeStatus === 'reconnecting')
        "
        color="warning"
        variant="outline"
        icon="i-lucide-wifi-off"
        title="Connection lost"
        description="Trying to reconnect. The board may be out of date until then."
      />

      <UAlert
        v-if="isDebugMode"
        color="warning"
        variant="outline"
        title="Debug mode is on"
        description="Every player can see all hands, roles and the deck."
      />

      <GameplayOutcome
        v-if="boardState.outcome"
        :dead-players="boardState.deadPlayers"
        :is-reopening="isReopening"
        :outcome="boardState.outcome"
        :player-id="playQuery.id"
        :players="orderedPlayers"
        @play-again="playAgain"
      />
    </GameplayBoard>

    <RulebookDialog v-model:open="isRulebookOpen" :status="rulebookStatus" />
  </main>
</template>
