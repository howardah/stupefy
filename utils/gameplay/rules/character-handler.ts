import type { BoardViewState } from "../../types";
import { getPrimaryCharacter, isAlive } from "../core";
import { createResolutionEvent, isMollyPrompt } from "../events";
import { cycleCleanse } from "../turn-cycle";
import {
  startFelixSelection,
  startFiendfyre,
  startFreeStupefy,
  startStupefy,
  startWizardsDuel,
} from "./actions";
import { drinkButterbeer } from "./butterbeer";
import { settleMollyEstate } from "./death";
import { copyPower } from "./gained-powers";
import {
  discardSelected,
  getCurrentEvent,
  getPlayerById,
  type PushAlert,
  type RuleResult,
  viewerPlayer,
} from "./shared";

function handleRuleCharacterClick(
  state: BoardViewState,
  targetPlayerId: number,
  pushAlert: PushAlert,
): RuleResult {
  const currentEvent = getCurrentEvent(state);
  const targetPlayer = getPlayerById(state, targetPlayerId);

  if (!targetPlayer) {
    return { handled: false };
  }

  if (
    state.turnCycle.phase === "death" &&
    currentEvent &&
    isMollyPrompt(currentEvent) &&
    currentEvent.target.includes(state.playerId)
  ) {
    const molly = viewerPlayer(state);
    if (!molly || !isAlive(targetPlayer, state.deadPlayers)) {
      return { handled: true };
    }

    settleMollyEstate(state, molly, targetPlayer);
    return { handled: true };
  }

  switch (state.turnCycle.action) {
    case "butterbeer": {
      const character = getPrimaryCharacter(targetPlayer);
      if (!character || character.health >= character.maxHealth) {
        pushAlert("You are already at full health.", "info");
        return { handled: true };
      }

      const discarded = discardSelected(state);
      if (!discarded) return { handled: false };
      state.deck = discarded.deck;

      const healed = drinkButterbeer(targetPlayer);
      const result = `healed for ${healed} ${healed === 1 ? "point" : "points"}!`;
      state.events.push(
        createResolutionEvent(
          `You drank Butterbeer and were ${result}`,
          [targetPlayer.id],
          `${character.shortName} drank Butterbeer and was ${result}`,
        ),
      );
      state.turnCycle = cycleCleanse(state.turnCycle, state.players, state.turn);
      return { handled: true };
    }
    case "stupefy":
      return { handled: startStupefy(state, targetPlayer) };
    case "dobby_stupefy":
      return { handled: startFreeStupefy(state, targetPlayer) };
    case "dobby_punish_stupefy":
      return { handled: startFreeStupefy(state, targetPlayer, true) };
    case "fenrir_stupefy":
      return { handled: startStupefy(state, targetPlayer) };
    case "wizards_duel":
      return { handled: startWizardsDuel(state, targetPlayer) };
    case "felix":
      return { handled: startFelixSelection(state, targetPlayer, pushAlert) };
    case "fiendfyre":
      return { handled: startFiendfyre(state, targetPlayer.id) };
    case "tonks_copy": {
      if (getPrimaryCharacter(targetPlayer)?.fileName === "mad-eye_moody") {
        pushAlert("Tonks cannot copy Mad-Eye Moody's power. Choose someone else.", "info");
        return { handled: true };
      }
      copyPower(state, viewerPlayer(state)!, targetPlayer, "tonks_copy");
      return { handled: true };
    }
    case "ressurection_stone":
    case "resurrection_stone":
      copyPower(state, viewerPlayer(state)!, targetPlayer, "ressurection_stone");
      return { handled: true };
    default:
      return { handled: false };
  }
}

export { handleRuleCharacterClick };
