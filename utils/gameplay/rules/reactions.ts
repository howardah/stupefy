import type { BoardViewState, GameCard, PlayerState } from "../../types";
import { getPrimaryCharacter } from "../core";
import { createResolutionEvent, promptFor } from "../events";
import { hasPower } from "../powers";
import { applyDamage } from "./damage";
import {
  checkTopCardForHouses,
  cloneDeckState,
  determineHouse,
  discardCards,
  ensureReactionState,
  getCurrentEvent,
  getPlayerById,
  maybeRewardHermione,
  type PushAlert,
  viewerPlayer,
} from "./shared";

function isProtegoCard(player: PlayerState, cardName: string) {
  if (hasPower(player, "luna_lovegood") || cardName === "protego") return true;
  return hasPower(player, "ginny_weasley") && cardName === "stupefy";
}

function isStupefyCard(player: PlayerState, cards: GameCard[]) {
  const [card] = cards;
  if (cards.length !== 1 || !card) return false;
  return card.name === "stupefy" || (hasPower(player, "ginny_weasley") && card.name === "protego");
}

/** Mundungus needs a Slytherin card whatever house he, or whoever copied him, belongs to. */
function hidingHouses(state: BoardViewState, player: PlayerState, action: string): string[] {
  if (action === "mundungusHide") return ["S"];
  const house = determineHouse(player, state);
  return action === "invisibilityHide" ? ["H", "S", "G", "R"].filter((h) => h !== house) : [house];
}

function resolveProtectionChoice(
  state: BoardViewState,
  action: string,
  actionIndex: number,
  pushAlert: PushAlert,
) {
  const player = viewerPlayer(state);
  const event = getCurrentEvent(state);

  if (!player || !event) {
    return false;
  }

  const reaction = ensureReactionState(state, state.playerId);
  reaction.choice = action;

  switch (action) {
    case "takeHit": {
      applyDamage(state, player, 1, {
        // Events keep a copy of the attacker, so take the real one: Draco steals from their hand.
        attacker: event.instigator && getPlayerById(state, event.instigator.id),
        source: state.turnCycle.action,
      });
      return true;
    }
    case "playProtego": {
      if (reaction.cards.length === 0) {
        pushAlert("Choose a Protego card first.", "info");
        return false;
      }

      // Her card covers her Stupefy only, so one Protego still stops her Garroting Gas.
      const requiredCards =
        state.turnCycle.action === "stupefy" && hasPower(event.instigator, "bellatrix_lestrange")
          ? 2
          : 1;

      if (reaction.cards.length !== requiredCards) {
        pushAlert(
          requiredCards === 2
            ? "Bellatrix's Stupefy needs two Protego cards to block."
            : "Choose exactly one Protego card.",
          "warning",
        );
        return false;
      }

      if (!reaction.cards.every((card) => isProtegoCard(player, card.name))) {
        pushAlert("You must choose cards that work as Protego charms.", "warning");
        return false;
      }

      const deck = cloneDeckState(state);
      discardCards(player, deck, reaction.cards);
      state.deck = deck;
      reaction.cards = [];
      maybeRewardHermione(state, player);
      return true;
    }
    case "playStupefy": {
      if (!isStupefyCard(player, reaction.cards)) {
        pushAlert("You must choose exactly one Stupefy card.", "warning");
        return false;
      }

      const deck = cloneDeckState(state);
      discardCards(player, deck, reaction.cards);
      state.deck = deck;
      reaction.cards = [];
      maybeRewardHermione(state, player);
      return true;
    }
    case "houseHide":
    case "invisibilityHide":
    case "mundungusHide": {
      const result = checkTopCardForHouses(state, hidingHouses(state, player, action));

      state.deck = result.deck;

      if (result.gotIt) {
        return true;
      }

      const options = promptFor(event, player.id)?.options ?? [];
      options.splice(actionIndex, 1);
      pushAlert(`Bummer! You drew a ${result.house}.`, "warning");
      return false;
    }
    case "clearEvent":
      return true;
    default:
      return false;
  }
}

function resolveStupefyResolution(state: BoardViewState, lastAction: string) {
  const instigator = state.players.find((player) => player.id === state.turn);
  const subject = state.players.find((player) => player.id === state.turnCycle.hotseat);

  if (!instigator || !subject) {
    return null;
  }

  const instigatorName = getPrimaryCharacter(instigator)?.shortName || instigator.name;
  const subjectName = getPrimaryCharacter(subject)?.shortName || subject.name;

  switch (lastAction) {
    case "houseHide":
      return createResolutionEvent(
        "You have successfully hidden and the spell missed.",
        [subject.id],
        `${subjectName} hid in a vanishing cabinet and ${instigatorName}'s Stupefy missed.`,
      );
    case "mundungusHide":
      return createResolutionEvent(
        "You have successfully hidden and the spell missed.",
        [subject.id],
        `${subjectName} slipped away and ${instigatorName}'s Stupefy missed.`,
      );
    case "takeHit":
      return createResolutionEvent(
        "You have taken a hit!",
        [subject.id],
        `${subjectName} was hit by ${instigatorName}'s Stupefy.`,
      );
    case "playProtego":
      return createResolutionEvent(
        "You have successfully cast Protego.",
        [subject.id],
        `${subjectName} used Protego and blocked ${instigatorName}'s Stupefy.`,
      );
    case "invisibilityHide":
      return createResolutionEvent(
        "You have successfully hidden and the spell missed.",
        [subject.id],
        `${subjectName} hid in an invisibility cloak and ${instigatorName}'s Stupefy missed.`,
      );
    case "clearEvent":
      return createResolutionEvent(
        "The spell missed.",
        [subject.id],
        `${subjectName} is untouchable and ${instigatorName}'s Stupefy missed.`,
      );
    default:
      return null;
  }
}

export { isProtegoCard, isStupefyCard, resolveProtectionChoice, resolveStupefyResolution };
