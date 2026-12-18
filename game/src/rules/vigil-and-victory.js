// Vigil is life: zero loses; past the round limit the higher vigil wins.
import { DUEL_RULES } from './starting-deck.js';
import { emit } from './duel-state.js';

export function checkVictory(duel) {
  if (duel.winner !== null) return duel.winner;
  const { player, rival } = duel.sides;
  if (rival.vigil <= 0) duel.winner = 'player';
  else if (player.vigil <= 0) duel.winner = 'rival';
  else if (duel.round > DUEL_RULES.roundLimit) duel.winner = player.vigil >= rival.vigil ? 'player' : 'rival';
  if (duel.winner !== null) emit(duel, 'duel-over', { winner: duel.winner });
  return duel.winner;
}
