<script setup lang="ts">
import type { GameLogEntry } from "~/utils/types";

defineProps<{
  entries: GameLogEntry[];
}>();
</script>

<template>
  <section
    class="rounded-item border border-[rgba(82,57,29,0.18)] bg-[rgba(255,251,245,0.7)] p-3"
    aria-labelledby="game-log-title"
  >
    <h2 id="game-log-title" class="mb-2 font-semibold leading-tight">Game log</h2>
    <p v-if="entries.length === 0" class="text-sm text-ink-soft">Nothing has happened yet.</p>
    <ol
      v-else
      tabindex="0"
      aria-labelledby="game-log-title"
      class="max-h-36 space-y-1 overflow-y-auto text-sm"
    >
      <li v-for="entry in entries" :key="entry.id">{{ entry.message }}</li>
    </ol>
  </section>
</template>
