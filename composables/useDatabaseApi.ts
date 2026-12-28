import type {
  GameCommandResponse,
  GameState,
  OpenWaitingRoomSummary,
  PublicWaitingRoom,
  RoomEntry,
} from "~/utils/types";
import type { GameplayCommand } from "~/utils/gameplay/commands/types";
import { requestErrorMessage } from "~/utils/request-error";

interface EntryBody {
  player: string;
  pw?: string;
  room: string;
}

/** Names the seat. The matching session cookie, sent by the browser, is what proves it. */
interface Seat {
  playerId: number;
  room: string;
}

export function useDatabaseApi() {
  // Passes the browser's cookies along when a page is rendered on the server.
  const fetcher = useRequestFetch() as typeof $fetch;

  async function request<T>(path: string, options?: Parameters<typeof $fetch<T>>[1]) {
    try {
      return (await fetcher<T>(path, options)) as T;
    } catch (error) {
      // The error object holds the request body, which can include a room password.
      const reason = requestErrorMessage(error, "Unknown error.");
      console.error(`[useDatabaseApi] Request failed: ${path}`, reason);
      throw error;
    }
  }

  const post = <T>(path: string, body: object) => request<T>(path, { body, method: "POST" });

  return {
    addChat: (body: Seat & { text: string }) =>
      post<PublicWaitingRoom>("/database/wait/chat/", body),
    createRoom: (body: EntryBody) => post<RoomEntry>("/database/wait/create/", body),
    getGame: (params: Seat) => request<GameState>("/database/players/", { params }),
    getOpenRooms: () => request<OpenWaitingRoomSummary[]>("/database/wait/open/"),
    getWaitingRoom: (params: Seat) => request<PublicWaitingRoom>("/database/wait/get/", { params }),
    joinRoom: (body: EntryBody) => post<RoomEntry>("/database/wait/join/", body),
    leaveRoom: (body: Seat) => post<{ left: boolean }>("/database/wait/leave/", body),
    removeActive: (body: Seat & { sessionId: string }) =>
      request<PublicWaitingRoom>("/database/wait/active/", { body, method: "DELETE" }),
    removePlayer: (body: Seat & { targetId: number }) =>
      post<PublicWaitingRoom>("/database/wait/remove/", body),
    reopenRoom: (body: Seat) => post<PublicWaitingRoom>("/database/wait/rematch/", body),
    sendCommand: (body: Seat & { command: GameplayCommand }) =>
      post<GameCommandResponse>("/database/players/command/", body),
    setReady: (body: Seat & { ready: boolean }) =>
      post<PublicWaitingRoom>("/database/wait/ready/", body),
    startGame: (body: Seat) => post<{ started: boolean }>("/database/wait/start/", body),
    updateActive: (body: Seat & { sessionId: string }) =>
      post<PublicWaitingRoom>("/database/wait/active/", body),
  };
}
