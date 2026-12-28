<script setup lang="ts">
import type { CardSize, House } from "~/utils/types";
import { useCardPreview } from "~/composables/gameplay/useCardPreview";
import { houseName } from "~/utils/gameplay/card-names";

const CARD_BACK = "back3";
const WIDTHS: Record<CardSize, string> = {
  hand: "w-20 md:w-24",
  mini: "w-11",
  pile: "w-11 sm:w-20 md:w-24",
  small: "w-16 md:w-20",
};

const props = withDefaults(
  defineProps<{
    /** Path under `/images/stupefy/`, without the extension. Ignored for concealed cards. */
    art: string;
    clickable?: boolean;
    concealed?: boolean;
    /** Marks a card the player can choose right now to finish a move. */
    highlighted?: boolean;
    house?: House;
    label: string;
    namePrefix?: string;
    selected?: boolean;
    size?: CardSize;
  }>(),
  {
    clickable: false,
    concealed: false,
    highlighted: false,
    house: "",
    namePrefix: "",
    selected: false,
    size: "small",
  },
);

const emit = defineEmits<{
  click: [];
}>();

const { openPreview } = useCardPreview();

const image = computed(() => (props.concealed ? CARD_BACK : props.art));
const description = computed(() =>
  props.house && !props.concealed ? `${props.label}, ${houseName(props.house)}` : props.label,
);

const buttonName = computed(() => {
  if (!props.clickable && !props.concealed) return `Enlarge ${description.value}`;
  return props.namePrefix ? `${props.namePrefix} ${description.value}` : description.value;
});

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
  <div class="group relative shrink-0" :class="[WIDTHS[size], concealed ? '' : 'mb-4']">
    <button
      type="button"
      :disabled="concealed && !clickable"
      :aria-label="buttonName"
      :aria-pressed="clickable && !concealed && !namePrefix ? selected : undefined"
      class="stu-card-art rounded-card block w-full shadow-[0_4px_12px_rgba(61,39,16,0.2)] transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--stupefy-accent)]"
      :class="[
        clickable
          ? 'cursor-pointer hover:-translate-y-1 hover:shadow-[0_10px_24px_rgba(61,39,16,0.26)]'
          : concealed
            ? 'cursor-default'
            : 'cursor-zoom-in',
        highlighted && !selected ? 'stu-highlight' : '',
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
        :class="{ 'max-sm:hidden': size === 'pile' }"
        :aria-label="`Enlarge ${description}`"
        @click="enlarge"
      >
        <UIcon name="i-lucide-zoom-in" class="size-4" />
      </button>
    </template>
  </div>
</template>
