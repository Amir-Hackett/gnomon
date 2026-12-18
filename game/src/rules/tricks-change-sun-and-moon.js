// Tricks: cards cast face-up from the hand that change a creature's SUN or MOON, swap them, curse a
// rival creature, or turn the sky early.
import { CARDS } from './card-catalogue.js';
import { emit, otherSide } from './duel-state.js';
import { canAfford, spendHours } from './hours-to-summon.js';
import { advanceSky } from './advance-the-sky.js';

/** Every target the trick in hand slot `handIndex` may take, as { who, lane }; [{ who: null }] for no target. */
export function trickTargets(duel, who, handIndex) {
  const side = duel.sides[who];
  const card = side.hand[handIndex];
  if (!card || CARDS[card.id].type !== 'trick' || !canAfford(side, CARDS[card.id].cost)) return [];
  const effect = CARDS[card.id].effect;
  if (effect === 'hasten') return [{ who: null, lane: -1 }];
  const sides = effect === 'swap' ? ['player', 'rival'] : effect === 'curse2' ? [otherSide(who)] : [who];
  const targets = [];
  for (const owner of sides) {
    duel.sides[owner].lanes.forEach((creature, lane) => {
      if (creature) targets.push({ who: owner, lane });
    });
  }
  return targets;
}

export function castTrick(duel, who, handIndex, target) {
  const options = trickTargets(duel, who, handIndex);
  const chosen = options.find((option) => option.who === target.who && option.lane === target.lane);
  if (!chosen) return false;
  const side = duel.sides[who];
  const [card] = side.hand.splice(handIndex, 1);
  const def = CARDS[card.id];
  spendHours(side, def.cost);
  side.discard.push(card);
  if (who === 'player') duel.stats.tricks += 1;
  emit(duel, 'trick', { who, uid: card.uid, id: card.id, target: chosen });
  if (def.effect === 'hasten') {
    advanceSky(duel, 'hasten');
    return true;
  }
  const creature = duel.sides[chosen.who].lanes[chosen.lane];
  let label = '';
  if (def.effect === 'sun+3') { creature.sunMod += 3; label = '+3 SUN'; }
  else if (def.effect === 'moon+3') { creature.moonMod += 3; label = '+3 MOON'; }
  else if (def.effect === 'swap') { creature.swapped = !creature.swapped; label = 'SUN ⇄ MOON'; }
  else if (def.effect === 'curse2') { creature.curse += 2; label = '-2 CURSE'; }
  emit(duel, 'boost', { who: chosen.who, lane: chosen.lane, uid: creature.uid, label });
  return true;
}
