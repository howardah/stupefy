<script setup lang="ts">
import type { BoardViewState, GameCard, PlayerState } from "~/utils/types";
import { isCharacterTargetClickable, type TargetContext } from "~/utils/gameplay/board-ui";
import { getPrimaryCharacter } from "~/utils/gameplay/core";

const props = defineProps<{
  boardState: BoardViewState;
  context: TargetContext;
  isPicking: boolean;
  player: PlayerState;
}>();

const emit = defineEmits<{
  clickCharacter: [playerId: number];
  clickTableau: [playerId: number, card: GameCard];
}>();

const character = computed(() => getPrimaryCharacter(props.player));
const isDead = computed(() => props.boardState.deadPlayers.includes(props.player.id));
const canPickCharacter = computed(() => isCharacterTargetClickable(props.player, props.context));
</script>

<template>
  <section
    class="rounded-item border border-[rgba(180,83,9,0.4)] bg-[rgba(255,249,241,0.9)] p-3"
    aria-labelledby="self-title"
  >
    <div class="mb-3 flex items-start justify-between gap-2">
      <div>
        <h2 id="self-title" class="font-semibold leading-tight">{{ player.name }} (you)</h2>
        <p class="text-sm text-ink-soft">
          <span class="capitalize">{{ player.role }}</span>
          <template v-if="character"> · {{ character.shortName }}</template>
        </p>
      </div>
      <UBadge v-if="isDead" color="neutral" variant="solid" label="Dead" />
    </div>

    <div class="flex gap-3" :class="{ grayscale: isDead }">
      <GameplayCharacter
        :character="character"
        :clickable="canPickCharacter"
        :highlighted="isPicking && canPickCharacter"
        :player-name="player.name"
        :selected="boardState.turnCycle.felix.includes(player.id)"
        @click="emit('clickCharacter', player.id)"
      />
      <div class="min-w-0 flex-1 space-y-2">
        <GameplayHealth v-if="character" :character="character" />
        <GameplayTableau
          :context="context"
          :is-picking="isPicking"
          :player="player"
          :selected-cards="boardState.turnCycle.cards"
          @click-card="emit('clickTableau', player.id, $event)"
        />
      </div>
    </div>
  </section>
</template>
