<script setup lang="ts">
import type { BoardViewState, GameCard, PlayerState } from "~/utils/types";
import { isHandTargetClickable, type TargetContext } from "~/utils/gameplay/board-ui";

const props = defineProps<{
  boardState: BoardViewState;
  context: TargetContext;
  player: PlayerState;
}>();

const emit = defineEmits<{
  clickCard: [card: GameCard, cardIndex: number];
}>();

const isClickable = computed(() => isHandTargetClickable(props.player, props.context));

/** Cards picked for the turn, or privately to answer a prompt or use a power between turns. */
const selectedIds = computed(() => {
  const { turnCycle } = props.boardState;
  const picked = [...turnCycle.cards, ...(turnCycle[`id${props.player.id}`]?.cards ?? [])];
  return picked.map((card) => card.id);
});
</script>

<template>
  <section class="min-w-0 flex-1" aria-labelledby="hand-title">
    <h2 id="hand-title" class="text-sm font-semibold">
      Your hand <span class="font-normal text-ink-soft">({{ player.hand.length }})</span>
    </h2>
    <p v-if="player.hand.length === 0" class="py-2 text-sm text-ink-soft">You have no cards.</p>
    <!-- Padding keeps selection rings and crests inside the scrolling area. -->
    <ul v-else class="-mx-2 flex gap-3 overflow-x-auto overscroll-x-contain px-2 pb-1 pt-2">
      <li v-for="(card, cardIndex) in player.hand" :key="card.id">
        <GameplayCard
          :card="card"
          :clickable="isClickable"
          :selected="selectedIds.includes(card.id)"
          size="hand"
          @click="emit('clickCard', card, cardIndex)"
        />
      </li>
    </ul>
  </section>
</template>
