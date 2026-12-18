// From the duel's state to a place for every card on the table: the player's hand fanned along the
// bottom, the rival's backs along the top, creatures in their lanes, veils face-down in their slots.
// The sprites ease toward these places, so the rules never move a card by hand.
import { CARDS } from '../rules/card-catalogue.js';
import { faceValues, hasBond } from '../rules/cards-that-combine.js';
import { canAttack } from '../rules/resolve-an-attack.js';
import { isNight } from '../rules/sky-dial-turns-every-round.js';
import { CARD, SMALL, VEIL, handSlot, laneCentre, rivalHandSlot, veilCentre } from '../view/table-layout.js';

export function cardTargets(app) {
  const duel = app.duel;
  const targets = new Map();
  const night = isNight(duel.skyIndex);
  const { player, rival } = duel.sides;

  player.hand.forEach((card, index) => {
    const hovered = app.ui.hoverUid === card.uid;
    const lifted = hovered || app.ui.selected === index;
    const slot = handSlot(index, player.hand.length, lifted);
    const affordable = CARDS[card.id].cost <= player.hours;
    targets.set(card.uid, {
      zone: 'hand', id: card.id, x: slot.x, y: slot.y, rot: lifted ? 0 : slot.rot, scale: lifted ? 1.12 : 1, face: 1,
      z: lifted ? 300 : 200 + index, w: CARD.w, h: CARD.h,
      look: { night, glow: app.ui.selected === index ? '#ffe27a' : null, dim: duel.turn === 'player' && !affordable },
    });
  });

  rival.hand.forEach((card, index) => {
    const slot = rivalHandSlot(index, rival.hand.length);
    targets.set(card.uid, { zone: 'rival-hand', id: card.id, x: slot.x, y: slot.y, rot: slot.rot, scale: SMALL.w / CARD.w, face: 0, z: 100 + index, w: CARD.w, h: CARD.h });
  });

  for (const who of ['player', 'rival']) {
    const side = duel.sides[who];
    side.lanes.forEach((creature, lane) => {
      if (!creature) return;
      const at = laneCentre(who, lane);
      const values = faceValues(creature);
      const ready = who === 'player' && duel.turn === 'player' && canAttack(duel, 'player', lane);
      targets.set(creature.uid, {
        zone: 'lane', who, lane, id: creature.id, x: at.x, y: at.y, rot: 0, scale: 1, face: 1, z: 40, w: CARD.w, h: CARD.h,
        look: { night, sun: values.sun, moon: values.moon, glow: ready ? '#ffd23f' : null, dim: who === 'player' && (creature.drowsy || creature.attacked), bond: hasBond(side.lanes, lane), drowsy: creature.drowsy },
      });
    });
    side.veils.forEach((veil, lane) => {
      if (!veil) return;
      const at = veilCentre(who, lane);
      targets.set(veil.uid, { zone: 'veil', who, lane, id: veil.id, kin: CARDS[veil.id].kin, x: at.x, y: at.y, rot: who === 'player' ? -0.05 : 0.05, scale: VEIL.w / CARD.w, face: 0, z: 30, w: CARD.w, h: CARD.h, own: who === 'player' });
    });
  }
  return targets;
}
