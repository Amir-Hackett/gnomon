// Hours: the resource that pays for every card. A side's hours refill at the start of its turn and
// grow by one each turn it takes, up to a cap.
import { DUEL_RULES } from './starting-deck.js';

export function hoursForTurn(turnNumber) {
  return Math.min(DUEL_RULES.maxHours, turnNumber + 1);
}

export function canAfford(side, cost) {
  return cost <= side.hours;
}

export function spendHours(side, cost) {
  if (cost > side.hours) throw new Error('not enough hours');
  side.hours -= cost;
}
