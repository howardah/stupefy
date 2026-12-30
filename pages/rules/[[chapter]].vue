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
      <h1 class="stu-heading text-5xl sm:text-6xl">Stupefy rulebook</h1>
      <UButton to="/" color="primary" size="lg" icon="i-lucide-arrow-left" label="Back to lobby" />
    </header>
    <main class="stu-panel p-5 sm:p-8">
      <RulebookView :chapter="chapter" linked />
    </main>
  </div>
</template>
