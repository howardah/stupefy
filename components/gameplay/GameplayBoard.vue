<script setup lang="ts">
import type {
  BoardViewState,
  CharacterCard,
  GameCard,
  GameLogEntry,
  GameplayTarget,
  PlayerState,
  PopupState,
} from "~/utils/types";

defineProps<{
  actions: PopupState;
  absentPlayers: PlayerState[];
  boardState: BoardViewState;
  canEndTurn: boolean;
  currentPlayer: PlayerState | null;
  isDebugMode: boolean;
  logEntries: GameLogEntry[];
  nextTurn: number | null;
  orderedPlayers: PlayerState[];
  powerActions: Array<{ id: string; label: string }>;
  roomName: string;
  targets: GameplayTarget[];
  waitingFor: string;
}>();

const emit = defineEmits<{
  chooseAction: [value: string, index: number];
  chooseCharacter: [character: CharacterCard];
  clickCharacter: [playerId: number];
  clickDeckPile: [pile: "draw" | "discard"];
  clickHand: [playerId: number, card: GameCard, cardIndex: number];
  clickTable: [card: GameCard];
  clickTableau: [playerId: number, card: GameCard];
  clickApparate: [index: number];
  endTurn: [];
  resetBoard: [];
  skipAbsent: [playerId: number];
  toggleCards: [];
  usePowerAction: [id: string];
}>();

function onChooseAction(value: string, index: number) {
  emit("chooseAction", value, index);
}

function onClickHand(playerId: number, card: GameCard, cardIndex: number) {
  emit("clickHand", playerId, card, cardIndex);
}

function onClickTableau(playerId: number, card: GameCard) {
  emit("clickTableau", playerId, card);
}
</script>

<template>
  <div class="relative">
    <GameplayAction
      v-if="actions.message"
      :actions="actions"
      :running="boardState.running"
      :waiting-for="waitingFor"
      @choose="onChooseAction"
    />

    <GameplayChooseCharacter
      v-if="orderedPlayers[0] && Array.isArray(orderedPlayers[0].character)"
      :player="orderedPlayers[0]"
      @choose="emit('chooseCharacter', $event)"
      @refresh="emit('resetBoard')"
    />

    <GameplayCardPreview />

    <!-- Room to scroll the last row clear of the prompt, which sits over the bottom of the page. -->
    <div class="space-y-6" :class="{ 'pb-64': actions.message }">
      <GameplayAbsence :players="absentPlayers" @skip="emit('skipAbsent', $event)" />

      <GameplaySidebar
        :board-state="boardState"
        :can-end-turn="canEndTurn"
        :current-player="currentPlayer"
        :is-debug-mode="isDebugMode"
        :log-entries="logEntries"
        :next-turn="nextTurn"
        :players="orderedPlayers"
        :power-actions="powerActions"
        :room-name="roomName"
        @end-turn="emit('endTurn')"
        @reset-board="emit('resetBoard')"
        @toggle-cards="emit('toggleCards')"
        @use-power-action="emit('usePowerAction', $event)"
      />

      <div class="grid gap-4 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
        <UCard class="stu-panel">
          <template #header>
            <div class="text-xs uppercase tracking-[0.2em] text-[rgba(33,22,15,0.55)]">Deck</div>
          </template>
          <GameplayCardDeck
            :deck="boardState.deck"
            :targets="targets"
            @click-pile="emit('clickDeckPile', $event)"
          />
        </UCard>

        <GameplayTable
          :table="boardState.table"
          :targets="targets"
          @click-card="emit('clickTable', $event)"
        />
      </div>

      <GameplayPlayer
        v-for="(player, index) in orderedPlayers"
        :key="player.id"
        :board-state="boardState"
        :index="index"
        :player="player"
        :players="orderedPlayers"
        :targets="targets"
        @click-character="emit('clickCharacter', $event)"
        @click-hand="onClickHand"
        @click-tableau="onClickTableau"
        @click-apparate="emit('clickApparate', $event)"
      />
    </div>
  </div>
</template>
