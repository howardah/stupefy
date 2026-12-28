<script setup lang="ts">
import { MAX_PLAYERS, MIN_PLAYERS } from "~/utils/room-limits";
import { ROLE_COUNTS, ROLE_GUIDE } from "~/utils/rulebook/role-guide";
</script>

<template>
  <div class="stu-prose">
    <p>
      Stupefy is a game of duels and hidden loyalties for {{ MIN_PLAYERS }} to
      {{ MAX_PLAYERS }} players. Everyone is secretly given a role, and only the Minister of Magic
      is known to all. Work out who is on your side, and knock out the players who are not.
    </p>

    <h3>Roles and how to win</h3>
  </div>

  <ul class="mt-4 grid gap-5 sm:grid-cols-2">
    <li v-for="role in ROLE_GUIDE" :key="role.role" class="flex gap-4">
      <RulebookCardArt :art="role.art" class="w-20 self-start" />
      <div class="min-w-0">
        <h4 class="font-semibold leading-tight">{{ role.name }}</h4>
        <p class="mt-1 text-[0.95rem] leading-snug">{{ role.goal }}</p>
      </div>
    </li>
  </ul>

  <div class="stu-prose mt-6">
    <p>
      A player's role is shown when they die. If everyone dies at once, the Minister is dead, so the
      Death Eaters win.
    </p>

    <h3 id="role-counts">Roles by number of players</h3>
  </div>
  <div class="mt-3 overflow-x-auto" tabindex="0" role="region" aria-labelledby="role-counts">
    <table class="w-full max-w-xl text-center text-sm">
      <thead>
        <tr class="border-b border-[rgba(82,57,29,0.25)] align-bottom">
          <th scope="col" class="py-2 pr-2 text-left font-semibold">Players</th>
          <th
            v-for="role in ROLE_GUIDE"
            :key="role.role"
            scope="col"
            class="px-2 py-2 font-semibold"
          >
            {{ role.name }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="row in ROLE_COUNTS"
          :key="row.players"
          class="border-b border-[rgba(82,57,29,0.12)]"
        >
          <th scope="row" class="py-1.5 pr-2 text-left font-semibold">{{ row.players }}</th>
          <td v-for="(count, index) in row.counts" :key="index" class="px-2 py-1.5">{{ count }}</td>
        </tr>
      </tbody>
    </table>
  </div>

  <div class="stu-prose mt-8">
    <h3>Setting up</h3>
    <p>The game does all of the dealing for you.</p>
    <ol>
      <li>Everyone gets a role. Only the Minister's is shown to the table.</li>
      <li>
        Everyone is dealt three characters and keeps one. Your character sets your life points, your
        house and your special power.
      </li>
      <li>You draw as many cards as you have life points.</li>
      <li>The Minister takes the first turn.</li>
    </ol>
  </div>
</template>
