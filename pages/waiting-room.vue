<script setup lang="ts">
import type { PublicWaitingRoom, WaitingPlayer } from "~/utils/types";
import { isSeatLost, requestErrorMessage } from "~/utils/request-error";
import { MIN_PLAYERS } from "~/utils/room-limits";

definePageMeta({
  middleware: "waiting-room-query",
});

const route = useRoute();
const router = useRouter();
const toast = useToast();
const api = useDatabaseApi();

const roomName = computed(() => String(route.query.room || ""));
useHead({ title: () => (roomName.value ? `${roomName.value} waiting room` : "Waiting room") });
const currentPlayerId = computed(() => Number(route.query.id || 0));
const seat = computed(() => ({ playerId: currentPlayerId.value, room: roomName.value }));
const sessionId = useState("waiting-room-session-id", () => crypto.randomUUID());

const roomState = ref<PublicWaitingRoom | null>(null);
const message = ref("");
const isRefreshing = ref(false);
const isLeaving = ref(false);
const isStarting = ref(false);
const isUpdatingReady = ref(false);
const pageError = ref("");
const hasLoaded = ref(false);
const hasSeat = ref(true);

const allPlayers = computed<WaitingPlayer[]>(() => roomState.value?.players || []);

const readyState = computed<Record<string, boolean>>(() => roomState.value?.ready || {});
const activePlayerIds = computed(() => roomState.value?.activePlayerIds || []);
const currentPlayerReady = computed(() => readyState.value[String(currentPlayerId.value)] === true);
const everyoneReady = computed(
  () =>
    allPlayers.value.length >= MIN_PLAYERS &&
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

/** Stops polling a room this browser no longer has a seat in, and goes back to the lobby. */
async function returnToLobby(reason?: string) {
  hasSeat.value = false;
  if (refreshTimer) clearInterval(refreshTimer);
  if (reason) toast.add({ color: "warning", title: reason });
  await router.push("/");
}

async function refreshRoom() {
  if (!hasSeat.value) return;
  isRefreshing.value = true;
  pageError.value = "";

  try {
    roomState.value = await api.getWaitingRoom(seat.value);
    await heartbeat();
  } catch (error) {
    if (import.meta.client && hasLoaded.value && hasSeat.value && isSeatLost(error)) {
      await returnToLobby("You are no longer in this room.");
      return;
    }
    if (!hasSeat.value) return;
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

async function leaveRoom() {
  isLeaving.value = true;

  try {
    await api.leaveRoom(seat.value);
    await returnToLobby();
  } catch (error) {
    presentError(requestErrorMessage(error, "Unable to leave the room."), error);
  } finally {
    isLeaving.value = false;
  }
}

async function removePlayer(player: WaitingPlayer) {
  try {
    roomState.value = await api.removePlayer({ ...seat.value, targetId: player.id });
  } catch (error) {
    presentError(requestErrorMessage(error, `Unable to remove ${player.name}.`), error);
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

let refreshTimer: ReturnType<typeof setInterval> | undefined;

watch(
  () => everyoneReady.value && hasLoaded.value,
  (canStart) => {
    if (!canStart) return;
    void launchGameIfReady();
  },
  { immediate: true },
);

// Fetched here, not during setup, so the page still matches the server's HTML while it hydrates.
onMounted(() => {
  void refreshRoom();
  refreshTimer = setInterval(() => {
    void refreshRoom();
  }, 4000);
});

onBeforeUnmount(async () => {
  if (refreshTimer) clearInterval(refreshTimer);
  if (!hasSeat.value) return;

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
      class="stu-panel mb-6 px-6 py-8 text-center text-lg"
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
      :host-id="roomState?.hostId ?? null"
      :is-leaving="isLeaving"
      :is-refreshing="isRefreshing"
      :is-starting="isStarting"
      :is-updating-ready="isUpdatingReady"
      :message="message"
      :players="allPlayers"
      :ready-state="readyState"
      :room="roomName"
      @leave="leaveRoom"
      @refresh="refreshRoom"
      @remove="removePlayer"
      @send="sendChat"
      @toggle-ready="toggleReady"
      @update="message = $event"
    />
  </div>
</template>
