<script setup lang="ts">
import type { CardSize, GameCard } from "~/utils/types";
import { cardDisplayName } from "~/utils/gameplay/card-names";

withDefaults(
  defineProps<{
    card: GameCard;
    clickable?: boolean;
    concealed?: boolean;
    concealedLabel?: string;
    highlighted?: boolean;
    /** Read before the card's name when the button does something other than pick that card. */
    namePrefix?: string;
    selected?: boolean;
    size?: CardSize;
  }>(),
  {
    clickable: false,
    concealed: false,
    concealedLabel: "Hidden card",
    highlighted: false,
    namePrefix: "",
    selected: false,
    size: "small",
  },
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
    :highlighted="highlighted"
    :house="concealed ? '' : card.house"
    :label="concealed ? concealedLabel : cardDisplayName(card.name)"
    :name-prefix="namePrefix"
    :selected="selected"
    :size="size"
    @click="emit('click')"
  />
</template>
