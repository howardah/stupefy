<script setup lang="ts">
defineProps<{
  /** Path under `/images/stupefy/`, without the extension. */
  art: string;
}>();
</script>

<template>
  <!-- Always shown next to the card's name and text, so there is nothing more to read out. -->
  <span
    aria-hidden="true"
    class="stu-card-art rounded-card block shrink-0 shadow-[0_4px_12px_rgba(61,39,16,0.2)]"
    :style="{ backgroundImage: `url('/images/stupefy/${art}.jpg')` }"
  />
</template>
