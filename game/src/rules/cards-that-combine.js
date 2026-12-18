// How strong a creature is right now, and every reason why. The sky picks SUN or MOON; BOND,
// tricks, TWILIGHT, GUARD and CURSE add or take away. The breakdown is what the attack forecast
// and the rival's intent print: "7 MOON +2 BOND -1 CURSE = 8".
import { CARDS, hasKey } from './card-catalogue.js';
import { isNight } from './sky-dial-turns-every-round.js';
import { DUEL_RULES } from './starting-deck.js';

/** The creature's SUN and MOON as its card face shows them: printed value, tricks, curse and twilight. */
export function faceValues(creature) {
  const def = CARDS[creature.id];
  const sunBase = creature.swapped ? def.moon : def.sun;
  const moonBase = creature.swapped ? def.sun : def.moon;
  const lasting = (creature.twilight ? DUEL_RULES.twilightBonus : 0) - creature.curse;
  return { sun: Math.max(0, sunBase + creature.sunMod + lasting), moon: Math.max(0, moonBase + creature.moonMod + lasting) };
}

/** True when a creature of the same kin stands in a neighbouring lane. */
export function hasBond(lanes, lane) {
  const kin = CARDS[lanes[lane].id].kin;
  for (const near of [lane - 1, lane + 1]) {
    if (near >= 0 && near < lanes.length && lanes[near] && CARDS[lanes[near].id].kin === kin) return true;
  }
  return false;
}

/**
 * The strength of the creature in `lane` of `side` as a list of labelled parts and their total.
 * `role` is 'attack', 'defend' or 'idle'; `skyIndex` lets a forecast look at a sky still to come.
 */
export function strengthBreakdown(side, lane, role, skyIndex) {
  const creature = side.lanes[lane];
  const def = CARDS[creature.id];
  const night = isNight(skyIndex);
  const parts = [];
  if (hasKey(creature.id, 'SKYLESS')) {
    const sun = creature.swapped ? def.moon : def.sun;
    const moon = creature.swapped ? def.sun : def.moon;
    parts.push({ label: 'SKYLESS', value: Math.max(sun, moon), kind: 'base' });
  } else {
    const useSun = night ? creature.swapped : !creature.swapped;
    parts.push({ label: night ? 'MOON' : 'SUN', value: useSun ? def.sun : def.moon, kind: 'base' });
  }
  const trickBoost = night ? creature.moonMod : creature.sunMod;
  if (trickBoost) parts.push({ label: night ? 'WASH' : 'GLASS', value: trickBoost, kind: 'trick' });
  if (creature.twilight) parts.push({ label: 'TWILIGHT', value: DUEL_RULES.twilightBonus, kind: 'twilight' });
  if (hasBond(side.lanes, lane)) parts.push({ label: 'BOND', value: DUEL_RULES.bondBonus, kind: 'bond' });
  if (role === 'defend' && hasKey(creature.id, 'GUARD')) parts.push({ label: 'GUARD', value: DUEL_RULES.guardBonus, kind: 'guard' });
  if (creature.curse) parts.push({ label: 'CURSE', value: -creature.curse, kind: 'curse' });
  const total = Math.max(0, parts.reduce((sum, part) => sum + part.value, 0));
  return { parts, total };
}

/** "7 MOON +2 BOND -1 CURSE" — the parts as one line, the total left to the caller. */
export function describeParts(parts) {
  return parts
    .map((part, index) => (index === 0 ? `${part.value} ${part.label}` : `${part.value >= 0 ? '+' : ''}${part.value} ${part.label}`))
    .join(' ');
}
