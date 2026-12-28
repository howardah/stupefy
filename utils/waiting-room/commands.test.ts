import { afterAll, beforeEach, describe, expect, test } from "bun:test";
import { useTestDatabase } from "../../fixtures/test-database";
import { MAX_CHAT_MESSAGES, MAX_PLAYERS } from "../room-limits";
import { setDatabase } from "../storage/database";
import { readGameRoom } from "../storage/game-rooms";
import {
  addChat,
  joinWaitRoom,
  makeWaitRoom,
  startWaitRoomGame,
  updateActive,
  updateReadyStatus,
} from "./commands";
import { readWaitingRoom } from "./repository";

beforeEach(async () => {
  await useTestDatabase();
});
afterAll(() => setDatabase(undefined));

const entry = (player: string, room = "Room 1") => ({ password: "", player, room });
const join = (player: string, room?: string) =>
  joinWaitRoom(entry(player, room), () => undefined).then(({ session }) => session);
const create = (room?: string) => makeWaitRoom(entry("Ann", room)).then(({ session }) => session);

describe("player limits", () => {
  test("one ready player cannot start, and is told why", async () => {
    const ann = await create();
    await updateReadyStatus(ann, true);

    expect(startWaitRoomGame(ann)).rejects.toMatchObject({
      message: "A game needs at least 2 players.",
      statusCode: 409,
    });
    expect(await readGameRoom("Room 1")).toBeNull();
  });

  test("two ready players both get a role", async () => {
    const ann = await create();
    const bob = await join("Bob");
    await updateReadyStatus(ann, true);
    await updateReadyStatus(bob, true);

    const game = await startWaitRoomGame(ann);
    expect(game.players.map((player) => player.role).toSorted()).toEqual([
      "death eater",
      "minister",
    ]);
  });

  test("a tenth player is told the room is full, and a seated player can still return", async () => {
    const ann = await create();
    for (let seat = 2; seat <= MAX_PLAYERS; seat += 1) await join(`P${seat}`);

    expect(join("Late")).rejects.toMatchObject({
      message: "This room is full. A game can have at most 9 players.",
      statusCode: 409,
    });
    const returned = await joinWaitRoom(entry("Ann"), (id) =>
      id === ann.playerId ? ann.token : undefined,
    );
    expect(returned.session.playerId).toBe(ann.playerId);
    expect((await readWaitingRoom("Room 1"))?.players).toHaveLength(MAX_PLAYERS);
  });
});

describe("room names", () => {
  test("a name that shares a key with an active room is refused with a reason", async () => {
    await create("Room 1");
    expect(create("room-1")).rejects.toMatchObject({
      message: expect.stringContaining("too similar to an active room"),
      statusCode: 409,
    });
    expect(create("Room 1")).rejects.toMatchObject({
      message: expect.stringContaining("already exists"),
      statusCode: 409,
    });
  });
});

test("presence for an unknown room is refused and creates nothing", async () => {
  expect(
    updateActive({ playerId: 11, room: "Nowhere", token: "x" }, "session"),
  ).rejects.toMatchObject({ statusCode: 404 });
  expect(await readWaitingRoom("Nowhere")).toBeNull();
});

test("only the latest chat messages are kept", async () => {
  const ann = await create();
  for (let index = 0; index <= MAX_CHAT_MESSAGES; index += 1) await addChat(ann, `m${index}`);

  const chat = (await readWaitingRoom("Room 1"))!.chat;
  expect(chat).toHaveLength(MAX_CHAT_MESSAGES);
  expect(chat.at(-1)?.text).toBe(`m${MAX_CHAT_MESSAGES}`);
});
