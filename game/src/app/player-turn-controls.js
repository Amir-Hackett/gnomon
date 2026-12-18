// The player's hands on the table. Pick a card from the hand, then a lane: a creature wakes there,
// a veil is set behind it, a trick lands on the creature you point at. Click a ready creature of
// yours to attack down its lane. Keys do the same: 1-8 pick a card, Q W E your lanes, A S D the
// rival's lanes, Space ends the turn, Esc lets go.
import { CARDS } from '../rules/card-catalogue.js';
import { wakeCreature, wakeLanes } from '../rules/wake-a-creature.js';
import { setVeil, veilSlots } from '../rules/veil-a-card-face-down.js';
import { castTrick, trickTargets } from '../rules/tricks-change-sun-and-moon.js';
import { attack, canAttack } from '../rules/resolve-an-attack.js';
import { CARD, DIAL, END_TURN, MUTE_AT, VEIL, laneCentre, veilCentre } from '../view/table-layout.js';
import { inside } from '../view/draw-buttons.js';
import { startRivalTurn } from './rival-turn-pacing.js';

function within(point, centre, w, h) {
  return Math.abs(point.x - centre.x) <= w / 2 && Math.abs(point.y - centre.y) <= h / 2;
}

/** What lies under the pointer, topmost first. */
export function pointerTargetAt(app, point) {
  if (Math.hypot(point.x - MUTE_AT.x, point.y - MUTE_AT.y) < 20) return { kind: 'mute' };
  if (inside(END_TURN, point)) return { kind: 'end' };
  const hand = app.duel.sides.player.hand;
  const order = hand.map((card, index) => index).sort((a, b) => (hand[b].uid === app.ui.hoverUid) - (hand[a].uid === app.ui.hoverUid) || b - a);
  for (const index of order) {
    const sprite = app.feel.sprites.get(hand[index].uid);
    if (sprite && within(point, sprite, CARD.w * sprite.scale, CARD.h * sprite.scale + 10)) return { kind: 'hand', index, uid: hand[index].uid };
  }
  for (const who of ['player', 'rival']) {
    for (let lane = 0; lane < 3; lane += 1) {
      if (within(point, veilCentre(who, lane), VEIL.w + 6, VEIL.h + 6)) return { kind: 'veil', who, lane };
      if (within(point, laneCentre(who, lane), CARD.w, CARD.h)) return { kind: 'lane', who, lane };
    }
  }
  if (Math.hypot(point.x - DIAL.x, point.y - DIAL.y) < DIAL.r + 14) return { kind: 'dial' };
  return null;
}

/** Where the selected hand card may go, as pointer targets it accepts. */
export function optionsForSelected(app) {
  const index = app.ui.selected;
  if (index === null || app.duel.turn !== 'player') return [];
  const card = app.duel.sides.player.hand[index];
  if (!card) return [];
  const type = CARDS[card.id].type;
  if (type === 'creature') return wakeLanes(app.duel, 'player', index).map((lane) => ({ kind: 'wake', who: 'player', lane }));
  if (type === 'veil') return veilSlots(app.duel, 'player', index).map((lane) => ({ kind: 'veil', who: 'player', lane }));
  return trickTargets(app.duel, 'player', index).map((target) => ({ kind: 'trick', who: target.who, lane: target.lane }));
}

function playerMayAct(app) {
  return app.screen === 'duel' && app.duel.turn === 'player' && app.duel.winner === null && !app.rivalQueue;
}

function useSelected(app, option) {
  const index = app.ui.selected;
  app.ui.selected = null;
  if (option.kind === 'wake') return wakeCreature(app.duel, 'player', index, option.lane);
  if (option.kind === 'veil') return setVeil(app.duel, 'player', index, option.lane);
  return castTrick(app.duel, 'player', index, { who: option.who, lane: option.lane });
}

/** A click (or tap) on the duel table at stage `point`. */
export function clickDuel(app, point) {
  const hit = pointerTargetAt(app, point);
  if (hit?.kind === 'mute') { app.sound.toggleMute(); return; }
  if (!playerMayAct(app)) return;
  if (hit?.kind === 'end') { endTurn(app); return; }
  if (app.ui.selected !== null) {
    const options = optionsForSelected(app);
    const chosen = options.find((option) => {
      if (option.who === null) return hit && (hit.kind === 'dial' || hit.kind === 'lane');
      return hit && (hit.kind === 'lane' || hit.kind === 'veil') && hit.who === option.who && hit.lane === option.lane;
    });
    if (chosen) { useSelected(app, chosen); return; }
    if (hit?.kind === 'hand' && hit.index !== app.ui.selected) { app.ui.selected = hit.index; return; }
    app.ui.selected = null;
    return;
  }
  if (hit?.kind === 'hand') { app.ui.selected = hit.index; return; }
  if (hit?.kind === 'lane' && hit.who === 'player' && canAttack(app.duel, 'player', hit.lane)) attack(app.duel, 'player', hit.lane);
}

export function endTurn(app) {
  if (!playerMayAct(app)) return;
  startRivalTurn(app);
}

/** Keyboard play: the same choices as the pointer, by key. */
export function keyDuel(app, code) {
  if (code === 'KeyM') { app.sound.toggleMute(); return; }
  if (!playerMayAct(app)) return;
  if (code === 'Space' || code === 'Enter') { endTurn(app); return; }
  if (code === 'Escape') { app.ui.selected = null; return; }
  const digit = /^Digit([1-8])$/.exec(code);
  if (digit) {
    const index = Number(digit[1]) - 1;
    app.ui.selected = index < app.duel.sides.player.hand.length ? index : null;
    return;
  }
  const own = { KeyQ: 0, KeyW: 1, KeyE: 2 }[code];
  const foe = { KeyA: 0, KeyS: 1, KeyD: 2 }[code];
  const lane = own ?? foe;
  if (lane === undefined) return;
  const who = own !== undefined ? 'player' : 'rival';
  const centre = laneCentre(who, lane);
  clickDuel(app, centre);
}

/** What the pointer is resting on, for hover lifts and the forecast panel. */
export function hoverDuel(app, point) {
  const hit = pointerTargetAt(app, point);
  app.ui.hoverUid = hit?.kind === 'hand' ? hit.uid : null;
  app.ui.hoverLane = hit && hit.kind === 'lane' ? { who: hit.who, lane: hit.lane } : null;
  app.ui.hoverDial = hit?.kind === 'dial';
}
