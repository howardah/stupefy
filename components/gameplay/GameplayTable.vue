<script setup lang="ts">
import type { GameCard, GameplayTarget } from "~/utils/types";
import { EMPTY_CARD, isTableCardClickable } from "~/utils/gameplay/board-ui";

const props = defineProps<{
  /** Played cards that stay until everyone has answered them. They cannot be picked. */
  inPlay: GameCard[];
  table: GameCard[];
  targets: GameplayTarget[];
}>();

const emit = defineEmits<{
  clickCard: [card: GameCard];
}>();

const canPlayHere = computed(() => isTableCardClickable(EMPTY_CARD, props.targets));
/** The Resurrection Stone uses the table to look through the discards, not to play a card. */
const slotLabel = computed(() =>
  props.targets.includes("dead-characters") ? "Take a discard" : "Play here",
);
</script>

<template>
  <section
    class="rounded-item border border-[rgba(82,57,29,0.18)] bg-[rgba(255,251,245,0.7)] p-3"
    aria-labelledby="table-title"
  >
    <h2 id="table-title" class="mb-3 font-semibold leading-tight">Table</h2>
    <div class="flex flex-wrap gap-3">
      <div
        v-if="inPlay.length > 0"
        class="flex flex-col gap-2"
        :class="{ 'border-r border-[rgba(82,57,29,0.18)] pr-3': table.length > 0 }"
      >
        <p class="text-sm text-ink-soft">In play</p>
        <div class="flex gap-3">
          <GameplayCard v-for="card in inPlay" :key="card.id" :card="card" />
        </div>
      </div>
      <GameplayCard
        v-for="(card, index) in table"
        :key="`${card.id}-${index}`"
        :card="card"
        :clickable="isTableCardClickable(card, targets)"
        :highlighted="isTableCardClickable(card, targets)"
        @click="emit('clickCard', card)"
      />
      <GameplayCardSlot
        v-if="canPlayHere"
        :action-label="slotLabel"
        clickable
        @click="emit('clickCard', EMPTY_CARD)"
      />
      <p v-else-if="table.length + inPlay.length === 0" class="text-sm text-ink-soft">
        No cards on the table
      </p>
    </div>
  </section>
</template>
