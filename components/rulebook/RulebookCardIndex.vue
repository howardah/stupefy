<script setup lang="ts">
import { type IndexGroup, searchIndex } from "~/utils/rulebook/card-index";

const props = defineProps<{
  groups: IndexGroup[];
  searchLabel: string;
}>();

const search = ref("");
const results = computed(() => searchIndex(props.groups, search.value));
const resultCount = computed(() =>
  results.value.reduce((total, group) => total + group.entries.length, 0),
);
</script>

<template>
  <div class="space-y-8">
    <div>
      <UInput
        v-model="search"
        type="search"
        size="lg"
        icon="i-lucide-search"
        class="w-full sm:max-w-sm"
        :aria-label="searchLabel"
        :placeholder="searchLabel"
      />
      <p role="status" class="mt-2 text-sm text-ink-soft">
        <template v-if="search.trim()">
          {{ resultCount === 0 ? "No cards match" : `Matching cards: ${resultCount}` }}
        </template>
      </p>
    </div>

    <section v-for="group in results" :key="group.title">
      <h3 class="text-xl font-semibold">{{ group.title }}</h3>
      <p v-if="group.description" class="mt-1 text-ink-soft">{{ group.description }}</p>
      <ul class="mt-4 grid gap-x-6 gap-y-5 lg:grid-cols-2">
        <li v-for="entry in group.entries" :key="entry.id" class="flex gap-4">
          <RulebookCardArt :art="entry.art" class="w-24 self-start sm:w-28" />
          <div class="min-w-0">
            <h4 class="font-semibold leading-tight">{{ entry.name }}</h4>
            <p class="mt-1 flex items-center gap-2 text-sm text-ink-soft">
              <GameplayHouseCrest v-if="entry.house" :house="entry.house" />
              {{ entry.details.join(" · ") }}
            </p>
            <p class="mt-2 text-[0.95rem] leading-snug">{{ entry.text }}</p>
          </div>
        </li>
      </ul>
    </section>
  </div>
</template>
