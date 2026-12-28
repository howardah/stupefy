<script setup lang="ts">
import type { House } from "~/utils/types";
import { useCardPreview } from "~/composables/gameplay/useCardPreview";
import { houseName } from "~/utils/gameplay/card-names";

const CARD_BACK = "back3";

const props = withDefaults(
  defineProps<{
    /** Path under `/images/stupefy/`, without the extension. Ignored for concealed cards. */
    art: string;
    clickable?: boolean;
    concealed?: boolean;
    house?: House;
    label: string;
    selected?: boolean;
  }>(),
  { clickable: false, concealed: false, house: "", selected: false },
);

const emit = defineEmits<{
  click: [];
}>();

const { openPreview } = useCardPreview();

const image = computed(() => (props.concealed ? CARD_BACK : props.art));
const description = computed(() =>
  props.house && !props.concealed ? `${props.label}, ${houseName(props.house)}` : props.label,
);

function enlarge() {
  openPreview({ art: props.art, house: props.house, label: props.label });
}

/** A card with no move to make still does something useful: it opens large enough to read. */
function onClick() {
  if (props.clickable) emit("click");
  else enlarge();
}
</script>

<template>
  <div class="group relative mb-4 w-24 shrink-0 md:w-28">
    <button
      type="button"
      :disabled="concealed && !clickable"
      :aria-label="clickable || concealed ? description : `Enlarge ${description}`"
      :aria-pressed="clickable && !concealed ? selected : undefined"
      class="stu-card-art rounded-card block w-full shadow-[0_4px_12px_rgba(61,39,16,0.2)] transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--stupefy-accent)]"
      :class="[
        clickable
          ? 'cursor-pointer hover:-translate-y-1 hover:shadow-[0_10px_24px_rgba(61,39,16,0.26)]'
          : concealed
            ? 'cursor-default'
            : 'cursor-zoom-in',
        selected
          ? 'ring-2 ring-[var(--stupefy-accent)] ring-offset-2 ring-offset-[rgb(245,239,226)]'
          : '',
      ]"
      :style="{ backgroundImage: `url('/images/stupefy/${image}.jpg')` }"
      @click="onClick"
    />

    <template v-if="!concealed">
      <GameplayHouseCrest v-if="house" :house="house" class="absolute -bottom-4 -left-2" />
      <button
        v-if="clickable"
        type="button"
        class="stu-enlarge rounded-control absolute -bottom-3 -right-1"
        :aria-label="`Enlarge ${description}`"
        @click="enlarge"
      >
        <UIcon name="i-lucide-zoom-in" class="size-4" />
      </button>
    </template>
  </div>
</template>
