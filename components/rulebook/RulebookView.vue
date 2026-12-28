<script setup lang="ts">
import {
  RULEBOOK_CHAPTERS,
  type RulebookChapterId,
  chapterPath,
  findChapter,
  nextChapter,
} from "~/utils/rulebook/chapters";

const props = defineProps<{
  chapter: RulebookChapterId;
  /** Gives each chapter its own page. Leave off in a popup, where a link would leave the game. */
  linked?: boolean;
}>();

const emit = defineEmits<{
  select: [chapter: RulebookChapterId];
}>();

const heading = useTemplateRef<HTMLElement>("heading");
const root = useTemplateRef<HTMLElement>("root");
const title = computed(() => findChapter(props.chapter)?.title);
const next = computed(() => nextChapter(props.chapter));

function linkTo(id: RulebookChapterId) {
  return props.linked ? chapterPath(id) : undefined;
}

/** A page change does this by itself. In a popup, the old chapter's scroll position would stay. */
async function select(id: RulebookChapterId) {
  if (props.linked) return;
  emit("select", id);
  await nextTick();
  heading.value?.focus({ preventScroll: true });
  root.value?.scrollIntoView({ block: "start" });
}
</script>

<template>
  <div ref="root" class="scroll-mt-6 gap-8 md:grid md:grid-cols-[11.5rem_minmax(0,1fr)]">
    <nav aria-label="Rulebook chapters" class="mb-6 md:mb-0">
      <ul class="flex flex-wrap gap-1 md:sticky md:top-4 md:flex-col">
        <li v-for="entry in RULEBOOK_CHAPTERS" :key="entry.id">
          <UButton
            :to="linkTo(entry.id)"
            :icon="entry.icon"
            :label="entry.title"
            :color="entry.id === chapter ? 'primary' : 'neutral'"
            :variant="entry.id === chapter ? 'soft' : 'ghost'"
            :aria-current="entry.id === chapter ? 'page' : undefined"
            class="md:w-full"
            @click="select(entry.id)"
          />
        </li>
      </ul>
    </nav>

    <article class="min-w-0">
      <h2 ref="heading" tabindex="-1" class="mb-4 text-3xl font-semibold outline-none">
        {{ title }}
      </h2>
      <RulebookOverview v-if="chapter === 'overview'" />
      <RulebookTurns v-else-if="chapter === 'turns'" />
      <RulebookCombat v-else-if="chapter === 'combat'" />
      <RulebookCards v-else-if="chapter === 'cards'" />
      <RulebookCharacters v-else />

      <UButton
        v-if="next"
        class="mt-8"
        :to="linkTo(next.id)"
        color="primary"
        variant="outline"
        trailing-icon="i-lucide-arrow-right"
        :label="`Next: ${next.title}`"
        @click="select(next.id)"
      />
    </article>
  </div>
</template>
