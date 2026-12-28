<script setup lang="ts">
import { CHARACTER_COUNT, CHARACTER_INDEX } from "~/utils/rulebook/card-index";
</script>

<template>
  <div class="stu-prose mb-6">
    <p>
      There are {{ CHARACTER_COUNT }} characters, one card of each. You are dealt three at the start
      and keep one. The Minister of Magic gets one life point more than the character shows.
    </p>
  </div>
  <RulebookCardIndex :groups="CHARACTER_INDEX" search-label="Search the characters" />
</template>
