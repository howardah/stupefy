<script setup lang="ts">
import type { PopupState } from "~/utils/types";

defineProps<{
  actions: PopupState;
  running: boolean;
  /** Who the table is waiting for, when it is not this player. */
  waitingFor: string;
}>();

const emit = defineEmits<{
  choose: [value: string, index: number];
}>();
</script>

<template>
  <div class="pointer-events-none fixed inset-x-0 bottom-0 z-30 px-3 pb-3 sm:px-4 sm:pb-4">
    <div
      v-if="actions.isBystander"
      role="status"
      class="stu-panel mx-auto w-fit max-w-full bg-[rgba(248,241,231,0.96)] px-4 py-3 text-sm shadow-[0_-12px_32px_rgba(39,21,10,0.14)]"
    >
      <div class="font-semibold">{{ actions.message }}</div>
      <div class="text-[rgba(33,22,15,0.7)]">Waiting for {{ waitingFor }}.</div>
    </div>

    <UCard
      v-else
      role="dialog"
      aria-modal="false"
      aria-labelledby="action-title"
      class="pointer-events-auto stu-panel mx-auto w-full max-w-3xl bg-[rgba(248,241,231,0.96)] shadow-[0_-24px_60px_rgba(39,21,10,0.16)]"
    >
      <template #header>
        <div class="text-xs uppercase tracking-[0.2em] text-[rgba(33,22,15,0.55)]">Action</div>
        <h3 id="action-title" class="text-xl font-semibold">{{ actions.message }}</h3>
      </template>

      <div class="space-y-3">
        <p class="text-sm text-[rgba(33,22,15,0.7)]">
          {{
            running
              ? actions.hint
              : "The game is paused, so you can review this action but not change it."
          }}
        </p>

        <div v-if="actions.options.length > 0" class="grid gap-3 sm:grid-cols-2">
          <UButton
            v-for="(option, index) in actions.options"
            :key="`${option.function}-${index}`"
            :disabled="!running"
            color="primary"
            variant="soft"
            class="justify-center"
            @click="emit('choose', option.function, index)"
          >
            {{ option.label }}
          </UButton>
        </div>
      </div>
    </UCard>
  </div>
</template>
