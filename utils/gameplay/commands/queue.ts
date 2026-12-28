import type { GameplayCommand } from "./types";

/** Sends one command and reports whether it reached the server. */
type Deliver = (command: GameplayCommand) => Promise<boolean>;

/** Drawing is the one move a player means to make twice in a row. */
function isRepeatable(command: GameplayCommand): boolean {
  return command.type === "deck" && command.pile === "draw";
}

/**
 * Sends commands one at a time, in the order they were clicked. A double click on anything but the
 * draw pile counts once. After a failure the rest are dropped, because they assumed it had worked.
 */
export function createCommandQueue(deliver: Deliver) {
  let pending: GameplayCommand[] = [];
  let running: Promise<void> | null = null;

  async function drain() {
    while (pending.length > 0) {
      const wasDelivered = await deliver(pending[0]!);
      pending = wasDelivered ? pending.slice(1) : [];
    }
    running = null;
  }

  function send(command: GameplayCommand): Promise<void> {
    const key = JSON.stringify(command);
    const isDuplicate = pending.some((entry) => JSON.stringify(entry) === key);

    if (!isDuplicate || isRepeatable(command)) {
      pending = [...pending, command];
    }
    running ??= drain();
    return running;
  }

  return { send };
}
