<script setup lang="ts">
import type { PublicWaitingRoom, WaitingPlayer } from "~/utils/types";
import { requestErrorMessage } from "~/utils/request-error";

definePageMeta({
  middleware: "waiting-room-query",
});

const route = useRoute();
const router = useRouter();
const toast = useToast();
const api = useDatabaseApi();

const roomName = computed(() => String(route.query.room || ""));
const currentPlayerId = computed(() => Number(route.query.id || 0));
const seat = computed(() => ({ playerId: currentPlayerId.value, room: roomName.value }));
const sessionId = useState("waiting-room-session-id", () => crypto.randomUUID());

const roomState = ref<PublicWaitingRoom | null>(null);
const message = ref("");
const isRefreshing = ref(false);
const isStarting = ref(false);
const isUpdatingReady = ref(false);
const pageError = ref("");
const hasLoaded = ref(false);

const allPlayers = computed<WaitingPlayer[]>(() => roomState.value?.players || []);

const readyState = computed<Record<string, boolean>>(() => roomState.value?.ready || {});
const activePlayerIds = computed(() => roomState.value?.activePlayerIds || []);
const currentPlayerReady = computed(() => readyState.value[String(currentPlayerId.value)] === true);
const everyoneReady = computed(
  () =>
    allPlayers.value.length > 0 &&
    allPlayers.value.every((player) => readyState.value[String(player.id)] === true),
);

function presentError(messageText: string, error?: unknown) {
  pageError.value = messageText;
  if (error) {
    console.error("[waiting-room]", messageText, error);
  } else {
    console.error("[waiting-room]", messageText);
  }
  toast.add({ color: "error", title: messageText });
}

async function heartbeat() {
  await api.updateActive({ ...seat.value, sessionId: sessionId.value });
}

async function launchGameIfReady() {
  if (!everyoneReady.value || isStarting.value) return;

  isStarting.value = true;

  try {
    await api.startGame(seat.value);

    await router.push({
      path: "/play",
      query: { id: currentPlayerId.value, room: roomName.value },
    });
  } catch (error) {
    presentError(requestErrorMessage(error, "Unable to launch the game for this room."), error);
  } finally {
    isStarting.value = false;
  }
}

async function refreshRoom() {
  isRefreshing.value = true;
  pageError.value = "";

  try {
    roomState.value = await api.getWaitingRoom(seat.value);
    await heartbeat();
  } catch (error) {
    presentError(requestErrorMessage(error, "Unable to refresh the waiting room."), error);
  } finally {
    hasLoaded.value = true;
    isRefreshing.value = false;
  }
}

async function sendChat() {
  if (!message.value.trim()) return;

  const text = message.value.trim();
  message.value = "";

  try {
    roomState.value = await api.addChat({ ...seat.value, text });
  } catch (error) {
    message.value = text;
    presentError(requestErrorMessage(error, "Unable to send the chat message."), error);
  }
}

async function toggleReady() {
  isUpdatingReady.value = true;

  try {
    roomState.value = await api.setReady({ ...seat.value, ready: !currentPlayerReady.value });
  } catch (error) {
    presentError(requestErrorMessage(error, "Unable to update your ready status."), error);
  } finally {
    isUpdatingReady.value = false;
  }
}

await refreshRoom();

watch(
  everyoneReady,
  (ready) => {
    if (!ready || !hasLoaded.value) return;
    void launchGameIfReady();
  },
  { immediate: true },
);

let refreshTimer: ReturnType<typeof setInterval> | undefined;

onMounted(() => {
  refreshTimer = setInterval(() => {
    void refreshRoom();
  }, 4000);
});

onBeforeUnmount(async () => {
  if (refreshTimer) clearInterval(refreshTimer);

  try {
    await api.removeActive({ ...seat.value, sessionId: sessionId.value });
  } catch (error) {
    console.warn("[waiting-room] Could not clear this session.", error);
  }
});
</script>

<template>
  <div class="stu-shell">
    <AppHeader />
    <UAlert
      v-if="!roomName || !currentPlayerId"
      color="error"
      variant="soft"
      title="This room link is incomplete. Go back to the lobby and join again."
      class="mb-6"
    />
    <div
      v-else-if="!hasLoaded && isRefreshing"
      class="stu-panel mb-6 rounded-[2rem] px-6 py-8 text-center text-lg"
    >
      Loading room...
    </div>
    <WaitingRoomPanel
      :active-player-ids="activePlayerIds"
      :chat="roomState?.chat || []"
      :current-player-id="currentPlayerId"
      :current-player-ready="currentPlayerReady"
      :empty-message="hasLoaded ? 'No one has joined this room yet.' : 'Loading players...'"
      :error-message="pageError"
      :everyone-ready="everyoneReady"
      :is-refreshing="isRefreshing"
      :is-starting="isStarting"
      :is-updating-ready="isUpdatingReady"
      :message="message"
      :players="allPlayers"
      :ready-state="readyState"
      :room="roomName"
      @refresh="refreshRoom"
      @send="sendChat"
      @toggle-ready="toggleReady"
      @update="message = $event"
    />
  </div>
</template>
