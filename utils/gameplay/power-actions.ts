import type { BoardViewState } from "../types";
import { getPrimaryCharacter, isAlive } from "./core";
import { canUseDobbyPower, dobbyHasClothes, hasPower, isGrayCard } from "./powers";
import { canUseAnytimePower, selectedHandCards } from "./selection";

export interface PowerAction {
  id: string;
  label: string;
}

type PowerState = Pick<
  BoardViewState,
  "deadPlayers" | "playerId" | "players" | "turn" | "turnCycle"
>;
type PowerPlayer = PowerState["players"][number];

function opening({ turnCycle }: PowerState, player: PowerPlayer): PowerAction[] {
  if (turnCycle.phase !== "initial") return [];
  const actions: PowerAction[] = [];

  if (hasPower(player, "james_potter") && !turnCycle.used.includes("james_potter")) {
    actions.push({ id: "james_potter", label: "James: Lose 1, draw 2" });
  }

  const canCast = turnCycle.shots > 0 && !turnCycle.used.includes("dobby_stupefy");
  if (canUseDobbyPower(player) && canCast) {
    actions.push(
      dobbyHasClothes(player)
        ? { id: "dobby_stupefy", label: "Dobby: Free Stupefy" }
        : { id: "dobby_punish_stupefy", label: "Dobby: Self-hit Stupefy" },
    );
  }

  if (hasPower(player, "nymphadora_tonks") && !turnCycle.used.includes("tonks_copy")) {
    actions.push({ id: "tonks_copy", label: "Tonks: Copy power" });
  }

  return actions;
}

function withSelection({ turnCycle }: PowerState, player: PowerPlayer): PowerAction[] {
  if (turnCycle.phase !== "selected") return [];
  const actions: PowerAction[] = [];
  const [card] = turnCycle.cards;

  if (turnCycle.cards.length === 2 && hasPower(player, "fenrir_greyback") && turnCycle.shots > 0) {
    actions.push({ id: "fenrir_stupefy", label: "Fenrir: 2-card Stupefy" });
  }

  if (turnCycle.cards.length === 1 && card) {
    const minervaUses = turnCycle.used.filter((entry) => entry === "minerva_mchonagall").length;
    if (hasPower(player, "minerva_mchonagall") && isGrayCard(card) && minervaUses < 2) {
      actions.push({ id: "minerva_mchonagall", label: "Minerva: Discard gray, draw 2" });
    }
  }

  return actions;
}

/** A power that is waiting for a target, with no card that could be put back instead. */
function pending({ turnCycle }: PowerState): PowerAction[] {
  return turnCycle.phase === "selected" && turnCycle.cards.length === 0
    ? [{ id: "cancel", label: "Cancel" }]
    : [];
}

/** Neville and Molly may act at any point, so these also work between turns. */
function anytime(state: PowerState, player: PowerPlayer): PowerAction[] {
  if (state.turn !== player.id && !canUseAnytimePower(state, player)) return [];
  const cards = selectedHandCards(state, player.id);
  const character = getPrimaryCharacter(player);
  const actions: PowerAction[] = [];

  const isHurt = Boolean(character && character.health < character.maxHealth);
  if (hasPower(player, "neville_longbottom") && cards.length === 2 && isHurt) {
    actions.push({ id: "neville_longbottom", label: "Neville: Discard 2, heal 1" });
  }
  if (hasPower(player, "molly_weasley") && cards.length === 1 && cards[0]?.name === "protego") {
    actions.push({ id: "molly_protego", label: "Molly: Give Protego" });
  }
  return actions;
}

/** Powers the viewer may use right now. Shared by the board UI and server-side validation. */
export function getPowerActions(state: PowerState): PowerAction[] {
  const player = state.players.find((entry) => entry.id === state.playerId);
  if (!player || !isAlive(player, state.deadPlayers)) return [];

  const turnPowers =
    state.turn === player.id
      ? [...opening(state, player), ...withSelection(state, player), ...pending(state)]
      : [];
  return [...turnPowers, ...anytime(state, player)];
}
