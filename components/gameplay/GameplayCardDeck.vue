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
  <div class="flex gap-4">
    <div>
      <h2 class="mb-2 text-sm font-semibold">
        Draw <span class="font-normal text-ink-soft">({{ deck.cards.length }})</span>
      </h2>
      <GameplayCard
        v-if="deck.cards[0]"
        :card="deck.cards[0]"
        concealed
        :concealed-label="`Draw a card. ${deck.cards.length} left in the draw pile`"
        :clickable="drawClickable"
        :highlighted="drawClickable"
        size="pile"
        @click="emit('clickPile', 'draw')"
      />
      <GameplayCardSlot
        v-else
        action-label="Shuffle and draw"
        :clickable="drawClickable"
        empty-label="Empty"
        size="pile"
        @click="emit('clickPile', 'draw')"
      />
    </div>

    <div>
      <h2 class="mb-2 text-sm font-semibold">
        Discard <span class="font-normal text-ink-soft">({{ deck.discards.length }})</span>
      </h2>
      <GameplayCard
        v-if="topDiscard"
        :card="topDiscard"
        :clickable="discardClickable"
        :highlighted="discardClickable"
        :name-prefix="discardClickable ? 'Discard pile, showing' : ''"
        size="pile"
        @click="emit('clickPile', 'discard')"
      />
      <GameplayCardSlot
        v-else
        action-label="Discard here"
        :clickable="discardClickable"
        empty-label="Empty"
        size="pile"
        @click="emit('clickPile', 'discard')"
      />
    </div>
  </div>
</template>
