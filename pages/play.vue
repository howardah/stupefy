<script setup lang="ts">
import { useBoardAlerts } from "~/composables/gameplay/useBoardAlerts";
import { useBoardController } from "~/composables/gameplay/useBoardController";
import { usePlayRoomSync } from "~/composables/gameplay/usePlayRoomSync";
import { usePlayStatusItems } from "~/composables/gameplay/usePlayStatusItems";
import { useRoomState } from "~/composables/gameplay/useRoomState";
import { useTurnCycle } from "~/composables/gameplay/useTurnCycle";
import { requestErrorMessage } from "~/utils/request-error";

definePageMeta({
  middleware: "play-query",
});

const route = useRoute();
const api = useDatabaseApi();

const roomName = computed(() => String(route.query.room || ""));
const playQuery = computed(() => ({
  id: Number(route.query.id || 0),
  room: roomName.value,
}));

const {
  data: roomState,
  error,
  status,
} = await useAsyncData(
  () => `game-room-state:${playQuery.value.room}:${playQuery.value.id}`,
  () => api.getGame({ playerId: playQuery.value.id, room: playQuery.value.room }),
);
const loadError = computed(() =>
  requestErrorMessage(error.value, "The game could not be loaded. Try again."),
);

const { alerts, clearAlerts, pushAlert, removeAlert } = useBoardAlerts();
const { boardState, isDebugMode, toggleCards } = useRoomState({ playQuery, roomState });
const { realtimeRoom, reloadRoom, sendCommand } = usePlayRoomSync({
  api,
  playQuery,
  pushAlert,
  roomState,
});
const {
  actions,
  availableTargets,
  canEndTurn,
  chooseAction,
  chooseCharacter,
  clearResolutionAction,
  endTurn,
  handleApparate,
  handleCharacterClick,
  handleDeckClick,
  handleHandClick,
  handleTableClick,
  handleTableauClick,
  orderedPlayers,
  powerActions,
  usePowerAction,
} = useBoardController(boardState, sendCommand);
const { currentPlayer, nextTurn } = useTurnCycle(boardState);
const { statusItems } = usePlayStatusItems({
  availableTargets,
  boardState,
  lastSyncedAt: realtimeRoom.lastSyncedAt,
  playerId: computed(() => playQuery.value.id),
});
const realtimeStatus = computed(() => realtimeRoom.status.value);
const realtimeErrorMessage = computed(() => realtimeRoom.errorMessage.value);

function resetBoard() {
  clearAlerts();
  void reloadRoom();
}
</script>

<template>
  <div class="stu-shell !max-w-[1400px]">
    <div
      class="mb-6 flex flex-wrap items-start justify-between gap-4 border-b border-[rgba(82,57,29,0.12)] pb-5"
    >
      <div class="min-w-0">
        <div class="text-xs uppercase tracking-[0.22em] text-[rgba(33,22,15,0.55)]">Stupefy</div>
        <h1 class="text-3xl font-semibold sm:text-4xl">{{ roomName }}</h1>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <UBadge color="secondary" variant="subtle">Connection: {{ realtimeStatus }}</UBadge>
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
          variant="soft"
          icon="i-lucide-arrow-left"
          label="Leave table"
        />
      </div>
    </div>

    <div
      v-if="status === 'pending'"
      class="rounded-[2rem] bg-white/60 p-8 text-lg shadow-[0_24px_80px_rgba(62,39,15,0.08)]"
    >
      Loading game...
    </div>

    <UAlert
      v-else-if="error"
      color="error"
      variant="subtle"
      title="Unable to load this game room"
      :description="loadError"
    />

    <UAlert
      v-else-if="!boardState"
      color="warning"
      variant="subtle"
      title="Room not found"
      description="The requested room could not be loaded."
    />

    <div v-else class="space-y-6">
      <UAlert
        v-if="
          realtimeErrorMessage && (realtimeStatus === 'error' || realtimeStatus === 'reconnecting')
        "
        color="warning"
        variant="subtle"
        title="Connection needs attention"
        :description="realtimeErrorMessage"
      />

      <UAlert
        v-if="isDebugMode"
        color="warning"
        variant="subtle"
        title="Debug mode is on"
        description="Every player can see all hands, roles and the deck."
      />

      <div class="flex flex-wrap gap-x-5 gap-y-2 text-sm text-[rgba(33,22,15,0.72)]">
        <span
          v-for="item in statusItems"
          :key="item"
          class="border-b border-[rgba(82,57,29,0.12)] pb-1"
        >
          {{ item }}
        </span>
      </div>

      <GameplayBoard
        :actions="actions"
        :alerts="alerts"
        :board-state="boardState"
        :can-end-turn="canEndTurn"
        :current-player="currentPlayer"
        :is-debug-mode="isDebugMode"
        :next-turn="nextTurn"
        :ordered-players="orderedPlayers"
        :power-actions="powerActions"
        :room-name="playQuery.room"
        :targets="availableTargets"
        @choose-action="chooseAction"
        @choose-character="chooseCharacter"
        @clear-action="clearResolutionAction"
        @click-apparate="handleApparate"
        @click-character="handleCharacterClick"
        @click-deck-pile="handleDeckClick"
        @click-hand="handleHandClick"
        @click-table="handleTableClick"
        @click-tableau="handleTableauClick"
        @close-alert="removeAlert"
        @end-turn="endTurn"
        @reset-board="resetBoard"
        @toggle-cards="toggleCards"
        @use-power-action="usePowerAction"
      />
    </div>
  </div>
</template>
