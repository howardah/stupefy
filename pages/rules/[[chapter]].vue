<script setup lang="ts">
import { findChapter } from "~/utils/rulebook/chapters";

definePageMeta({
  validate: ({ params }) => !params.chapter || Boolean(findChapter(params.chapter)),
});

const route = useRoute();
const chapter = computed(() => findChapter(route.params.chapter)?.id ?? "overview");

useHead({
  title: () =>
    chapter.value === "overview" ? "Rules" : `${findChapter(chapter.value)?.title} - Rules`,
});
</script>

<template>
  <div class="stu-shell">
    <header class="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p class="mb-2 text-xs uppercase tracking-[0.35em] text-ink-soft">Stupefy</p>
        <h1 class="text-4xl font-semibold uppercase tracking-[0.04em] sm:text-5xl">Rulebook</h1>
      </div>
      <UButton to="/" color="primary" size="lg" icon="i-lucide-arrow-left" label="Back to lobby" />
    </header>
    <main class="stu-panel p-5 sm:p-8">
      <RulebookView :chapter="chapter" linked />
    </main>
  </div>
</template>
