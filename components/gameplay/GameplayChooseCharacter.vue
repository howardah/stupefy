<script setup lang="ts">
import type { CharacterCard, PlayerState } from "~/utils/types";

defineProps<{
  player: PlayerState;
}>();

const emit = defineEmits<{
  choose: [character: CharacterCard];
  openRules: [];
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
  <UModal
    :open="true"
    :close="false"
    :dismissible="false"
    :title="`${player.name}, choose your character`"
    :description="roleSentence(player.role)"
    :ui="{
      body: 'overflow-y-auto',
      content: 'stu-panel-solid w-fit max-w-[calc(100vw-1.5rem)]',
      description: 'text-ink-soft',
      footer: 'justify-end',
      overlay: 'bg-[rgba(18,10,5,0.62)]',
    }"
  >
    <template #body>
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
    </template>
    <template #footer>
      <UButton
        color="neutral"
        variant="ghost"
        icon="i-lucide-book-open"
        label="Rules"
        @click="emit('openRules')"
      />
      <UButton
        color="neutral"
        variant="ghost"
        icon="i-lucide-refresh-cw"
        label="Refresh"
        @click="emit('refresh')"
      />
      <UButton
        to="/"
        color="neutral"
        variant="outline"
        icon="i-lucide-arrow-left"
        label="Leave table"
      />
    </template>
  </UModal>
</template>
