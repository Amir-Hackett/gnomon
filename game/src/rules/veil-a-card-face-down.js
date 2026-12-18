// Setting a veil: a veil card goes face-down into the empty slot behind one of your lanes.
import { CARDS } from './card-catalogue.js';
import { emit } from './duel-state.js';
import { canAfford, spendHours } from './hours-to-summon.js';

export function veilSlots(duel, who, handIndex) {
  const side = duel.sides[who];
  const card = side.hand[handIndex];
  if (!card || CARDS[card.id].type !== 'veil' || !canAfford(side, CARDS[card.id].cost)) return [];
  const slots = [];
  for (let lane = 0; lane < side.veils.length; lane += 1) if (side.veils[lane] === null) slots.push(lane);
  return slots;
}

export function setVeil(duel, who, handIndex, lane) {
  if (!veilSlots(duel, who, handIndex).includes(lane)) return false;
  const side = duel.sides[who];
  const [card] = side.hand.splice(handIndex, 1);
  spendHours(side, CARDS[card.id].cost);
  side.veils[lane] = card;
  emit(duel, 'veil-set', { who, lane, uid: card.uid, id: card.id });
  return true;
}
