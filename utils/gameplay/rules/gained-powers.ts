import type { BoardViewState, CharacterCard, PlayerState } from "../../types";
import { isCharacterPowerName } from "../../types";
import { getPrimaryCharacter } from "../core";
import { createResolutionEvent } from "../events";
import { hasUnlimitedShots } from "../turn-cycle";
import { resetTurnSelection } from "./shared";

/** Adds a power until the player's next turn, when `passTurn` leaves them with only their own. */
function gainPower(state: BoardViewState, player: PlayerState, source: CharacterCard) {
  const { turnCycle } = state;
  const { fileName } = source;
  if (!isCharacterPowerName(fileName) || player.power.includes(fileName)) return;

  player.power.push(fileName);
  if (hasUnlimitedShots(player)) turnCycle.shots = 9999;
  if (fileName === "fred_and_george") {
    // Their power replaces the opening draw, so it is too late once a card has been drawn.
    if (turnCycle.draw === 2) turnCycle.draw = 3;
    else turnCycle.used.push("fred_and_george");
  }
}

/** Tonks copies anyone in play except Mad-Eye. The Resurrection Stone borrows from the dead. */
function copyPower(
  state: BoardViewState,
  player: PlayerState,
  target: PlayerState,
  means: "ressurection_stone" | "tonks_copy",
) {
  const source = getPrimaryCharacter(target);
  if (!source || target.id === player.id) return;

  gainPower(state, player, source);
  state.turnCycle.used.push(means);
  resetTurnSelection(state);

  const name = getPrimaryCharacter(player)?.shortName || player.name;
  const how = means === "tonks_copy" ? "copied" : "used the Resurrection Stone to gain";
  state.events.push(
    createResolutionEvent(
      `You ${how} ${source.shortName}'s power until your next turn.`,
      [player.id],
      `${name} ${how} ${source.shortName}'s power until their next turn.`,
    ),
  );
}

export { copyPower };
