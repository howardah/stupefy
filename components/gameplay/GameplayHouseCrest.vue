<script setup lang="ts">
import type { House } from "~/utils/types";
import { houseName } from "~/utils/gameplay/card-names";

defineProps<{
  house: House;
}>();
</script>

<template>
  <span
    v-if="house"
    class="stu-crest"
    :class="`stu-crest-${house.toLowerCase()}`"
    :title="houseName(house)"
    aria-hidden="true"
    >{{ house }}</span
  >
</template>
