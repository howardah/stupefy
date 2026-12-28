<script setup lang="ts">
import type { CharacterCard } from "~/utils/types";

const props = withDefaults(
  defineProps<{
    character: CharacterCard;
    clickable?: boolean;
    selected?: boolean;
  }>(),
  {
    clickable: false,
    selected: false,
  },
);

const emit = defineEmits<{
  click: [];
}>();

const healthPips = computed(() =>
  Array.from({ length: props.character.health }, (_, index) => index),
);
</script>

<template>
  <div class="flex flex-col items-center gap-2">
    <GameplayCardFrame
      :art="`characters/${character.fileName}`"
      :clickable="clickable"
      :house="character.house"
      :label="character.name"
      :selected="selected"
      @click="emit('click')"
    />

    <div class="flex flex-wrap justify-center gap-1">
      <span
        v-for="pip in healthPips"
        :key="pip"
        class="h-2.5 w-2.5 rounded-full bg-[rgba(180,83,9,0.88)] shadow-[0_0_0_2px_rgba(255,248,237,0.8)]"
      />
    </div>
  </div>
</template>
