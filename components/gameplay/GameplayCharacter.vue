<script setup lang="ts">
import type { CharacterCard } from "~/utils/types";

withDefaults(
  defineProps<{
    /** Null while the player is still choosing. */
    character: CharacterCard | null;
    clickable?: boolean;
    highlighted?: boolean;
    playerName: string;
    selected?: boolean;
  }>(),
  { clickable: false, highlighted: false, selected: false },
);

const emit = defineEmits<{
  click: [];
}>();
</script>

<template>
  <GameplayCardFrame
    v-if="character"
    :art="`characters/${character.fileName}`"
    :clickable="clickable"
    :highlighted="highlighted"
    :house="character.house"
    :label="`${character.name}, played by ${playerName}`"
    :selected="selected"
    @click="emit('click')"
  />
  <div v-else class="w-16 md:w-20">
    <GameplayCardFrame art="" concealed :label="`${playerName} is choosing a character`" />
    <div class="mt-1 text-center text-xs text-ink-soft">Choosing…</div>
  </div>
</template>
