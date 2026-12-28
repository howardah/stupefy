import type { BoardViewState, GameEvent, PlayerState } from "../../types";
import { cardsIndexName, getPrimaryCharacter, isAlive } from "../core";
import { createResolutionEvent, deathCheck, isMollyPrompt, isResolutionEvent } from "../events";
import { cycleCleanse } from "../turn-cycle";
import { drinkButterbeer } from "./butterbeer";
import {
  clearCurrentEvent,
  cloneDeckState,
  createDeathPrompt,
  maybeRewardHermione,
  restoreTurnCycleAfterDeath,
} from "./shared";

const VOLDEMORT_MAX_HEALTH = 7;

function getDyingPlayers(state: BoardViewState) {
  const dyingIds = deathCheck(state.players, state.deadPlayers);
  return state.players.filter((player) => dyingIds.includes(player.id));
}

function queueLilySavePrompts(state: BoardViewState, dyingPlayer: PlayerState) {
  const lilyPlayers = state.players.filter((player) => {
    return isAlive(player, state.deadPlayers) && player.power.includes("lily_potter");
  });

  for (const lilyPlayer of [...lilyPlayers].reverse()) {
    state.events.unshift(
      createDeathPrompt(
        `${getPrimaryCharacter(dyingPlayer)?.shortName || dyingPlayer.name} is about to die. Would you like to give up a life point to save them?`,
        lilyPlayer,
        [
          { label: "Yes", function: "lily_yes" },
          { label: "No", function: "lily_no" },
        ],
        `${getPrimaryCharacter(lilyPlayer)?.shortName || lilyPlayer.name} has a chance to save ${getPrimaryCharacter(dyingPlayer)?.shortName || dyingPlayer.name}.`,
      ),
    );
  }

  return lilyPlayers.length > 0;
}

/** A dead player cannot answer prompts, so withdraw any that are still waiting for them. */
function withdrawPromptsFor(state: BoardViewState, playerId: number) {
  const isPrompt = (event: GameEvent) => !isResolutionEvent(event) && !isMollyPrompt(event);
  const hadPrompts = state.events.some(isPrompt);

  for (const event of state.events.filter(isPrompt)) {
    event.target = event.target.filter((target) => target !== playerId);
  }
  state.events = state.events.filter((event) => !isPrompt(event) || event.target.length > 0);

  if (hadPrompts && !state.events.some(isPrompt)) {
    const { afterDeath } = state.turnCycle;
    state.turnCycle = {
      ...cycleCleanse(state.turnCycle, state.players, state.turn),
      afterDeath: afterDeath && { action: "", phase: "initial" },
    };
  }
}

function applyFinalDeathConsequences(state: BoardViewState, player: PlayerState) {
  const deck = cloneDeckState(state);
  state.deadPlayers.push(player.id);
  withdrawPromptsFor(state, player.id);

  state.events.push(
    createResolutionEvent(
      "You are out of the game, but you can stay and watch how it ends.",
      [player.id],
      `${getPrimaryCharacter(player)?.shortName || player.name} has been defeated.`,
    ),
  );

  for (const powerPlayer of state.players) {
    if (
      powerPlayer.id !== player.id &&
      !state.deadPlayers.includes(powerPlayer.id) &&
      powerPlayer.power.includes("voldemort")
    ) {
      const character = getPrimaryCharacter(powerPlayer);
      if (character) {
        // "Voldemort unlocks two wands and heals for two life points", up to the seven printed.
        const limit = VOLDEMORT_MAX_HEALTH + (powerPlayer.role === "minister" ? 1 : 0);
        character.maxHealth = Math.max(
          character.maxHealth,
          Math.min(character.maxHealth + 2, limit),
        );
        character.health = Math.min(character.health + 2, character.maxHealth);
      }
    }

    if (
      powerPlayer.id !== player.id &&
      !state.deadPlayers.includes(powerPlayer.id) &&
      powerPlayer.power.includes("lucius_malfoy")
    ) {
      powerPlayer.hand.unshift(...deck.drawCards(2));
    }
  }

  if (player.hand.length + player.tableau.length > 0) {
    if (player.power.includes("molly_weasley")) {
      state.events.unshift(
        createDeathPrompt(
          "You can choose a player to give your cards to or decide to pass.",
          player,
          [{ label: "Skip", function: "molly" }],
          "Molly has died and is choosing who to will her cards to.",
        ),
      );
      state.deck = deck;
      return { interrupted: true };
    }

    const umbridge = state.players.find(
      (powerPlayer) =>
        powerPlayer.id !== player.id &&
        !state.deadPlayers.includes(powerPlayer.id) &&
        powerPlayer.power.includes("dolores_umbridge"),
    );

    if (umbridge) {
      umbridge.hand.unshift(...player.hand.splice(0), ...player.tableau.splice(0));
    }
  }

  deck.serveCards(player.hand.splice(0));
  deck.serveCards(player.tableau.splice(0));
  state.deck = deck;
  return { interrupted: false };
}

/** Spares a dying player through Butterbeer or Harry's power, if either applies. */
function trySelfRescue(state: BoardViewState, player: PlayerState): boolean {
  const character = getPrimaryCharacter(player);

  const butterbeerIndex = cardsIndexName(player.hand, "butterbeer");
  if (butterbeerIndex !== -1) {
    const deck = cloneDeckState(state);
    deck.serveCards(player.hand.splice(butterbeerIndex, 1));
    state.deck = deck;

    drinkButterbeer(player);
    maybeRewardHermione(state, player);

    state.events.push(
      createResolutionEvent(
        "You drank a butterbeer and were spared from death.",
        [player.id],
        `${character?.shortName || player.name} drank a butterbeer and was spared from death.`,
      ),
    );
    return true;
  }

  if (player.power.includes("harry_potter") && character && !character.wasSpared) {
    character.wasSpared = true;
    character.health += 1;
    state.events.push(
      createResolutionEvent(
        "Harry's power spared you from death. It will not save you again until your next turn.",
        [player.id],
        `${character.shortName || player.name} was spared from death by Harry Potter's power.`,
      ),
    );
    return true;
  }

  return false;
}

/**
 * Resolves every dying player. Stops early when Lily or Molly has a decision to make; the turn
 * cycle is restored once nobody is left to resolve. `lilyDeclined` applies to the first dying
 * player only, because that is the player Lily was asked about.
 */
function applyAdvancedDeaths(state: BoardViewState, lilyDeclined = false) {
  const dyingPlayers = getDyingPlayers(state);

  if (dyingPlayers.length > 0 && !state.turnCycle.afterDeath?.phase) {
    state.turnCycle.afterDeath = {
      action: state.turnCycle.action,
      phase: state.turnCycle.phase,
    };
  }

  for (const [index, player] of dyingPlayers.entries()) {
    state.turnCycle.phase = "death";
    state.turnCycle.action = "death";

    if (trySelfRescue(state, player)) {
      continue;
    }

    const alreadyDeclined = lilyDeclined && index === 0;
    if (!alreadyDeclined && queueLilySavePrompts(state, player)) {
      return;
    }

    if (applyFinalDeathConsequences(state, player).interrupted) {
      return;
    }
  }

  restoreTurnCycleAfterDeath(state);
}

function settleMollyEstate(state: BoardViewState, molly: PlayerState, heir?: PlayerState) {
  heir?.hand.unshift(...molly.hand.splice(0), ...molly.tableau.splice(0));

  const deck = cloneDeckState(state);
  deck.serveCards(molly.hand.splice(0));
  deck.serveCards(molly.tableau.splice(0));
  state.deck = deck;

  clearCurrentEvent(state);
  applyAdvancedDeaths(state);
}

function resolveDeathChoice(state: BoardViewState, action: string) {
  const event = state.events[0];

  if (action === "lily_yes") {
    const lily = state.players.find((player) => player.id === state.playerId);
    const dyingPlayer = getDyingPlayers(state)[0];

    if (!lily || !dyingPlayer) {
      return { handled: false };
    }

    const lilyCharacter = getPrimaryCharacter(lily);
    const dyingCharacter = getPrimaryCharacter(dyingPlayer);
    if (lilyCharacter && dyingCharacter) {
      dyingCharacter.health += 1;
      lilyCharacter.health -= 1;
    }

    const promptMessage = `${getPrimaryCharacter(dyingPlayer)?.shortName || dyingPlayer.name} is about to die. Would you like to give up a life point to save them?`;
    state.events = state.events.filter(
      (currentEvent) => currentEvent.popup?.message !== promptMessage,
    );
    state.events.unshift(
      createResolutionEvent(
        `${getPrimaryCharacter(lily)?.shortName || lily.name} sacrificed a life point to save your life!`,
        [dyingPlayer.id],
        `${getPrimaryCharacter(lily)?.shortName || lily.name} sacrificed a life point to save ${getPrimaryCharacter(dyingPlayer)?.shortName || dyingPlayer.name}'s life.`,
      ),
    );
    // Lily may have given up her last life point.
    applyAdvancedDeaths(state);
    return { handled: true };
  }

  if (action === "lily_no") {
    const currentMessage = event?.popup?.message || "";
    clearCurrentEvent(state);

    if (
      currentMessage &&
      state.events.some((currentEvent) => currentEvent.popup?.message === currentMessage)
    ) {
      return { handled: true };
    }

    applyAdvancedDeaths(state, true);
    return { handled: true };
  }

  if (action === "molly") {
    const molly = state.players.find((player) => player.id === state.playerId);
    if (!molly) {
      return { handled: false };
    }

    settleMollyEstate(state, molly);
    return { handled: true };
  }

  return { handled: false };
}

export {
  applyAdvancedDeaths,
  getDyingPlayers,
  queueLilySavePrompts,
  resolveDeathChoice,
  settleMollyEstate,
};
