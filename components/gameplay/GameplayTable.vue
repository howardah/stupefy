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
</script>

<template>
  <div class="rounded-panel border border-[rgba(82,57,29,0.12)] bg-[rgba(255,251,245,0.6)] p-4">
    <div class="mb-3 text-xs uppercase tracking-[0.18em] text-[rgba(33,22,15,0.55)]">Table</div>
    <div class="flex flex-wrap gap-3">
      <GameplayCard
        v-for="(card, index) in table"
        :key="`${card.id}-${index}`"
        :card="card"
        :clickable="isTableCardClickable(card, targets)"
        @click="emit('clickCard', card)"
      />
      <GameplayCardSlot
        v-if="canPlayHere || table.length === 0"
        :clickable="canPlayHere"
        @click="emit('clickCard', EMPTY_CARD)"
      />
    </div>
  </div>
</template>
