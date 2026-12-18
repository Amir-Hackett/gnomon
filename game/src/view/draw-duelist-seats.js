// Each duelist's seat in its corner of the table: a plaque with the portrait, name and title, a
// Vigil bar with its number, and the hours to spend. The side whose turn it is glows.
import { drawDuelistPortrait } from '../art/draw-duelist-portraits.js';
import { drawHours, drawVigilBar } from './draw-vigil-and-hours.js';
import { PALETTE } from './palette-brass-parchment-indigo.js';
import { drawText, wrapLines } from './heavy-type.js';

/** `who` is 'keeper' or a rival id; `side` holds vigil, startVigil, hours and maxHours to show. */
export function drawDuelistSeat(ctx, box, who, name, title, side, flash, active) {
  const { x, y, w, h } = box;
  ctx.save();
  ctx.shadowColor = active ? 'rgba(255, 214, 110, 0.85)' : 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = active ? 22 : 14;
  ctx.shadowOffsetY = active ? 0 : 5;
  const leather = ctx.createLinearGradient(0, y, 0, y + h);
  leather.addColorStop(0, '#3a2412');
  leather.addColorStop(1, '#1c1008');
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fillStyle = leather;
  ctx.fill();
  ctx.restore();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.lineWidth = 3;
  ctx.strokeStyle = active ? '#ffe27a' : PALETTE.brass;
  ctx.stroke();

  drawDuelistPortrait(ctx, who, x + 8, y + 8, 96, h - 16);
  const tx = x + 114;
  const tw = w - 122;
  const lines = wrapLines(ctx, name.toUpperCase(), tw, 17, 900).slice(0, 2);
  lines.forEach((line, index) => drawText(ctx, line, tx, y + 24 + index * 19, { size: 17, weight: 900, colour: '#ffffff', maxWidth: tw }));
  drawText(ctx, title, tx, y + 26 + lines.length * 19, { size: 13, weight: 900, colour: PALETTE.brassLight, maxWidth: tw });
  drawVigilBar(ctx, tx, y + h - 50, tw, side.vigil, side.startVigil, flash);
  drawHours(ctx, tx, y + h - 16, side.hours, side.maxHours);
}
