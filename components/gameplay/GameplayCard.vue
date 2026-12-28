<script setup lang="ts">
import type { GameCard } from "~/utils/types";
import { cardDisplayName } from "~/utils/gameplay/card-names";

withDefaults(
  defineProps<{
    card: GameCard;
    clickable?: boolean;
    concealed?: boolean;
    concealedLabel?: string;
    selected?: boolean;
  }>(),
  { clickable: false, concealed: false, concealedLabel: "Hidden card", selected: false },
);

const emit = defineEmits<{
  click: [];
}>();
</script>

<template>
  <GameplayCardFrame
    :art="concealed ? '' : card.fileName || card.name"
    :clickable="clickable"
    :concealed="concealed"
    :house="concealed ? '' : card.house"
    :label="concealed ? concealedLabel : cardDisplayName(card.name)"
    :selected="selected"
    @click="emit('click')"
  />
</template>
