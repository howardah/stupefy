<script setup lang="ts">
import { requestErrorMessage } from "~/utils/request-error";

useHead({ title: "Create a room" });

const toast = useToast();
const router = useRouter();
const api = useDatabaseApi();

const isSubmitting = ref(false);
const submitError = ref("");

function presentError(message: string) {
  submitError.value = message;
  console.error("[room/create] Room creation failed:", message);
  toast.add({ color: "error", title: message });
}

async function create(payload: { player: string; pw?: string; room: string }) {
  submitError.value = "";

  if (!payload.player || !payload.room) {
    presentError("Player name and room name are required.");
    return;
  }

  isSubmitting.value = true;

  try {
    console.info("[room/create] Creating room", {
      hasPassword: Boolean(payload.pw),
      player: payload.player,
      room: payload.room,
    });
    const entry = await api.createRoom(payload);

    await router.push({
      path: "/waiting-room",
      query: { id: entry.playerId, room: entry.roomName },
    });
  } catch (error) {
    presentError(requestErrorMessage(error, "Unable to create the room right now."));
  } finally {
    isSubmitting.value = false;
  }
}
</script>

<template>
  <div class="stu-shell">
    <AppHeader />
    <RoomFormPanel
      class="mx-auto w-full max-w-xl"
      button-color="primary"
      button-label="Create Room"
      description="Set up a room for your group. Add a password if you want to keep it private."
      :busy="isSubmitting"
      :error-message="submitError"
      heading="Create Room"
      player-placeholder="Moony"
      room-placeholder="Order of the Phoenix"
      submit-icon="i-lucide-wand-sparkles"
      submit-mode="create"
      @submit="create"
    />
  </div>
</template>
