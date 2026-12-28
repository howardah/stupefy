import type { ComputedRef } from "vue";
import type { BoardViewState, CharacterCard, GameCard } from "~/utils/types";
import type { GameplayCommand } from "~/utils/gameplay/commands/types";
import { getAwaitedPlayers } from "~/utils/gameplay/absence";
import { rotatePlayersForViewer } from "~/utils/gameplay/board-ui";
import { getPopupState } from "~/utils/gameplay/events";
import { getPowerActions } from "~/utils/gameplay/power-actions";
import { getAvailableTargets } from "~/utils/gameplay/targeting";
import { joinList } from "~/utils/gameplay/core";
import { getPlayerStatus } from "~/utils/gameplay/status";
import { canPlayerEndTurn, incrementTurn } from "~/utils/gameplay/turn-cycle";

type SendCommand = (command: GameplayCommand) => Promise<void>;

/** Turns the shared board into what this player can do, and their clicks into commands. */
export function useBoardController(
  boardState: ComputedRef<BoardViewState | null>,
  send: SendCommand,
) {
  const orderedPlayers = computed(() =>
    boardState.value
      ? rotatePlayersForViewer(boardState.value.players, boardState.value.playerId)
      : [],
  );
  const actions = computed(() =>
    getPopupState(boardState.value?.events, boardState.value?.playerId ?? 0),
  );
  const availableTargets = computed(() =>
    boardState.value ? getAvailableTargets(boardState.value) : [],
  );
  const canEndTurn = computed(() =>
    Boolean(boardState.value && canPlayerEndTurn(boardState.value)),
  );
  const powerActions = computed(() => (boardState.value ? getPowerActions(boardState.value) : []));

  const awaitedIds = computed(() => (boardState.value ? getAwaitedPlayers(boardState.value) : []));
  const awaitedOthers = computed(() =>
    orderedPlayers.value.filter(
      (player) => awaitedIds.value.includes(player.id) && player.id !== boardState.value?.playerId,
    ),
  );
  const absentPlayers = computed(() =>
    awaitedOthers.value.filter((player) => boardState.value?.awayPlayers.includes(player.id)),
  );
  const waitingFor = computed(() =>
    joinList(
      awaitedOthers.value.map((player) => player.name),
      "and",
    ),
  );

  const nextTurn = computed(() => {
    if (!boardState.value || boardState.value.outcome) return null;
    const { deadPlayers, turn, turnOrder } = boardState.value;
    return incrementTurn(turn, turnOrder, deadPlayers);
  });
  /** Another player's prompt replaces the usual line, because the game waits for them. */
  const status = computed(() => {
    if (!boardState.value) return { title: "", detail: "" };
    if (!actions.value.message || !waitingFor.value) return getPlayerStatus(boardState.value);
    return { title: actions.value.message, detail: `Waiting for ${waitingFor.value}.` };
  });

  function handleHandClick(playerId: number, card: GameCard, cardIndex: number) {
    const isOwnHand = playerId === boardState.value?.playerId;
    return send({ type: "hand", playerId, ...(isOwnHand ? { cardId: card.id } : { cardIndex }) });
  }

  return {
    absentPlayers,
    actions,
    availableTargets,
    canEndTurn,
    chooseAction: (action: string, index: number) => send({ type: "popup", action, index }),
    chooseCharacter: ({ fileName }: CharacterCard) => send({ type: "choose-character", fileName }),
    endTurn: () => send({ type: "end-turn" }),
    handleApparate: (index: number) => send({ type: "apparate", index }),
    handleCharacterClick: (playerId: number) => send({ type: "character", playerId }),
    handleDeckClick: (pile: "draw" | "discard") => send({ type: "deck", pile }),
    handleHandClick,
    handleTableClick: (card: GameCard) => send({ type: "table", cardId: card.id ?? null }),
    handleTableauClick: (playerId: number, card: GameCard) =>
      send({ type: "tableau", cardId: card.id ?? null, playerId }),
    nextTurn,
    orderedPlayers,
    powerActions,
    status,
    skipAbsent: (playerId: number) => send({ type: "skip-absent", playerId }),
    usePowerAction: (power: string) => send({ type: "power", power }),
  };
}
