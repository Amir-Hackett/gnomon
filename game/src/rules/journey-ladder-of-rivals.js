// A journey: the player's deck climbs the ladder of rivals, one duel each. A won duel leads to a
// choice of a new card; a lost one ends the run; beating the last rival wins it.
import { RIVALS, rivalAt } from './rival-ladder.js';
import { STARTING_DECK } from './starting-deck.js';
import { createDuel } from './duel-state.js';
import { startDuel } from './round-and-turn-flow.js';
import { addDuelToTotals, emptyTotals } from './run-results-totals.js';

export function createJourney(seed) {
  return { seed, deck: [...STARTING_DECK], rung: 0, status: 'duel', totals: emptyTotals(), picks: [], duel: null };
}

export function beginNextDuel(journey) {
  const rival = rivalAt(journey.rung);
  const duel = createDuel({ seed: (journey.seed * 31 + journey.rung * 977 + 13) >>> 0, rival, playerDeck: journey.deck });
  startDuel(duel);
  journey.duel = duel;
  journey.status = 'duel';
  return duel;
}

/** The duel has a winner: fold it into the run and say what comes next ('draft', 'won' or 'lost'). */
export function closeDuel(journey) {
  const duel = journey.duel;
  addDuelToTotals(journey.totals, duel);
  if (duel.winner !== 'player') journey.status = 'lost';
  else if (journey.rung >= RIVALS.length - 1) journey.status = 'won';
  else journey.status = 'draft';
  return journey.status;
}

export function takeDraftPick(journey, cardId) {
  if (cardId) {
    journey.deck.push(cardId);
    journey.picks.push(cardId);
  }
  journey.rung += 1;
  return beginNextDuel(journey);
}
