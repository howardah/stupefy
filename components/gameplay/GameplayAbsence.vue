<script setup lang="ts">
import type { PlayerState } from "~/utils/types";

defineProps<{
  players: PlayerState[];
}>();

const emit = defineEmits<{
  skip: [playerId: number];
}>();
</script>

<template>
  <UAlert
    v-for="player in players"
    :key="player.id"
    color="neutral"
    variant="outline"
    icon="i-lucide-wifi-off"
    :title="`${player.name} has lost connection`"
    description="The game is waiting for them. You can keep waiting or play on. Any hit aimed at them will land."
    :actions="[
      {
        label: `Continue without ${player.name}`,
        color: 'warning',
        variant: 'solid',
        onClick: () => emit('skip', player.id),
      },
    ]"
  />
</template>
