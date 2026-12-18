// The totals a journey keeps across its duels, shown as big tiles on the final screen.

export function emptyTotals() {
  return { duelsWon: 0, rounds: 0, damageDealt: 0, damageTaken: 0, woken: 0, destroyed: 0, veilsSprung: 0, skyTurns: 0, tricks: 0 };
}

export function addDuelToTotals(totals, duel) {
  if (duel.winner === 'player') totals.duelsWon += 1;
  totals.rounds += duel.round;
  totals.damageDealt += duel.stats.damageDealt;
  totals.damageTaken += duel.stats.damageTaken;
  totals.woken += duel.stats.woken;
  totals.destroyed += duel.stats.destroyed;
  totals.veilsSprung += duel.stats.veilsSprung;
  totals.skyTurns += duel.stats.skyTurns;
  totals.tricks += duel.stats.tricks;
  return totals;
}
