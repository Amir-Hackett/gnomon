// Veils: cards set face-down in the slot behind a lane. The rival sees that something is set and
// its kin colour, never what it is. Each springs once, when its condition is met: an attack into
// its lane, the sky reaching dusk or dawn, or the rival waking a creature in its lane.
import { CARDS } from './card-catalogue.js';
import { emit, makeCard, makeCreature, otherSide } from './duel-state.js';

function spring(duel, who, lane) {
  const side = duel.sides[who];
  const veil = side.veils[lane];
  side.veils[lane] = null;
  side.discard.push(veil);
  duel.stats.veilsSprung += who === 'player' ? 1 : 0;
  emit(duel, 'veil-spring', { who, lane, uid: veil.uid, id: veil.id });
  return veil;
}

/**
 * An attack is coming into `lane` of `defender`. Springs a veil set there, if one waits for attacks,
 * and returns what it does to the attack: a strength change, or the attacker destroyed outright.
 */
export function springOnAttack(duel, defender, lane, attackTotal) {
  const veil = duel.sides[defender].veils[lane];
  if (!veil || CARDS[veil.id].trigger !== 'attacked') return { change: 0, destroyAttacker: false, label: null };
  spring(duel, defender, lane);
  const effect = CARDS[veil.id].effect;
  if (effect === 'mirror') return { change: -4, destroyAttacker: false, label: 'MIRROR' };
  if (effect === 'snare') return { change: 0, destroyAttacker: attackTotal <= 5, label: 'SNARE' };
  return { change: 0, destroyAttacker: false, label: null };
}

/** The sky has just reached `stepName` (DAWN or DUSK): spring every veil, on both sides, waiting for it. */
export function springOnSky(duel, stepName) {
  const trigger = stepName === 'DUSK' ? 'dusk' : stepName === 'DAWN' ? 'dawn' : null;
  if (!trigger) return;
  for (const who of ['player', 'rival']) {
    const side = duel.sides[who];
    for (let lane = 0; lane < side.veils.length; lane += 1) {
      const veil = side.veils[lane];
      if (!veil || CARDS[veil.id].trigger !== trigger) continue;
      spring(duel, who, lane);
      if (CARDS[veil.id].effect === 'ward') {
        const before = side.vigil;
        side.vigil = Math.min(side.startVigil + 4, side.vigil + 4);
        emit(duel, 'vigil', { who, change: side.vigil - before });
      } else if (CARDS[veil.id].effect === 'ambush') {
        if (!side.lanes[lane]) {
          const owl = makeCreature(makeCard(duel, 'ambush-owl'));
          owl.drowsy = false;
          side.lanes[lane] = owl;
          emit(duel, 'wake', { who, lane, uid: owl.uid, id: owl.id, token: true });
        } else {
          side.lanes[lane].moonMod += 2;
          emit(duel, 'boost', { who, lane, uid: side.lanes[lane].uid, label: '+2 MOON' });
        }
      }
    }
  }
}

/** `who` has just woken a creature into `lane`: the other side's veil there may answer it. */
export function springOnWake(duel, who, lane) {
  const foe = otherSide(who);
  const veil = duel.sides[foe].veils[lane];
  if (!veil || CARDS[veil.id].trigger !== 'wake') return;
  spring(duel, foe, lane);
  const creature = duel.sides[who].lanes[lane];
  if (creature && CARDS[veil.id].effect === 'toll') {
    creature.curse += 2;
    emit(duel, 'boost', { who, lane, uid: creature.uid, label: '-2 CURSE' });
  }
}
