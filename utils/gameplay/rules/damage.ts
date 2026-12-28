import type { BoardViewState, PlayerState } from "../../types";
import { getPrimaryCharacter } from "../core";
import { createResolutionEvent } from "../events";
import { hasHallowsProtection, hasHollyProtection, hasPower } from "../powers";
import { drawCardsForPlayer } from "./shared";

interface DamageContext {
  attacker?: PlayerState | null;
  source?: string;
}

/** The cards that keep a player from losing their last life point to this hit, if any. */
function lastLifeShield(state: BoardViewState, target: PlayerState, context: DamageContext) {
  if (hasHallowsProtection(state, target)) return "the Deathly Hallows";
  if (context.source === "stupefy" && hasHollyProtection(state, target, context.attacker)) {
    return "the Holly Wand";
  }
  return null;
}

function applyDamage(
  state: BoardViewState,
  target: PlayerState,
  amount: number,
  context: DamageContext = {},
) {
  const character = getPrimaryCharacter(target);

  if (!character || amount <= 0) {
    return false;
  }

  const shield = lastLifeShield(state, target, context);
  if (character.health <= amount && shield) {
    state.events.push(
      createResolutionEvent(
        `${shield} protected your last life point.`,
        [target.id],
        `${character.shortName || target.name} was protected by ${shield}.`,
      ),
    );
    return false;
  }

  character.health = Math.max(0, character.health - amount);

  if (hasPower(target, "arthur_weasley")) {
    const [drawnCard] = drawCardsForPlayer(state, target, 1);
    if (drawnCard) {
      state.events.push(
        createResolutionEvent(
          "Arthur's power let you draw a card after taking damage.",
          [target.id],
          `${character.shortName} drew a card through Arthur Weasley's power.`,
        ),
      );
    }
  }

  if (
    hasPower(target, "draco_malfoy") &&
    context.attacker &&
    context.attacker.id !== target.id &&
    context.attacker.hand.length > 0
  ) {
    const stolenCard = context.attacker.hand.shift();
    if (stolenCard) {
      target.hand.unshift(stolenCard);
      state.events.push(
        createResolutionEvent(
          "Draco stole a card from the attacker.",
          [target.id],
          `${character.shortName} stole a card from ${getPrimaryCharacter(context.attacker)?.shortName || context.attacker.name} through Draco Malfoy's power.`,
        ),
      );
    }
  }

  return true;
}

export { applyDamage };
