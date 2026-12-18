// Drawing: the top card of the deck into the hand. An empty deck costs vigil instead ("the dark
// gnaws"); a full hand burns the card drawn.
import { DUEL_RULES } from './starting-deck.js';
import { emit } from './duel-state.js';

export function drawCard(duel, who) {
  const side = duel.sides[who];
  if (side.deck.length === 0) {
    side.vigil -= DUEL_RULES.emptyDeckDamage;
    emit(duel, 'vigil', { who, change: -DUEL_RULES.emptyDeckDamage, reason: 'empty deck' });
    return null;
  }
  const card = side.deck.pop();
  if (side.hand.length >= DUEL_RULES.handLimit) {
    side.discard.push(card);
    emit(duel, 'burn', { who, uid: card.uid, id: card.id });
    return null;
  }
  side.hand.push(card);
  emit(duel, 'draw', { who, uid: card.uid, id: card.id });
  return card;
}
