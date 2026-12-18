// The order of play. A round is the player's turn then the rival's, under one sky; when the round
// ends the dial turns one step. At the start of each turn a side refills its hours, wakes its
// drowsy creatures and draws; at the start of the player's turn the rival shows its intent.
import { DUEL_RULES } from './starting-deck.js';
import { emit } from './duel-state.js';
import { drawCard } from './draw-a-card.js';
import { hoursForTurn } from './hours-to-summon.js';
import { advanceSky } from './advance-the-sky.js';
import { checkVictory } from './vigil-and-victory.js';
import { applyRivalAction, planRivalIntent } from './opponent-you-can-read-and-counter.js';
import { attack } from './resolve-an-attack.js';

export function startDuel(duel) {
  for (let deal = 0; deal < DUEL_RULES.startingHand; deal += 1) {
    drawCard(duel, 'player');
    drawCard(duel, 'rival');
  }
  duel.round = 1;
  duel.skyIndex = 0;
  emit(duel, 'round', { round: 1, skyIndex: 0 });
  beginTurn(duel, 'player');
}

export function beginTurn(duel, who) {
  if (duel.winner !== null) return;
  duel.turn = who;
  const side = duel.sides[who];
  side.turnsTaken += 1;
  side.maxHours = hoursForTurn(side.turnsTaken);
  side.hours = side.maxHours;
  for (const creature of side.lanes) if (creature) { creature.drowsy = false; creature.attacked = false; }
  if (!(who === 'player' && duel.round === 1)) drawCard(duel, who);
  emit(duel, 'turn', { who });
  if (checkVictory(duel) !== null) return;
  duel.intent = who === 'player' ? planRivalIntent(duel) : duel.intent;
}

/** The player ends their turn: the rival's turn begins. Returns the actions it declared, to play one by one. */
export function endPlayerTurn(duel) {
  if (duel.winner !== null || duel.turn !== 'player') return [];
  beginTurn(duel, 'rival');
  return duel.winner === null && duel.intent ? [...duel.intent.actions] : [];
}

/** One declared rival action, done with the real rules. */
export function performRivalAction(duel, action) {
  if (duel.winner !== null) return false;
  if (action.kind === 'attack') {
    const creature = duel.sides.rival.lanes[action.lane];
    if (!creature || creature.uid !== action.uid) return false;
    return attack(duel, 'rival', action.lane);
  }
  return applyRivalAction(duel, action);
}

/** The rival's turn is over: the round ends, the sky turns, and the player's next turn begins. */
export function finishRivalTurn(duel) {
  if (duel.winner !== null) return;
  duel.intent = null;
  duel.round += 1;
  advanceSky(duel, 'round');
  emit(duel, 'round', { round: duel.round, skyIndex: duel.skyIndex });
  if (checkVictory(duel) !== null) return;
  beginTurn(duel, 'player');
}

/** The whole rival turn at once, for replays and play-tests. */
export function playRivalTurnAtOnce(duel) {
  for (const action of endPlayerTurn(duel)) performRivalAction(duel, action);
  finishRivalTurn(duel);
}
