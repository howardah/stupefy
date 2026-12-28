import type { BoardViewState } from "../types";
import { isAlive } from "./core";
import { canUseDobbyPower, copiedPowerName, dobbyHasClothes, hasPower, isGrayCard } from "./powers";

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

  if (canUseDobbyPower(player) && !turnCycle.used.includes("dobby_stupefy")) {
    actions.push(
      dobbyHasClothes(player)
        ? { id: "dobby_stupefy", label: "Dobby: Free Stupefy" }
        : { id: "dobby_punish_stupefy", label: "Dobby: Self-hit Stupefy" },
    );
  }

  const isTonks =
    hasPower(player, "nymphadora_tonks") || copiedPowerName(player) === "nymphadora_tonks";
  if (isTonks && !turnCycle.used.includes("tonks_copy")) {
    actions.push({ id: "tonks_copy", label: "Tonks: Copy power" });
  }

  return actions;
}

function withSelection({ turnCycle }: PowerState, player: PowerPlayer): PowerAction[] {
  if (turnCycle.phase !== "selected") return [];
  const actions: PowerAction[] = [];
  const [card] = turnCycle.cards;

  if (turnCycle.cards.length === 2) {
    if (hasPower(player, "fenrir_greyback")) {
      actions.push({ id: "fenrir_stupefy", label: "Fenrir: 2-card Stupefy" });
    }
    if (hasPower(player, "neville_longbottom")) {
      actions.push({ id: "neville_longbottom", label: "Neville: Heal 1" });
    }
  }

  if (turnCycle.cards.length === 1 && card) {
    const minervaUses = turnCycle.used.filter((entry) => entry === "minerva_mchonagall").length;
    if (hasPower(player, "minerva_mchonagall") && isGrayCard(card) && minervaUses < 2) {
      actions.push({ id: "minerva_mchonagall", label: "Minerva: Discard gray, draw 2" });
    }
    if (card.name === "protego" && hasPower(player, "molly_weasley")) {
      actions.push({ id: "molly_protego", label: "Molly: Give Protego" });
    }
  }

  return actions;
}

/** Powers the viewer may use right now. Shared by the board UI and server-side validation. */
export function getPowerActions(state: PowerState): PowerAction[] {
  const player = state.players.find((entry) => entry.id === state.playerId);
  if (!player || state.turn !== player.id || !isAlive(player, state.deadPlayers)) {
    return [];
  }

  return [...opening(state, player), ...withSelection(state, player)];
}
