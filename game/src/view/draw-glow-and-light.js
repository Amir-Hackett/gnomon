// Light on the table: a pool of light under the lane in action and glowing edges on the cards that
// can act or are acting. Drawn under and around the cards, never over their faces.
import { CARDS } from '../rules/card-catalogue.js';
import { KINS } from '../rules/kins-colour-and-shape.js';
import { canAttack } from '../rules/resolve-an-attack.js';
import { laneCentre } from './table-layout.js';
import { roundRect } from './heavy-type.js';

function pool(ctx, x, y, radius, colour, strength) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = strength;
  const light = ctx.createRadialGradient(x, y, 10, x, y, radius);
  light.addColorStop(0, colour);
  light.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = light;
  ctx.beginPath();
  ctx.ellipse(x, y, radius * 1.15, radius, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Uids of the player's creatures that can strike now, each with its kin colour. */
export function readyToAct(app) {
  const duel = app.duel;
  const ready = new Map();
  if (duel.turn !== 'player' || duel.winner !== null || app.rivalQueue) return ready;
  duel.sides.player.lanes.forEach((creature, lane) => {
    if (creature && canAttack(duel, 'player', lane)) ready.set(creature.uid, KINS[CARDS[creature.id].kin].colour);
  });
  return ready;
}

/** Pools of light: bright on the lane a strike is crossing, soft under each creature ready to strike. */
export function drawLanePools(ctx, app) {
  const strike = app.feel.strikes.focus();
  if (strike) {
    pool(ctx, strike.from.x, strike.from.y, 160, strike.colour, 0.75 * strike.fade);
    pool(ctx, strike.to.x, strike.to.y, 180, 'rgba(255, 240, 200, 1)', 0.55 * strike.fade);
  }
  const ready = readyToAct(app);
  app.duel.sides.player.lanes.forEach((creature, lane) => {
    if (!creature || !ready.has(creature.uid)) return;
    const at = laneCentre('player', lane);
    pool(ctx, at.x, at.y + 20, 120, 'rgba(255, 226, 150, 1)', 0.34 + 0.08 * Math.sin(app.time * 3 + lane));
  });
}

/** A glowing edge around a card at (x, y): `strength` 0..1, in `colour`. */
export function drawCardGlow(ctx, x, y, w, h, rot, colour, strength) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.shadowColor = colour;
  ctx.shadowBlur = 36 * strength;
  ctx.strokeStyle = colour;
  ctx.lineWidth = 7;
  ctx.globalAlpha = 0.95;
  roundRect(ctx, -w / 2 - 4, -h / 2 - 4, w + 8, h + 8, 12);
  ctx.stroke();
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#fff6d8';
  ctx.lineWidth = 1.5;
  ctx.globalAlpha = 0.8 * strength;
  ctx.stroke();
  ctx.restore();
}
