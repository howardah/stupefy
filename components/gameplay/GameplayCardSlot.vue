<script setup lang="ts">
withDefaults(
  defineProps<{
    /** Shown only while the slot can be used. */
    actionLabel?: string;
    clickable?: boolean;
    emptyLabel?: string;
  }>(),
  { actionLabel: "Play here", clickable: false, emptyLabel: "" },
);

const emit = defineEmits<{
  click: [];
}>();
</script>

<template>
  <button
    v-if="clickable"
    type="button"
    class="rounded-card mb-4 aspect-[11/16] w-24 shrink-0 self-start cursor-pointer border-2 border-dashed border-[var(--stupefy-accent)] bg-[rgba(180,83,9,0.1)] px-2 text-center text-sm font-semibold text-[#8a3f06] transition hover:bg-[rgba(180,83,9,0.2)] md:w-28"
    @click="emit('click')"
  >
    {{ actionLabel }}
  </button>
  <div
    v-else
    class="rounded-card flex mb-4 aspect-[11/16] w-24 shrink-0 self-start items-center justify-center border border-[rgba(82,57,29,0.12)] px-2 text-center text-xs text-[rgba(33,22,15,0.6)] md:w-28"
    :aria-hidden="emptyLabel ? undefined : true"
  >
    {{ emptyLabel }}
  </div>
</template>
