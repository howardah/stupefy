<script setup lang="ts">
import type { GameOutcome, PlayerState } from "~/utils/types";
import { getPrimaryCharacter } from "~/utils/gameplay/core";

const props = defineProps<{
  deadPlayers: number[];
  isReopening: boolean;
  outcome: GameOutcome;
  playerId: number;
  players: PlayerState[];
}>();

const emit = defineEmits<{
  playAgain: [];
}>();

const HEADLINES: Record<GameOutcome["side"], string> = {
  "death eaters": "The Death Eaters win",
  ministry: "The Ministry wins",
  werewolf: "The Werewolf wins",
};
const REASONS: Record<GameOutcome["side"], string> = {
  "death eaters": "The Minister of Magic is dead.",
  ministry: "Every Death Eater and Werewolf is dead.",
  werewolf: "Everyone else is dead.",
};

const hasWon = computed(() => props.outcome.winners.includes(props.playerId));
</script>

<template>
  <section class="stu-panel space-y-5 p-5 sm:p-6" aria-labelledby="outcome-title">
    <div>
      <div class="text-xs uppercase tracking-[0.22em] text-[rgba(33,22,15,0.55)]">
        {{ hasWon ? "You won" : "You lost" }}
      </div>
      <h2 id="outcome-title" class="text-3xl font-semibold">{{ HEADLINES[outcome.side] }}</h2>
      <p class="text-[rgba(33,22,15,0.72)]">{{ REASONS[outcome.side] }}</p>
    </div>

    <ul class="grid gap-2 sm:grid-cols-2">
      <li
        v-for="player in players"
        :key="player.id"
        class="flex items-center justify-between gap-3 rounded-item px-3 py-2"
        :class="
          outcome.winners.includes(player.id)
            ? 'bg-[rgba(180,83,9,0.12)]'
            : 'bg-[rgba(255,251,245,0.55)]'
        "
      >
        <div class="min-w-0">
          <div class="truncate font-semibold">{{ player.name }}</div>
          <div class="text-sm text-[rgba(33,22,15,0.72)]">
            <span class="capitalize">{{ player.role }}</span>
            · {{ getPrimaryCharacter(player)?.shortName }} ·
            {{ deadPlayers.includes(player.id) ? "dead" : "survived" }}
          </div>
        </div>
        <UBadge v-if="outcome.winners.includes(player.id)" color="primary" variant="subtle">
          Winner
        </UBadge>
      </li>
    </ul>

    <UButton
      icon="i-lucide-rotate-ccw"
      label="Play again"
      :loading="isReopening"
      @click="emit('playAgain')"
    />
  </section>
</template>
