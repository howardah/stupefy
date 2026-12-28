import type { BoardViewState, CharacterPowerName, GameCard, PlayerState } from "../types";
import { getPrimaryCharacter } from "./core";

const HALLOWS = ["elder_wand", "invisibility_cloak", "resurrection_stone"] as const;

export function hasPower(
  player: PlayerState | null | undefined,
  powerName: CharacterPowerName,
): boolean {
  if (!player) {
    return false;
  }

  return player.power.includes(powerName);
}

export function hasTableauCard(player: PlayerState | null | undefined, cardName: string): boolean {
  if (!player) {
    return false;
  }

  return player.tableau.some((card) => card.name === cardName);
}

export function isMasterOfDeath(player: PlayerState | null | undefined): boolean {
  if (!player) {
    return false;
  }

  return HALLOWS.every((cardName) => hasTableauCard(player, cardName));
}

export function canUseHideCards(player: PlayerState | null | undefined): boolean {
  return !hasPower(player, "voldemort");
}

export function ignoresOpposingTableau(activePlayer: PlayerState | null | undefined): boolean {
  return hasPower(activePlayer, "albus_dumbledore");
}

export function handLimitForPlayer(player: PlayerState | null | undefined): number {
  if (!player) {
    return 0;
  }

  if (hasPower(player, "severus_snape")) {
    return 10;
  }

  return getPrimaryCharacter(player)?.health ?? 0;
}

/** Cards printed with a purple border stay in front of a player. All the others are gray. */
const PURPLE_CARDS = [
  "aspen_wand",
  "azkaban",
  "broomstick",
  "elder_wand",
  "expecto_patronum",
  "fiendfyre",
  "holly_wand",
  "invisibility_cloak",
  "larch_wand",
  "polyjuice_potion",
  "resurrection_stone",
  "vanishing_cabinet",
  "yew_wand",
];

export function isGrayCard(card: GameCard): boolean {
  return !PURPLE_CARDS.includes(card.name);
}

export function canUseDobbyPower(player: PlayerState | null | undefined): boolean {
  return hasPower(player, "dobby");
}

export function dobbyHasClothes(player: PlayerState | null | undefined): boolean {
  return Boolean(player && player.tableau.length >= 2);
}

type TurnState = Pick<BoardViewState, "players" | "turn">;

/** During Dumbledore's turn, cards in front of the other players have no effect. */
export function isTableauIgnored({ players, turn }: TurnState, owner: PlayerState): boolean {
  const active = players.find((player) => player.id === turn);
  return owner.id !== turn && ignoresOpposingTableau(active);
}

export function hasHallowsProtection(state: TurnState, player: PlayerState): boolean {
  return isMasterOfDeath(player) && !isTableauIgnored(state, player);
}

/** "The bearer of the Holly Wand may not lose his/her last life point to the Yew Wand." */
export function hasHollyProtection(
  state: TurnState,
  player: PlayerState,
  attacker: PlayerState | null | undefined,
): boolean {
  return (
    hasTableauCard(player, "holly_wand") &&
    hasTableauCard(attacker, "yew_wand") &&
    !isTableauIgnored(state, player)
  );
}
