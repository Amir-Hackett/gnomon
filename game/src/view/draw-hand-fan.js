// The two hands. Yours is held in a fan across the bottom, bigger than the table's cards, the ones
// you can afford lifted a little and the chosen one lifted high. The rival's sits face down at the
// top with its count on a chip.
import { MERIDIAN, SMALL } from './table-layout.js';
import { drawText, roundRect } from './heavy-type.js';

/** Where card `index` of `count` sits in your fan: `lift` is 0 resting, 1 playable, 2 chosen or hovered. */
export function handSlot(index, count, lift = 0) {
  const spacing = Math.min(104, 520 / Math.max(1, count - 1));
  const offset = index - (count - 1) / 2;
  return {
    x: MERIDIAN.x + offset * spacing,
    y: 716 + offset * offset * 5 - [0, 20, 60][lift],
    rot: lift === 2 ? 0 : offset * 0.075,
  };
}

/** Where card `index` of the rival's `count` face-down cards sits along the top. */
export function rivalHandSlot(index, count) {
  const spacing = Math.min(34, 230 / Math.max(1, count));
  const offset = index - (count - 1) / 2;
  return { x: MERIDIAN.x + offset * spacing, y: 98 + offset * offset * 1.5, rot: offset * 0.05 };
}

/** The rival's hand count, on a chip beside its fan. */
export function drawRivalHandCount(ctx, count) {
  const last = rivalHandSlot(Math.max(0, count - 1), Math.max(1, count));
  const x = (count ? last.x : MERIDIAN.x) + SMALL.w / 2 + 14;
  roundRect(ctx, x, 86, 82, 28, 8);
  ctx.fillStyle = 'rgba(20, 12, 4, 0.88)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#c99a3e';
  ctx.stroke();
  drawText(ctx, `HAND ${count}`, x + 41, 101, { size: 16, weight: 900, align: 'center', baseline: 'middle', colour: '#ffffff' });
}
