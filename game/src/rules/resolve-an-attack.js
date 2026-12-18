// One creature attacks straight down its lane. A veil there may spring first. Against a defender
// the stronger survives (a tie takes both); into an empty lane the full strength hits the vigil.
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
  let total = strengthBreakdown(side, lane, 'attack', duel.skyIndex).total;
  emit(duel, 'attack', { who, lane, uid: side.lanes[lane].uid, target: foe.lanes[lane] ? 'creature' : 'vigil' });

  const veil = springOnAttack(duel, foeWho, lane, total);
  if (veil.destroyAttacker) {
    destroy(duel, who, lane);
    return true;
  }
  total = Math.max(0, total + veil.change);

  if (foe.lanes[lane]) {
    const guard = strengthBreakdown(foe, lane, 'defend', duel.skyIndex).total;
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
