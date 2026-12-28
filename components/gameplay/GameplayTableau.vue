<script setup lang="ts">
import type { GameCard, PlayerState } from "~/utils/types";
import {
  EMPTY_CARD,
  isTableauTargetClickable,
  type TargetContext,
} from "~/utils/gameplay/board-ui";

const props = defineProps<{
  context: TargetContext;
  /** True while the player is choosing a target, so possible targets stand out. */
  isPicking: boolean;
  player: PlayerState;
  selectedCards: GameCard[];
}>();

const emit = defineEmits<{
  clickCard: [card: GameCard];
}>();

const canPlayHere = computed(() =>
  isTableauTargetClickable(props.player, EMPTY_CARD, props.context),
);

function isClickable(card: GameCard) {
  return isTableauTargetClickable(props.player, card, props.context);
}
</script>

<template>
  <div class="flex flex-wrap gap-3">
    <GameplayCard
      v-for="card in player.tableau"
      :key="card.id"
      :card="card"
      :clickable="isClickable(card)"
      :highlighted="isPicking && isClickable(card)"
      :selected="selectedCards.some((entry) => entry.id === card.id)"
      @click="emit('clickCard', card)"
    />
    <GameplayCardSlot
      v-if="canPlayHere"
      :action-label="context.viewerId === player.id ? 'Play here' : `Play on ${player.name}`"
      clickable
      @click="emit('clickCard', EMPTY_CARD)"
    />
    <p v-else-if="player.tableau.length === 0" class="self-center text-sm text-ink-soft">
      No cards in play
    </p>
  </div>
</template>
