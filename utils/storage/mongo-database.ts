import { type Collection, MongoClient } from "mongodb";
import { CHECK_IN_TTL_MS, type RoomDatabase, type RoomRecord, type RoomTable } from "./types";

type RoomDocument = Omit<RoomRecord, "key"> & { _id: string };

interface CheckInDocument {
  _id: string;
  at: number;
  key: string;
  playerId: number;
}

const DATABASE_NAME = "stupefy";

function toDocument({ key, ...record }: RoomRecord): RoomDocument {
  return { _id: key, ...record };
}

function isDuplicateKeyError(error: unknown): boolean {
  return (error as { code?: number } | null)?.code === 11000;
}

function createRoomTable(collection: Collection<RoomDocument>): RoomTable {
  return {
    async find(key) {
      return (await collection.findOne({ _id: key }))?.state ?? null;
    },
    async insert(record) {
      try {
        await collection.insertOne(toDocument(record));
        return true;
      } catch (error) {
        if (isDuplicateKeyError(error)) return false;
        throw error;
      }
    },
    async listOpen() {
      const rooms = await collection.find({ isOpen: true }).toArray();
      return rooms.map((room) => room.state);
    },
    async replace(record, previousVersion) {
      const { matchedCount } = await collection.replaceOne(
        { _id: record.key, version: previousVersion },
        toDocument(record),
      );
      return matchedCount === 1;
    },
  };
}

export async function openMongoDatabase(url: string): Promise<RoomDatabase> {
  const client = new MongoClient(url, { ignoreUndefined: true });
  // Always this name, as before. Room names were once collection names here, but never held a "_".
  const database = client.db(DATABASE_NAME);
  const games = database.collection<RoomDocument>("game_rooms");
  const waitingRooms = database.collection<RoomDocument>("waiting_rooms");
  const checkIns = database.collection<CheckInDocument>("player_check_ins");

  try {
    await client.connect();
    await Promise.all([
      games.createIndex({ purgeAt: 1 }),
      waitingRooms.createIndex({ purgeAt: 1 }),
      waitingRooms.createIndex({ isOpen: 1 }),
      checkIns.createIndex({ key: 1 }),
    ]);
  } catch (error) {
    await client.close();
    throw error;
  }

  return {
    close: () => client.close(),
    async deleteExpired(now) {
      await Promise.all([
        games.deleteMany({ purgeAt: { $lte: now } }),
        waitingRooms.deleteMany({ purgeAt: { $lte: now } }),
        checkIns.deleteMany({ at: { $lte: now - CHECK_IN_TTL_MS } }),
      ]);
    },
    games: createRoomTable(games),
    async readCheckIns(key) {
      const found = await checkIns.find({ key }).toArray();
      return Object.fromEntries(found.map(({ at, playerId }) => [playerId, at]));
    },
    async recordCheckIn(key, playerId, at) {
      await checkIns.updateOne(
        { _id: `${key}:${playerId}` },
        { $set: { at, key, playerId } },
        { upsert: true },
      );
    },
    waitingRooms: createRoomTable(waitingRooms),
  };
}
