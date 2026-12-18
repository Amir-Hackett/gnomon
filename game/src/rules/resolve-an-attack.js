// An attack down one lane: a veil may spring, the stronger survives (ties take both), an empty lane
// lets the full strength hit vigil.
import { CARDS } from './card-catalogue.js';
import { strengthBreakdown } from './cards-that-combine.js';
import { emit, otherSide } from './duel-state.js';
import { springOnAttack } from './veils-spring-when-triggered.js';
import { checkVictory } from './vigil-and-victory.js';

export function canAttack(duel, who, lane) {
  const creature = duel.sides[who].lanes[lane];
  return Boolean(creature && !creature.drowsy && !creature.attacked && duel.winner === null);
}

function destroy(duel, who, lane) {
  const side = duel.sides[who];
  const creature = side.lanes[lane];
  side.lanes[lane] = null;
  if (!(CARDS[creature.id].keys ?? []).includes('TOKEN')) side.discard.push({ uid: creature.uid, id: creature.id });
  if (who === 'rival') duel.stats.destroyed += 1;
  else duel.stats.lost += 1;
  emit(duel, 'destroy', { who, lane, uid: creature.uid, id: creature.id });
}

export function attack(duel, who, lane) {
  if (!canAttack(duel, who, lane)) return false;
  const foeWho = otherSide(who);
  const side = duel.sides[who];
  const foe = duel.sides[foeWho];
  side.lanes[lane].attacked = true;
  const strength = strengthBreakdown(side, lane, 'attack', duel.skyIndex);
  let total = strength.total;
  emit(duel, 'attack', { who, lane, uid: side.lanes[lane].uid, id: side.lanes[lane].id, parts: strength.parts, target: foe.lanes[lane] ? 'creature' : 'vigil' });

  const veil = springOnAttack(duel, foeWho, lane, total);
  if (veil.destroyAttacker) {
    destroy(duel, who, lane);
    return true;
  }
  total = Math.max(0, total + veil.change);

  if (foe.lanes[lane]) {
    const guard = strengthBreakdown(foe, lane, 'defend', duel.skyIndex).total;
    emit(duel, 'clash', { who, lane, id: side.lanes[lane].id, total, guard });
    if (total >= guard) destroy(duel, foeWho, lane);
    if (total <= guard) destroy(duel, who, lane);
  } else if (total > 0) {
    foe.vigil -= total;
    if (who === 'player') duel.stats.damageDealt += total;
    else duel.stats.damageTaken += total;
    emit(duel, 'vigil', { who: foeWho, change: -total });
  }
  checkVictory(duel);
  return true;
}
