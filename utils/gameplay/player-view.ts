import type {
  DeckState,
  GameCard,
  GameEvent,
  GameEventBystanderKey,
  GameState,
  PlayerState,
  TurnCycle,
  TurnCyclePlayerKey,
} from "../types";
import { getAwayPlayers } from "./absence";
import { promptFor } from "./events";
import { viewLog } from "./log";
import { hasPower } from "./powers";

interface ViewOptions {
  /** Debug mode only: skips redaction so every hand, role and the deck are open. */
  revealAll?: boolean;
}

/** Placeholders carry only a position: real card ids map straight to card names. */
function concealCards(cards: GameCard[]): GameCard[] {
  return cards.map((_, index) => ({ concealed: true, id: -(index + 1), name: "", power: {} }));
}

function canSeeRole(state: GameState, player: PlayerState, viewerId: number): boolean {
  const viewer = state.players.find((entry) => entry.id === viewerId);
  return (
    player.id === viewerId ||
    player.role === "minister" ||
    // "Using his magical eye, Moody can see who the Death Eaters are."
    (player.role === "death eater" && hasPower(viewer, "mad-eye_moody")) ||
    Boolean(state.outcome) ||
    Boolean(state.deadPlayers?.includes(player.id))
  );
}

function viewPlayer(state: GameState, player: PlayerState, viewerId: number): PlayerState {
  const isViewer = player.id === viewerId;

  return {
    character: !isViewer && Array.isArray(player.character) ? [] : player.character,
    hand: isViewer ? player.hand : concealCards(player.hand),
    id: player.id,
    name: player.name,
    power: player.power,
    role: canSeeRole(state, player, viewerId) ? player.role : undefined,
    tableau: player.tableau,
  };
}

/** Keeps only the message this viewer should read; event snapshots of players and decks are dropped. */
function viewEvent(event: GameEvent, viewerId: number): GameEvent {
  const view: GameEvent = { cardType: event.cardType, target: event.target };

  if (event.target.includes(viewerId)) {
    view.popup = promptFor(event, viewerId);
    return view;
  }

  const ownKey: GameEventBystanderKey = `bystanders-${viewerId}`;
  view.bystanders = event[ownKey] ?? event.bystanders;
  return view;
}

function viewTurnCycle(state: GameState, viewerId: number): TurnCycle {
  const { turnCycle } = state;
  const ownKey: TurnCyclePlayerKey = `id${viewerId}`;
  const isActive = state.turn === viewerId;
  // Picking a card names it in `action`, before the player has committed to playing it.
  const isChoosing = turnCycle.phase === "selected" || turnCycle.phase === "felix";
  const activeTableau = state.players.find((player) => player.id === state.turn)?.tableau ?? [];

  const view: TurnCycle = {
    action: !isActive && isChoosing ? "" : turnCycle.action,
    afterDeath: turnCycle.afterDeath,
    cards: isActive
      ? turnCycle.cards
      : turnCycle.cards.filter((card) => activeTableau.some((entry) => entry.id === card.id)),
    draw: turnCycle.draw,
    felix: isActive ? turnCycle.felix : [],
    hotseat: turnCycle.hotseat,
    phase: !isActive && isChoosing ? "selected" : turnCycle.phase,
    shots: turnCycle.shots,
    used: turnCycle.used,
  };

  if (turnCycle[ownKey]) {
    view[ownKey] = turnCycle[ownKey];
  }
  return view;
}

function viewDeck(deck: DeckState): DeckState {
  return { cards: concealCards(deck.cards), discards: deck.discards };
}

/**
 * The only shape of a game that may leave the server. Fields are listed one by one so that anything
 * added to the stored state later stays private until someone chooses to expose it.
 */
export function createPlayerView(
  state: GameState,
  viewerId: number,
  { revealAll = false }: ViewOptions = {},
): GameState {
  const shared = {
    awayPlayers: getAwayPlayers(state),
    deadPlayers: state.deadPlayers ?? [],
    inPlay: state.inPlay ?? [],
    last_updated: state.last_updated,
    log: viewLog(state.log ?? [], viewerId),
    outcome: state.outcome,
    status: state.status,
    table: state.table ?? [],
    turn: state.turn,
    turnOrder: state.turnOrder,
  };

  if (revealAll) {
    return {
      ...shared,
      deck: state.deck,
      events: state.events ?? [],
      players: state.players,
      turnCycle: state.turnCycle,
    };
  }

  return {
    ...shared,
    deck: viewDeck(state.deck),
    events: (state.events ?? []).map((event) => viewEvent(event, viewerId)),
    players: state.players.map((player) => viewPlayer(state, player, viewerId)),
    turnCycle: viewTurnCycle(state, viewerId),
  };
}
