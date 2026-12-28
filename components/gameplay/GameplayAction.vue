<script setup lang="ts">
import type { PopupState } from "~/utils/types";

const props = defineProps<{
  actions: PopupState;
  running: boolean;
}>();

const emit = defineEmits<{
  choose: [value: string, index: number];
}>();

const prompt = useTemplateRef<HTMLElement>("prompt");

/** The game waits for this answer, so the next Tab should reach it. An open dialog comes first. */
function focusPrompt() {
  if (document.querySelector("dialog[open], [role='dialog']")) return;
  prompt.value?.focus({ preventScroll: true });
}

onMounted(focusPrompt);
watch(() => props.actions.message, focusPrompt, { flush: "post" });
</script>

<!-- Part of the dock, above the hand, so it never covers the cards needed to answer it. -->
<template>
  <section
    ref="prompt"
    tabindex="-1"
    aria-labelledby="action-title"
    aria-describedby="action-hint"
    class="space-y-2 outline-none"
  >
    <h2 id="action-title" class="text-lg font-semibold leading-snug">{{ actions.message }}</h2>
    <p id="action-hint" class="text-sm text-ink-soft">
      {{
        running
          ? actions.hint
          : "The game is paused, so you can review this action but not change it."
      }}
    </p>
    <div v-if="actions.options.length > 0" class="flex flex-wrap gap-2">
      <UButton
        v-for="(option, index) in actions.options"
        :key="`${option.function}-${index}`"
        :disabled="!running"
        color="primary"
        variant="outline"
        size="lg"
        class="min-w-20 justify-center"
        :label="option.label"
        @click="emit('choose', option.function, index)"
      />
    </div>
  </section>
</template>
