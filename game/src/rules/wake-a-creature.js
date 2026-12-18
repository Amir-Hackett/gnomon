// Waking a creature: paying its hours and setting it into a lane. A FADE creature (the greatest
// ones) wakes over one of your own creatures, which fades away. Woken at dawn or dusk, a TWILIGHT
// creature keeps +2 for good. A new creature is drowsy: it attacks from your next turn.
import { CARDS, hasKey } from './card-catalogue.js';
import { emit, makeCreature } from './duel-state.js';
import { canAfford, spendHours } from './hours-to-summon.js';
import { isTheTurn } from './sky-dial-turns-every-round.js';
import { springOnWake } from './veils-spring-when-triggered.js';

/** The lanes the card in hand slot `handIndex` could wake into, or [] when it cannot be woken now. */
export function wakeLanes(duel, who, handIndex) {
  const side = duel.sides[who];
  const card = side.hand[handIndex];
  if (!card) return [];
  const def = CARDS[card.id];
  if (def.type !== 'creature' || !canAfford(side, def.cost)) return [];
  const lanes = [];
  for (let lane = 0; lane < side.lanes.length; lane += 1) {
    const occupied = side.lanes[lane] !== null;
    if (hasKey(card.id, 'FADE') ? occupied : !occupied) lanes.push(lane);
  }
  return lanes;
}

export function wakeCreature(duel, who, handIndex, lane) {
  if (!wakeLanes(duel, who, handIndex).includes(lane)) return false;
  const side = duel.sides[who];
  const [card] = side.hand.splice(handIndex, 1);
  const def = CARDS[card.id];
  spendHours(side, def.cost);
  if (hasKey(card.id, 'FADE')) {
    const faded = side.lanes[lane];
    side.lanes[lane] = null;
    side.discard.push({ uid: faded.uid, id: faded.id });
    emit(duel, 'fade', { who, lane, uid: faded.uid, id: faded.id });
  }
  const creature = makeCreature(card);
  if (hasKey(card.id, 'TWILIGHT') && isTheTurn(duel.skyIndex)) creature.twilight = true;
  side.lanes[lane] = creature;
  if (who === 'player') duel.stats.woken += 1;
  emit(duel, 'wake', { who, lane, uid: card.uid, id: card.id, twilight: creature.twilight });
  springOnWake(duel, who, lane);
  return true;
}
