<script setup lang="ts">
import { useCardPreview } from "~/composables/gameplay/useCardPreview";
import { houseName } from "~/utils/gameplay/card-names";

const dialog = ref<HTMLDialogElement | null>(null);
const { closePreview, preview } = useCardPreview();

watch(
  preview,
  (card) => {
    if (card && !dialog.value?.open) dialog.value?.showModal();
    if (!card) dialog.value?.close();
  },
  { flush: "post" },
);

/** Safari has no `closedby`, so close on clicks outside the dialog's own box. */
function onDialogClick(event: MouseEvent) {
  if (event.target !== dialog.value || "closedBy" in HTMLDialogElement.prototype) return;

  const box = dialog.value!.getBoundingClientRect();
  const isInside =
    event.clientX >= box.left &&
    event.clientX <= box.right &&
    event.clientY >= box.top &&
    event.clientY <= box.bottom;
  if (!isInside) closePreview();
}

onBeforeUnmount(closePreview);
</script>

<template>
  <dialog
    ref="dialog"
    closedby="any"
    class="stu-preview rounded-panel m-auto p-4"
    aria-labelledby="card-preview-title"
    @click="onDialogClick"
    @close="closePreview"
  >
    <template v-if="preview">
      <div class="mb-3 flex items-center justify-between gap-3">
        <h1 id="card-preview-title" class="text-lg font-semibold">{{ preview.label }}</h1>
        <UButton
          autofocus
          color="neutral"
          variant="ghost"
          icon="i-lucide-x"
          aria-label="Close"
          @click="closePreview"
        />
      </div>
      <div
        class="stu-card-art rounded-card w-[min(20rem,78vw,calc((100dvh-10rem)*0.6875))]"
        role="img"
        :aria-label="preview.label"
        :style="{ backgroundImage: `url('/images/stupefy/${preview.art}.jpg')` }"
      />
      <div v-if="preview.house" class="mt-3 flex items-center gap-2 text-sm">
        <GameplayHouseCrest :house="preview.house" />
        {{ houseName(preview.house) }}
      </div>
    </template>
  </dialog>
</template>
