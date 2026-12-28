<script setup lang="ts">
import type { OpenWaitingRoomSummary } from "~/utils/types";
import { MAX_PLAYERS } from "~/utils/room-limits";

defineProps<{
  isRefreshing?: boolean;
  loadError?: string;
  rooms: OpenWaitingRoomSummary[];
}>();

const emit = defineEmits<{
  pick: [roomName: string];
  refresh: [];
}>();

function formatUpdatedAt(updatedAt: number): string {
  if (!updatedAt) return "Recently active";

  return new Intl.DateTimeFormat(undefined, {
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    month: "short",
  }).format(updatedAt);
}
</script>

<template>
  <UCard class="stu-panel">
    <template #header>
      <div class="flex items-start justify-between gap-4">
        <div>
          <h2 class="text-2xl font-semibold uppercase tracking-[0.2em]">Open Rooms</h2>
          <p class="mt-2 text-sm text-ink-soft">
            These rooms do not require a password and have not started yet.
          </p>
        </div>
        <UButton
          color="neutral"
          variant="soft"
          icon="i-lucide-refresh-cw"
          :loading="isRefreshing"
          label="Refresh"
          @click="emit('refresh')"
        />
      </div>
    </template>

    <UAlert v-if="loadError" color="error" variant="soft" :title="loadError" class="mb-4" />

    <div v-if="rooms.length" class="grid gap-3">
      <button
        v-for="room in rooms"
        :key="room.roomName"
        type="button"
        class="rounded-item border border-[rgba(33,22,15,0.08)] bg-white/70 px-4 py-4 text-left transition hover:border-[rgba(33,22,15,0.18)] hover:bg-white"
        @click="emit('pick', room.roomName)"
      >
        <div class="flex items-center justify-between gap-4">
          <div>
            <div class="text-lg font-semibold text-default">{{ room.roomName }}</div>
            <div class="mt-1 text-sm text-ink-soft">
              {{ room.playerCount }} / {{ MAX_PLAYERS }} players, {{ room.activeCount }} here now
              <span v-if="room.playerCount >= MAX_PLAYERS" class="font-semibold">· Full</span>
            </div>
          </div>
          <div class="text-right text-xs uppercase tracking-[0.18em] text-ink-soft">
            {{ formatUpdatedAt(room.updatedAt) }}
          </div>
        </div>
      </button>
    </div>

    <div v-else class="rounded-item bg-white/60 px-5 py-6 text-sm text-ink-soft">
      {{
        isRefreshing
          ? "Loading open rooms..."
          : "No open rooms yet. Enter a room name to join a private room, or create a new one."
      }}
    </div>
  </UCard>
</template>
