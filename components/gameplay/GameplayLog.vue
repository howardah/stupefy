<script setup lang="ts">
import type { GameLogEntry } from "~/utils/types";

defineProps<{
  entries: GameLogEntry[];
}>();
</script>

<template>
  <section aria-labelledby="game-log-title" class="space-y-2">
    <h4 id="game-log-title" class="text-xs uppercase tracking-[0.18em] text-[rgba(33,22,15,0.55)]">
      Game log
    </h4>
    <p v-if="entries.length === 0">Nothing has happened yet.</p>
    <ol v-else tabindex="0" class="max-h-40 space-y-1 overflow-y-auto">
      <li v-for="entry in entries" :key="entry.id">{{ entry.message }}</li>
    </ol>
  </section>
</template>
