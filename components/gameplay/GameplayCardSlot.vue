<script setup lang="ts">
import type { CardSize } from "~/utils/types";

withDefaults(
  defineProps<{
    /** Shown only while the slot can be used. */
    actionLabel?: string;
    clickable?: boolean;
    emptyLabel?: string;
    size?: CardSize;
  }>(),
  { actionLabel: "Play here", clickable: false, emptyLabel: "", size: "small" },
);

const WIDTHS: Record<CardSize, string> = {
  hand: "w-20 text-sm md:w-24",
  mini: "w-11 text-[10px]",
  pile: "w-11 text-[10px] sm:w-20 sm:text-sm md:w-24",
  small: "w-16 text-xs md:w-20 md:text-sm",
};

const emit = defineEmits<{
  click: [];
}>();
</script>

<template>
  <button
    v-if="clickable"
    type="button"
    class="rounded-card aspect-[11/16] shrink-0 cursor-pointer self-start border-2 border-dashed border-[var(--stupefy-accent)] bg-[rgba(180,83,9,0.1)] px-1 text-center font-semibold leading-tight text-[#7a3606] transition hover:bg-[rgba(180,83,9,0.2)]"
    :class="WIDTHS[size]"
    @click="emit('click')"
  >
    {{ actionLabel }}
  </button>
  <div
    v-else
    class="rounded-card flex aspect-[11/16] shrink-0 items-center justify-center self-start border border-[rgba(82,57,29,0.18)] px-1 text-center text-ink-soft"
    :class="WIDTHS[size]"
    :aria-hidden="emptyLabel ? undefined : true"
  >
    {{ emptyLabel }}
  </div>
</template>
