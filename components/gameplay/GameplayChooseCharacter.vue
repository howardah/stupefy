<script setup lang="ts">
import type { CharacterCard, PlayerState } from "~/utils/types";

defineProps<{
  player: PlayerState;
}>();

const emit = defineEmits<{
  choose: [character: CharacterCard];
  refresh: [];
}>();

function roleSentence(role: PlayerState["role"]) {
  switch (role) {
    case "minister":
      return "Stay alive and kill all the Death Eaters and Werewolves.";
    case "auror":
      return "Protect the Minister and kill all the Death Eaters and Werewolves.";
    case "death eater":
      return "Kill the Minister of Magic.";
    case "werewolf":
      return "You are on your own. Kill all the other players.";
    default:
      return "Choose the character that best fits your opening plan.";
  }
}
</script>

<template>
  <div
    class="fixed inset-0 z-40 grid overflow-y-auto overscroll-contain bg-[rgba(18,10,5,0.62)] p-3 sm:p-4"
  >
    <UCard class="stu-panel stu-panel-solid m-auto w-fit min-w-0 max-w-full">
      <template #header>
        <div class="space-y-2">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="text-xs uppercase tracking-[0.22em] text-[rgba(33,22,15,0.55)]">
              Choose Character
            </div>
            <div class="flex gap-2">
              <UButton
                color="neutral"
                variant="ghost"
                size="sm"
                icon="i-lucide-refresh-cw"
                label="Refresh"
                @click="emit('refresh')"
              />
              <UButton
                to="/"
                color="neutral"
                variant="soft"
                size="sm"
                icon="i-lucide-arrow-left"
                label="Leave table"
              />
            </div>
          </div>
          <h2 class="text-2xl font-semibold">{{ player.name }}, choose your character</h2>
          <p class="max-w-3xl text-sm text-[rgba(33,22,15,0.7)]">
            {{ roleSentence(player.role) }}
          </p>
        </div>
      </template>

      <div
        class="flex snap-x snap-mandatory justify-center-safe gap-4 overflow-x-auto overscroll-x-contain p-1 sm:gap-5"
      >
        <GameplayCharacterCard
          v-for="character in Array.isArray(player.character) ? player.character : []"
          :key="character.fileName"
          :character="character"
          @click="emit('choose', character)"
        />
      </div>
    </UCard>
  </div>
</template>
