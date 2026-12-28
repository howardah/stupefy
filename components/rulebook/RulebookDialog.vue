<script setup lang="ts">
import type { RulebookChapterId } from "~/utils/rulebook/chapters";

defineProps<{
  /** What the game is doing, so reading the rules does not hide that it is your turn. */
  status?: string;
}>();

const open = defineModel<boolean>("open", { required: true });
/** Kept while the popup is closed, so it opens again at the same chapter. */
const chapter = ref<RulebookChapterId>("overview");
</script>

<template>
  <UModal
    v-model:open="open"
    title="Rulebook"
    :description="status"
    :ui="{
      body: 'overflow-y-auto',
      content: 'stu-panel-solid h-[calc(100dvh-2rem)] max-w-5xl',
      description: 'text-ink-soft',
      overlay: 'bg-[rgba(18,10,5,0.62)]',
    }"
  >
    <template #body>
      <RulebookView :chapter="chapter" @select="chapter = $event" />
    </template>
  </UModal>
</template>
