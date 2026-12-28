<script setup lang="ts">
import type { DeckState, GameplayTarget } from "~/utils/types";
import { isDeckTargetClickable } from "~/utils/gameplay/board-ui";

const props = defineProps<{
  deck: DeckState;
  targets: GameplayTarget[];
}>();

const emit = defineEmits<{
  clickPile: [pile: "draw" | "discard"];
}>();

const topDiscard = computed(() => props.deck.discards[0]);
const drawClickable = computed(() => isDeckTargetClickable(props.targets, "draw"));
const discardClickable = computed(() => isDeckTargetClickable(props.targets, "discard"));
</script>

<template>
  <div class="flex flex-wrap gap-4">
    <div class="space-y-2">
      <div class="text-sm font-semibold">Draw pile</div>
      <GameplayCard
        v-if="deck.cards[0]"
        :card="deck.cards[0]"
        concealed
        :concealed-label="`Draw pile, ${deck.cards.length} cards left`"
        :clickable="drawClickable"
        @click="emit('clickPile', 'draw')"
      />
      <GameplayCardSlot
        v-else
        action-label="Reshuffle and draw"
        :clickable="drawClickable"
        empty-label="Empty"
        @click="emit('clickPile', 'draw')"
      />
      <div class="text-xs text-[rgba(33,22,15,0.65)]">{{ deck.cards.length }} left</div>
    </div>

    <div class="space-y-2">
      <div class="text-sm font-semibold">Discard</div>
      <GameplayCard
        v-if="topDiscard"
        :card="topDiscard"
        :clickable="discardClickable"
        @click="emit('clickPile', 'discard')"
      />
      <GameplayCardSlot
        v-else
        action-label="Discard here"
        :clickable="discardClickable"
        empty-label="Empty"
        @click="emit('clickPile', 'discard')"
      />
      <div class="text-xs text-[rgba(33,22,15,0.65)]">{{ deck.discards.length }} discarded</div>
    </div>
  </div>
</template>
