<script setup lang="ts">
import type {
  BoardViewState,
  GameCard,
  GameplayTarget,
  PlayerState,
  PopupState,
} from "~/utils/types";
import { useFocusRecovery } from "~/composables/gameplay/useFocusRecovery";
import type { TargetContext } from "~/utils/gameplay/board-ui";
import type { PlayerStatus } from "~/utils/gameplay/status";

const props = defineProps<{
  actions: PopupState;
  boardState: BoardViewState;
  canEndTurn: boolean;
  context: TargetContext;
  player: PlayerState;
  powerActions: Array<{ id: string; label: string }>;
  status: PlayerStatus;
  targets: GameplayTarget[];
}>();

const emit = defineEmits<{
  chooseAction: [value: string, index: number];
  clickDeckPile: [pile: "draw" | "discard"];
  clickHand: [card: GameCard, cardIndex: number];
  endTurn: [];
  usePowerAction: [id: string];
}>();

const dock = useTemplateRef<HTMLElement>("dock");
useFocusRecovery(dock);

const hasPrompt = computed(() => Boolean(props.actions.message) && !props.actions.isBystander);
const announcement = computed(() =>
  hasPrompt.value
    ? `${props.actions.message} ${props.actions.hint ?? ""}`
    : `${props.status.title} ${props.status.detail}`,
);
</script>

<template>
  <section ref="dock" tabindex="-1" aria-label="Your turn and hand" class="stu-dock">
    <p role="status" class="sr-only">{{ announcement }}</p>

    <GameplayAction
      v-if="hasPrompt"
      :actions="actions"
      :running="boardState.running"
      @choose="(value, index) => emit('chooseAction', value, index)"
    />

    <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
      <div v-if="!hasPrompt" class="min-w-[min(100%,16rem)] flex-1">
        <p class="font-semibold leading-snug">{{ status.title }}</p>
        <p v-if="status.detail" class="text-sm text-ink-soft">{{ status.detail }}</p>
      </div>
      <div v-if="powerActions.length > 0" class="flex flex-wrap gap-2">
        <UButton
          v-for="action in powerActions"
          :key="action.id"
          color="secondary"
          variant="outline"
          size="lg"
          :label="action.label"
          @click="emit('usePowerAction', action.id)"
        />
      </div>
    </div>

    <div class="flex flex-wrap items-start gap-x-6 gap-y-2 sm:flex-nowrap">
      <div class="flex w-full items-center justify-between gap-4 sm:w-auto sm:items-start">
        <GameplayCardDeck
          :deck="boardState.deck"
          :targets="targets"
          @click-pile="emit('clickDeckPile', $event)"
        />
        <UButton
          class="stu-end-turn sm:hidden"
          :color="canEndTurn ? 'primary' : 'neutral'"
          :variant="canEndTurn ? 'solid' : 'outline'"
          :disabled="!canEndTurn"
          icon="i-lucide-skip-forward"
          label="End turn"
          size="xl"
          @click="emit('endTurn')"
        />
      </div>
      <GameplayHand
        class="basis-full sm:basis-0"
        :board-state="boardState"
        :context="context"
        :player="player"
        @click-card="(card, index) => emit('clickHand', card, index)"
      />
      <UButton
        class="stu-end-turn max-sm:hidden sm:self-center"
        :color="canEndTurn ? 'primary' : 'neutral'"
        :variant="canEndTurn ? 'solid' : 'outline'"
        :disabled="!canEndTurn"
        icon="i-lucide-skip-forward"
        label="End turn"
        size="xl"
        @click="emit('endTurn')"
      />
    </div>
  </section>
</template>
