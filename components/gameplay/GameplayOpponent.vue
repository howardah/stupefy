<script setup lang="ts">
import type { BoardViewState, GameCard, PlayerState } from "~/utils/types";
import {
  canApparateBetween,
  isCharacterTargetClickable,
  isHandTargetClickable,
  type TargetContext,
} from "~/utils/gameplay/board-ui";
import { getPrimaryCharacter } from "~/utils/gameplay/core";

const props = defineProps<{
  boardState: BoardViewState;
  context: TargetContext;
  /** Seat counted from the viewer, who is seat 0. */
  index: number;
  isPicking: boolean;
  nextTurn: number | null;
  player: PlayerState;
}>();

const emit = defineEmits<{
  clickApparate: [index: number];
  clickCharacter: [playerId: number];
  clickHand: [playerId: number, card: GameCard, cardIndex: number];
  clickTableau: [playerId: number, card: GameCard];
}>();

const character = computed(() => getPrimaryCharacter(props.player));
const isActive = computed(
  () => !props.boardState.outcome && props.boardState.turn === props.player.id,
);
const isDead = computed(() => props.boardState.deadPlayers.includes(props.player.id));
const canPickCharacter = computed(() => isCharacterTargetClickable(props.player, props.context));
const canPickHand = computed(() => isHandTargetClickable(props.player, props.context));
const showsHand = computed(() => canPickHand.value || props.boardState.showCards);
const canApparate = computed(() =>
  canApparateBetween(props.index, props.context.orderedPlayers, props.context.targets),
);
const neighbour = computed(() => props.context.orderedPlayers[props.index + 1]?.name);
const handCount = computed(() => {
  const count = props.player.hand.length;
  return `${count} ${count === 1 ? "card" : "cards"} in hand`;
});
</script>

<template>
  <li
    class="flex flex-col gap-3 rounded-item border p-3"
    :class="
      isActive
        ? 'border-[var(--stupefy-accent)] bg-[#fff4e2]'
        : 'border-[rgba(82,57,29,0.18)] bg-[rgba(255,251,245,0.7)]'
    "
  >
    <div class="flex items-start justify-between gap-2">
      <div class="min-w-0">
        <h2 class="break-words font-semibold leading-tight">{{ player.name }}</h2>
        <p class="text-sm text-ink-soft">
          <span v-if="player.role" class="capitalize">{{ player.role }}</span>
          <template v-else>Role hidden</template>
          <template v-if="character"> · {{ character.shortName }}</template>
        </p>
      </div>
      <UBadge v-if="isDead" color="neutral" variant="solid" label="Dead" />
      <UBadge v-else-if="isActive" color="primary" variant="solid" label="Taking a turn" />
      <UBadge v-else-if="nextTurn === player.id" color="neutral" variant="outline" label="Next" />
    </div>

    <div class="flex gap-3" :class="{ grayscale: isDead }">
      <GameplayCharacter
        :character="character"
        :clickable="canPickCharacter"
        :highlighted="isPicking && canPickCharacter"
        :player-name="player.name"
        :selected="boardState.turnCycle.felix.includes(player.id)"
        @click="emit('clickCharacter', player.id)"
      />
      <div class="min-w-0 flex-1 space-y-2">
        <GameplayHealth v-if="character" :character="character" />
        <GameplayTableau
          :context="context"
          :is-picking="isPicking"
          :player="player"
          :selected-cards="boardState.turnCycle.cards"
          @click-card="emit('clickTableau', player.id, $event)"
        />
      </div>
    </div>

    <div v-if="character" class="mt-auto space-y-2">
      <p class="text-sm">{{ handCount }}</p>
      <div v-if="showsHand" class="flex flex-wrap gap-3">
        <GameplayCard
          v-for="(card, cardIndex) in player.hand"
          :key="cardIndex"
          :card="card"
          :clickable="canPickHand"
          :concealed="!boardState.showCards || card.concealed"
          :concealed-label="`${player.name}'s hidden card ${cardIndex + 1} of ${player.hand.length}`"
          :highlighted="canPickHand"
          size="mini"
          @click="emit('clickHand', player.id, card, cardIndex)"
        />
      </div>
    </div>

    <UButton
      v-if="canApparate"
      color="primary"
      variant="outline"
      icon="i-lucide-move-right"
      :label="`Sit between ${player.name} and ${neighbour}`"
      block
      @click="emit('clickApparate', index)"
    />
  </li>
</template>
