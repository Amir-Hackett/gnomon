// One attack forecast before it happens: "7 MOON +2 BOND -1 CURSE = 8 vs 6 GUARD: DESTROYS".
// A veil in the defending lane shows as "VEIL?".
import { describeParts, strengthBreakdown } from './cards-that-combine.js';
import { otherSide } from './duel-state.js';

export const OUTCOME_DESTROYS = 'DESTROYS';
export const OUTCOME_FALLS = 'FALLS';
export const OUTCOME_BOTH = 'BOTH FALL';
export const OUTCOME_VIGIL = 'HITS VIGIL';

export function forecastAttack(duel, who, lane, skyIndex = duel.skyIndex) {
  const side = duel.sides[who];
  const foe = duel.sides[otherSide(who)];
  if (!side.lanes[lane]) return null;
  const attack = strengthBreakdown(side, lane, 'attack', skyIndex);
  const defenderHere = foe.lanes[lane];
  const defend = defenderHere ? strengthBreakdown(foe, lane, 'defend', skyIndex) : null;
  const veiled = foe.veils[lane] !== null;
  let outcome = OUTCOME_VIGIL;
  if (defend) {
    if (attack.total > defend.total) outcome = OUTCOME_DESTROYS;
    else if (attack.total < defend.total) outcome = OUTCOME_FALLS;
    else outcome = OUTCOME_BOTH;
  }
  const left = `${describeParts(attack.parts)} = ${attack.total}`;
  const right = defend ? `vs ${describeParts(defend.parts)} = ${defend.total}` : `vs no guard`;
  const tail = outcome === OUTCOME_VIGIL ? `-${attack.total} VIGIL` : outcome;
  return {
    who,
    lane,
    attack,
    defend,
    veiled,
    outcome,
    damage: outcome === OUTCOME_VIGIL ? attack.total : 0,
    text: `${left} ${right}: ${tail}${veiled ? ' (VEIL?)' : ''}`,
    short: defend ? `${attack.total} vs ${defend.total}` : `${attack.total}`,
  };
}
