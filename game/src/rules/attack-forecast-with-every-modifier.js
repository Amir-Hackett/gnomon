// One attack forecast before it happens: "7 MOON +2 BOND -1 CURSE = 8 vs 6 GUARD: DESTROYS".
// The player's own veils are known to the player, so forecastAsSeen counts them; rival veils stay hidden.
import { CARDS } from './card-catalogue.js';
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
  return finish({ who, lane, attack, defend, veiled, snared: false });
}

/** The verdict, the damage and the printed lines, from the two totals (as resolve-an-attack judges them). */
function finish(forecast) {
  const { attack, defend } = forecast;
  let outcome = OUTCOME_VIGIL;
  if (forecast.snared) outcome = OUTCOME_FALLS;
  else if (defend) {
    if (attack.total > defend.total) outcome = OUTCOME_DESTROYS;
    else if (attack.total < defend.total) outcome = OUTCOME_FALLS;
    else outcome = OUTCOME_BOTH;
  }
  const left = `${describeParts(attack.parts)} = ${attack.total}`;
  const right = defend ? `vs ${describeParts(defend.parts)} = ${defend.total}` : `vs no guard`;
  const tail = forecast.snared ? 'SNARED' : outcome === OUTCOME_VIGIL ? `-${attack.total} VIGIL` : outcome;
  return {
    ...forecast,
    outcome,
    damage: outcome === OUTCOME_VIGIL ? attack.total : 0,
    text: `${left} ${right}: ${tail}`,
    short: defend ? `${attack.total} vs ${defend.total}` : `${attack.total}`,
  };
}

/**
 * The forecast as the player can know it. A veil of the player's own in the defending lane is no
 * secret to them, so its effect is counted the way resolve-an-attack will apply it (Mirror Pool -4,
 * Briar Snare destroys an attacker of 5 or less); a rival's veil stays hidden and uncounted.
 */
export function forecastAsSeen(duel, who, lane) {
  const forecast = forecastAttack(duel, who, lane);
  const defender = otherSide(who);
  const veil = duel.sides[defender].veils[lane];
  if (!forecast || !veil || defender !== 'player') return forecast;
  const card = CARDS[veil.id];
  if (card.trigger !== 'attacked') return { ...forecast, veiled: false };
  if (card.effect === 'snare' && forecast.attack.total <= 5) return finish({ ...forecast, veiled: false, snared: true, veilName: card.name });
  if (card.effect !== 'mirror') return { ...forecast, veiled: false };
  const total = Math.max(0, forecast.attack.total - 4);
  const attack = { parts: [...forecast.attack.parts, { label: 'MIRROR', value: -4 }], total };
  return finish({ ...forecast, attack, veiled: false, veilName: card.name });
}
