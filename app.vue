<script setup lang="ts">
useHead({
  titleTemplate: (title) => (title && title !== "Stupefy" ? `${title} · Stupefy` : "Stupefy"),
});
</script>

<template>
  <!-- Toasts sit at the top, clear of the board's prompts at the bottom. -->
  <UApp :toaster="{ expand: false, position: 'top-center' }">
    <NuxtPage />
  </UApp>
</template>
