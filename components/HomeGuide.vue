<script setup lang="ts">
import { CHARACTER_COUNT, DECK_SIZE } from "~/utils/rulebook/card-index";
import { ROLE_GUIDE } from "~/utils/rulebook/role-guide";
import { chapterPath } from "~/utils/rulebook/chapters";
</script>

<template>
  <section aria-labelledby="roles-title" class="mt-12">
    <h2 id="roles-title" class="text-2xl font-semibold">Four roles, four ways to win</h2>
    <ul class="mt-5 grid gap-6 sm:grid-cols-2">
      <li v-for="role in ROLE_GUIDE" :key="role.role" class="flex gap-4">
        <RulebookCardArt :art="role.art" class="w-20 self-start" />
        <div class="min-w-0">
          <h3 class="font-semibold">{{ role.name }}</h3>
          <p class="mt-1 leading-snug">{{ role.goal }}</p>
        </div>
      </li>
    </ul>
  </section>

  <section aria-labelledby="turn-title" class="mt-12 max-w-2xl">
    <h2 id="turn-title" class="text-2xl font-semibold">How a turn works</h2>
    <p class="mt-3 leading-relaxed">
      Draw two cards, then play as many as you like, but (ordinarily) only one Stupefy. It can reach the
      players nearest to you, and a better wand reaches farther. Before you end your turn, discard
      until you hold no more cards than you have life points.
    </p>
    <p class="mt-3 leading-relaxed">
      The rulebook also shows all
      <ULink :to="chapterPath('cards')" class="stu-link">{{ DECK_SIZE }} cards in the deck</ULink>
      and the
      <ULink :to="chapterPath('characters')" class="stu-link"
        >{{ CHARACTER_COUNT }} characters</ULink
      >. (You can access it during a game)
    </p>
  </section>
</template>
