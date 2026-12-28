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
import type { TargetContext } from "~/utils/gameplay/board-ui";
import { isChoosing } from "~/utils/gameplay/core";
import type { PlayerStatus } from "~/utils/gameplay/status";

const props = defineProps<{
  actions: PopupState;
  absentPlayers: PlayerState[];
  boardState: BoardViewState;
  canEndTurn: boolean;
  logEntries: GameLogEntry[];
  nextTurn: number | null;
  /** In seating order, starting with the viewer. */
  orderedPlayers: PlayerState[];
  powerActions: Array<{ id: string; label: string }>;
  status: PlayerStatus;
  targets: GameplayTarget[];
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
  openRules: [];
  resetBoard: [];
  skipAbsent: [playerId: number];
  usePowerAction: [id: string];
}>();

const viewer = computed(() => props.orderedPlayers[0]);
const opponents = computed(() => props.orderedPlayers.slice(1));
const context = computed<TargetContext>(() => ({
  deadPlayers: props.boardState.deadPlayers,
  orderedPlayers: props.orderedPlayers,
  targets: props.targets,
  viewerId: props.boardState.playerId,
}));

/** At the start of a turn most cards can be picked, so marking them all would say nothing. */
const isPicking = computed(
  () => !["initial", "stuck-in-azkaban"].includes(props.boardState.turnCycle.phase),
);
</script>

<template>
  <GameplayChooseCharacter
    v-if="viewer && isChoosing(viewer)"
    :player="viewer"
    @choose="emit('chooseCharacter', $event)"
    @open-rules="emit('openRules')"
    @refresh="emit('resetBoard')"
  />
  <GameplayCardPreview />

  <div class="stu-board">
    <slot />
    <GameplayAbsence :players="absentPlayers" @skip="emit('skipAbsent', $event)" />

    <!-- The order here is the turn order, so there is no separate list of turns. -->
    <ul
      aria-label="Other players, in turn order"
      class="grid gap-3 sm:grid-cols-[repeat(auto-fit,minmax(16rem,1fr))]"
    >
      <GameplayOpponent
        v-for="(player, position) in opponents"
        :key="player.id"
        :board-state="boardState"
        :context="context"
        :index="position + 1"
        :is-picking="isPicking"
        :next-turn="nextTurn"
        :player="player"
        @click-apparate="emit('clickApparate', $event)"
        @click-character="emit('clickCharacter', $event)"
        @click-hand="(id, card, cardIndex) => emit('clickHand', id, card, cardIndex)"
        @click-tableau="(id, card) => emit('clickTableau', id, card)"
      />
    </ul>

    <div class="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
      <GameplayTable
        :in-play="boardState.inPlay"
        :table="boardState.table"
        :targets="targets"
        @click-card="emit('clickTable', $event)"
      />
      <GameplaySelf
        v-if="viewer"
        :board-state="boardState"
        :context="context"
        :is-picking="isPicking"
        :player="viewer"
        @click-character="emit('clickCharacter', $event)"
        @click-tableau="(id, card) => emit('clickTableau', id, card)"
      />
      <GameplayLog class="md:max-lg:col-span-2" :entries="logEntries" />
    </div>
  </div>

  <GameplayDock
    v-if="viewer"
    :actions="actions"
    :board-state="boardState"
    :can-end-turn="canEndTurn"
    :context="context"
    :player="viewer"
    :power-actions="powerActions"
    :status="status"
    :targets="targets"
    @choose-action="(value, index) => emit('chooseAction', value, index)"
    @click-deck-pile="emit('clickDeckPile', $event)"
    @click-hand="(card, cardIndex) => emit('clickHand', viewer!.id, card, cardIndex)"
    @end-turn="emit('endTurn')"
    @use-power-action="emit('usePowerAction', $event)"
  />
</template>
