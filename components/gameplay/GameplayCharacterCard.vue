<script setup lang="ts">
import type { CharacterCard } from "~/utils/types";
import { houseName } from "~/utils/gameplay/card-names";

defineProps<{
  character: CharacterCard;
}>();

const emit = defineEmits<{
  click: [];
}>();
</script>

<template>
  <button
    type="button"
    class="group w-[min(17rem,72vw)] shrink-0 cursor-pointer snap-center text-left focus-visible:outline-none"
    :aria-label="`Choose ${character.name}, ${houseName(character.house) || 'no house'}, ${character.health} health`"
    @click="emit('click')"
  >
    <span
      class="stu-card-art rounded-card block w-full shadow-[0_6px_18px_rgba(61,39,16,0.22)] transition group-hover:shadow-[0_12px_28px_rgba(61,39,16,0.32)] group-hover:ring-2 group-hover:ring-[var(--stupefy-accent)] group-focus-visible:ring-4 group-focus-visible:ring-[var(--stupefy-accent)]"
      :style="{ backgroundImage: `url('/images/stupefy/characters/${character.fileName}.jpg')` }"
    />
    <span class="mt-2 flex items-center justify-between gap-2 text-sm">
      <span class="flex items-center gap-2">
        <GameplayHouseCrest v-if="character.house" :house="character.house" />
        {{ houseName(character.house) || "No house" }}
      </span>
      <span class="font-semibold">{{ character.health }} health</span>
    </span>
  </button>
</template>
