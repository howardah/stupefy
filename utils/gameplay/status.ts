import type { BoardViewState, GameplayTarget, PlayerState } from "../types";
import { cardDisplayName } from "./card-names";
import { getPrimaryCharacter, isChoosing } from "./core";
import { handLimitForPlayer, hasPower } from "./powers";
import { canUseAnytimePower } from "./selection";
import { getAvailableTargets } from "./targeting";
import { hasUnlimitedShots, incrementTurn } from "./turn-cycle";

interface PlayerStatus {
  /** What is happening, in one sentence. */
  title: string;
  /** What this player can do about it. May be empty. */
  detail: string;
}

/** How each target reads after "Choose". Targets that only narrow another one are left out. */
const TARGET_PHRASES: Array<[GameplayTarget, string]> = [
  ["characters", "a highlighted player"],
  ["my-character", "your character"],
  ["my-tableau-empty", "the empty place in front of you"],
  ["tableau", "a highlighted card in front of a player"],
  ["hand", "a hidden card in a player's hand"],
  ["between-characters", "a new seat between two players"],
  ["table-empty", "the empty place on the table"],
  ["discard", "the discard pile to discard"],
];

function joinList(items: string[], word: "and" | "or"): string {
  if (items.length < 2) return items[0] ?? "";
  const comma = items.length > 2 ? "," : "";
  return `${items.slice(0, -1).join(", ")}${comma} ${word} ${items.at(-1)}`;
}

function plural(count: number, noun: string): string {
  return `${count} ${noun}${count === 1 ? "" : "s"}`;
}

function nameOf(players: PlayerState[], id: number | null): string {
  return players.find((player) => player.id === id)?.name ?? "Another player";
}

function choosingStatus(state: BoardViewState, viewer: PlayerState): PlayerStatus | null {
  const choosing = state.players.filter(isChoosing);
  if (choosing.length === 0) return null;
  if (isChoosing(viewer)) return { title: "Choose your character.", detail: "" };

  const names = joinList(
    choosing.map((player) => player.name),
    "and",
  );
  return {
    title: `Waiting for ${names} to choose.`,
    detail: "The game starts once everyone has a character.",
  };
}

function shotsLeft(state: BoardViewState, viewer: PlayerState): string {
  const { shots } = state.turnCycle;
  if (hasUnlimitedShots(viewer)) return "You can cast any number of Stupefy cards.";
  if (shots === 0) return "You have no Stupefy left to cast this turn.";
  return `You can cast ${shots} Stupefy ${shots === 1 ? "card" : "cards"} this turn.`;
}

function openTurnStatus(state: BoardViewState, viewer: PlayerState): PlayerStatus {
  const { draw } = state.turnCycle;
  const excess = viewer.hand.length - handLimitForPlayer(viewer);
  const details = [shotsLeft(state, viewer)];
  if (draw === 0 && excess > 0) {
    details.push(`Play or discard ${plural(excess, "card")} before you end your turn.`);
  }
  return {
    title:
      draw > 0
        ? `Your turn. Draw ${plural(draw, "card")}.`
        : "Your turn. Play a card, or end your turn.",
    detail: details.join(" "),
  };
}

function selectionTitle({ action, cards }: BoardViewState["turnCycle"]): string {
  if (action === "molly_protego") return "Choose who gets your Protego.";
  if (action === "tonks_copy") return "Choose whose power to copy.";
  if (action === "peter_pettigrew") return "Choose a card to take.";
  if (action === "felix") return "Stupefy and Felix Felicis selected.";
  if (cards.length > 1) return `${cards.length} cards selected.`;
  return `${cardDisplayName(cards[0]?.name || action)} selected.`;
}

function selectionStatus(state: BoardViewState, viewer: PlayerState): PlayerStatus {
  const { cards } = state.turnCycle;
  const targets = getAvailableTargets(state);
  const choices = TARGET_PHRASES.filter(([target]) => targets.includes(target)).map(
    ([, phrase]) => phrase,
  );
  const isSpentStupefy = state.turnCycle.action === "stupefy" && state.turnCycle.shots === 0;

  return {
    title: selectionTitle(state.turnCycle),
    detail: [
      isSpentStupefy ? shotsLeft(state, viewer) : "",
      choices.length > 0 ? `Choose ${joinList(choices, "or")}.` : "",
      cards.length === 1 ? "Select the card again to put it back." : "",
      cards.length === 0 ? "To do something else, choose Cancel." : "",
    ]
      .filter(Boolean)
      .join(" "),
  };
}

function ownTurnStatus(state: BoardViewState, viewer: PlayerState): PlayerStatus {
  switch (state.turnCycle.phase) {
    case "initial":
      return openTurnStatus(state, viewer);
    case "stuck-in-azkaban":
      return {
        title: "You are stuck in Azkaban this turn.",
        detail: "You can discard cards, then end your turn.",
      };
    case "fred-george-discard":
      return {
        title: "Fred & George: discard a card.",
        detail: "Select a card, then choose the discard pile.",
      };
    case "ressurection_stone":
    case "resurrection_stone":
      return {
        title: "Resurrection Stone selected.",
        detail:
          "Choose the table to take a card from the discard pile, a dead player to borrow their power, or the discard pile to discard the stone.",
      };
    case "ressurection_stone-discards":
      return { title: "Choose a card on the table.", detail: "It replaces one of your draws." };
    case "selected":
    case "selected-stuck-in-azkaban":
    case "selected-tableau":
    case "start-turn":
      return selectionStatus(state, viewer);
    default:
      return { title: "Your turn.", detail: "Waiting for the other players to respond." };
  }
}

function anytimeDetail(state: BoardViewState, viewer: PlayerState): string {
  if (!canUseAnytimePower(state, viewer)) return "";
  if (state.turnCycle[`id${viewer.id}`]?.action === "molly_protego") {
    return "Choose who gets your Protego.";
  }
  const character = getPrimaryCharacter(viewer);
  const isHurt = Boolean(character && character.health < character.maxHealth);
  if (hasPower(viewer, "neville_longbottom") && isHurt) {
    return "You can select two cards to discard and regain a life point.";
  }
  const hasProtego = viewer.hand.some((card) => card.name === "protego");
  return hasPower(viewer, "molly_weasley") && hasProtego
    ? "You can select a Protego to give away."
    : "";
}

/** The one line that tells a player what is going on and what they can do. */
function getPlayerStatus(state: BoardViewState): PlayerStatus {
  const viewer = state.players.find((player) => player.id === state.playerId);
  if (!viewer) return { title: "", detail: "" };
  if (state.outcome) return { title: "The game is over.", detail: "" };

  const choosing = choosingStatus(state, viewer);
  if (choosing) return choosing;

  const isDead = state.deadPlayers.includes(viewer.id);
  if (state.turn === viewer.id && !isDead) return ownTurnStatus(state, viewer);

  const next = incrementTurn(state.turn, state.turnOrder, state.deadPlayers);
  const nextUp = next === viewer.id ? "You are next." : `${nameOf(state.players, next)} is next.`;
  return {
    title: `${nameOf(state.players, state.turn)} is taking a turn.`,
    detail: isDead
      ? "You are out of the game, but you can stay and watch."
      : [nextUp, anytimeDetail(state, viewer)].filter(Boolean).join(" "),
  };
}

export { getPlayerStatus, joinList };
export type { PlayerStatus };
