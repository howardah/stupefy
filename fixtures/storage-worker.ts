/** One of several processes adding players to the same room. Usage: <database url> <first id> <count> */
import { readDatabaseConfig } from "../utils/storage/config";
import { closeDatabase, setDatabase } from "../utils/storage/database";
import { openDatabase } from "../utils/storage/open-database";
import { updateWaitingRoom } from "../utils/waiting-room/repository";

const [url, firstId, count] = process.argv.slice(2);
setDatabase(await openDatabase(readDatabaseConfig({ DATABASE_URL: url })));

async function addPlayer(id: number): Promise<void> {
  try {
    await updateWaitingRoom("Busy Hall", (room) => ({
      ...room!,
      players: [...room!.players, { id, name: `Player ${id}` }],
    }));
  } catch (error) {
    // Giving up after too many collisions is allowed. Losing a save without an error is not.
    if ((error as { statusCode?: number }).statusCode !== 409) throw error;
    await addPlayer(id);
  }
}

for (let index = 0; index < Number(count); index += 1) {
  await addPlayer(Number(firstId) + index);
}
await closeDatabase();
