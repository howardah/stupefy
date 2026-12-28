<script setup lang="ts">
import { MAX_PLAYERS, MIN_PLAYERS } from "~/utils/room-limits";

const FANNED_CARDS = ["characters/luna_lovegood", "stupefy", "characters/voldemort"];
</script>

<template>
  <section
    aria-labelledby="intro-title"
    class="mb-8 grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_auto]"
  >
    <div class="max-w-xl">
      <h2 id="intro-title" class="text-2xl font-semibold sm:text-3xl">
        Protect the Minister!
      </h2>
      <div class="mt-3 space-y-3 text-lg leading-relaxed">
        <p>
          Stupefy is a card game of duels and hidden loyalties for {{ MIN_PLAYERS }} to
          {{ MAX_PLAYERS }} players. One of you is the Minister of Magic. The others are
          Aurors sworn to protect the Minister, Death Eaters out to kill them, or a Werewolf who
          wants everyone gone. But who is who?
        </p>
        <p>
          Pick a character with a power of their own, collect wands and spells, and work out who is
          on your side before they work you out.
        </p>
      </div>
      <UButton
        to="/rules"
        class="mt-5"
        color="primary"
        variant="outline"
        size="xl"
        icon="i-lucide-book-open"
        label="Read the rules"
      />
    </div>
    <div class="stu-fan mx-auto" aria-hidden="true">
      <RulebookCardArt v-for="art in FANNED_CARDS" :key="art" :art="art" class="w-28 sm:w-40" />
    </div>
  </section>
</template>
