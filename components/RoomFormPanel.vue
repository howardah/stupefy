<script setup lang="ts">
import {
  MAX_PASSWORD_LENGTH,
  MAX_PLAYER_NAME_LENGTH,
  MAX_ROOM_NAME_LENGTH,
} from "~/utils/room-limits";

const props = withDefaults(
  defineProps<{
    busy?: boolean;
    buttonLabel: string;
    buttonColor?: "primary" | "secondary" | "neutral";
    errorMessage?: string;
    heading: string;
    passwordLabel?: string;
    playerPlaceholder: string;
    roomPlaceholder: string;
    description: string;
    submitIcon?: string;
    submitMode: "create" | "join";
  }>(),
  {
    busy: false,
    buttonColor: "primary",
    errorMessage: "",
    passwordLabel: "Password",
    submitIcon: undefined,
  },
);

const emit = defineEmits<{
  submit: [payload: { player: string; pw?: string; room: string }];
}>();

const formState = reactive({
  player: "",
  pw: "",
  room: "",
});

watch(
  () => props.submitMode,
  () => {
    formState.player = "";
    formState.pw = "";
    formState.room = "";
  },
);

const isPasswordShown = ref(false);

function submit() {
  emit("submit", {
    player: formState.player.trim(),
    pw: formState.pw || undefined,
    room: formState.room.trim(),
  });
}

defineExpose({
  setRoom(room: string) {
    formState.room = room;
  },
});
</script>

<template>
  <UCard class="stu-panel">
    <template #header>
      <div class="flex flex-col-reverse items-start gap-2 sm:flex-row sm:justify-between sm:gap-4">
        <div>
          <h2 class="text-2xl font-semibold uppercase tracking-[0.2em]">{{ heading }}</h2>
          <p class="mt-2 text-sm text-ink-soft">
            {{ description }}
          </p>
        </div>
        <UButton
          color="neutral"
          variant="ghost"
          icon="i-lucide-arrow-left"
          label="Back to lobby"
          to="/"
        />
      </div>
    </template>

    <!-- Posting keeps the password out of the address bar if this is sent before the page is ready. -->
    <form class="grid gap-4" method="post" :aria-label="heading" @submit.prevent="submit">
      <UFormField label="Player name" required>
        <UInput
          v-model="formState.player"
          name="player"
          :maxlength="MAX_PLAYER_NAME_LENGTH"
          autocomplete="nickname"
          class="w-full"
          :placeholder="playerPlaceholder"
          required
          size="xl"
        />
      </UFormField>
      <UFormField label="Room name" required>
        <UInput
          v-model="formState.room"
          name="room"
          :maxlength="submitMode === 'create' ? MAX_ROOM_NAME_LENGTH : undefined"
          autocomplete="off"
          class="w-full"
          :placeholder="roomPlaceholder"
          required
          size="xl"
        />
      </UFormField>
      <UFormField :label="passwordLabel">
        <UInput
          v-model="formState.pw"
          name="pw"
          :type="isPasswordShown ? 'text' : 'password'"
          :maxlength="MAX_PASSWORD_LENGTH"
          :autocomplete="submitMode === 'create' ? 'new-password' : 'current-password'"
          class="w-full"
          placeholder="Leave blank for no password"
          size="xl"
        >
          <template #trailing>
            <UButton
              color="neutral"
              variant="ghost"
              size="sm"
              :icon="isPasswordShown ? 'i-lucide-eye-off' : 'i-lucide-eye'"
              aria-label="Show password"
              :aria-pressed="isPasswordShown"
              @click="isPasswordShown = !isPasswordShown"
            />
          </template>
        </UInput>
      </UFormField>
      <UButton
        type="submit"
        block
        :color="buttonColor"
        :icon="submitIcon"
        :loading="busy"
        :label="buttonLabel"
        size="xl"
      />
      <UAlert v-if="errorMessage" color="error" variant="soft" :title="errorMessage" />
    </form>
  </UCard>
</template>
