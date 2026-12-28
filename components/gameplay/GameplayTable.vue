<script setup lang="ts">
import type { GameCard, GameplayTarget } from "~/utils/types";
import { EMPTY_CARD, isTableCardClickable } from "~/utils/gameplay/board-ui";

const props = defineProps<{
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
      <p v-else-if="table.length === 0" class="text-sm text-ink-soft">No cards on the table</p>
    </div>
  </section>
</template>
