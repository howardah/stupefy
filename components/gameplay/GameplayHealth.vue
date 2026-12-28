<script setup lang="ts">
import type { CharacterCard } from "~/utils/types";

defineProps<{
  character: CharacterCard;
}>();
</script>

<template>
  <p class="flex flex-wrap items-center gap-x-2 text-sm">
    <span class="font-semibold">{{ character.health }} / {{ character.maxHealth }} health</span>
    <span class="flex gap-1" aria-hidden="true">
      <span
        v-for="point in character.maxHealth"
        :key="point"
        class="size-2.5 rounded-full border border-[var(--stupefy-accent)]"
        :class="{ 'bg-[var(--stupefy-accent)]': point <= character.health }"
      />
    </span>
  </p>
</template>
