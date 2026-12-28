import type { PlayerState } from "../../types";
import { getPrimaryCharacter } from "../core";
import { hasPower } from "../powers";

/** Heals for a played Butterbeer and returns the points gained. Hagrid gains two. */
function drinkButterbeer(player: PlayerState): number {
  const character = getPrimaryCharacter(player);
  if (!character) return 0;

  const healing = hasPower(player, "rubeus_hagrid") ? 2 : 1;
  const before = character.health;
  character.health = Math.min(character.health + healing, character.maxHealth);
  return character.health - before;
}

export { drinkButterbeer };
