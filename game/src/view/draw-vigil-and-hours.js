// Each side's vigil (life) as a big numeral beside a bar, and its hours as a row of lamp gems: lit
// for hours left this turn, dark for hours spent.
import { PALETTE } from './palette-brass-parchment-indigo.js';
import { drawText } from './heavy-type.js';

/** Vigil as a big number beside a bar that empties as it falls (red when low, flashing when hit). */
export function drawVigilBar(ctx, x, y, w, value, startValue, flash) {
  const low = value <= Math.max(5, startValue * 0.3);
  drawText(ctx, String(Math.max(0, value)), x, y + 2, { size: 44, weight: 900, baseline: 'middle', colour: '#ffffff', outline: '#000', outlineWidth: 6 });
  const bx = x + 60;
  const bw = w - 60;
  drawText(ctx, 'VIGIL', bx, y - 12, { size: 14, weight: 900, colour: PALETTE.brassLight });
  ctx.beginPath();
  ctx.roundRect(bx, y - 4, bw, 18, 9);
  ctx.fillStyle = flash > 0 ? `rgba(255, 75, 62, ${0.4 + flash * 0.6})` : '#1d1438';
  ctx.fill();
  const share = Math.max(0, Math.min(1, value / startValue));
  if (share > 0) {
    const bar = ctx.createLinearGradient(0, y - 4, 0, y + 14);
    bar.addColorStop(0, low ? '#ff8a7e' : '#8af0a8');
    bar.addColorStop(1, low ? PALETTE.danger : '#2fae5e');
    ctx.beginPath();
    ctx.roundRect(bx, y - 4, Math.max(18, bw * share), 18, 9);
    ctx.fillStyle = bar;
    ctx.fill();
  }
  ctx.beginPath();
  ctx.roundRect(bx, y - 4, bw, 18, 9);
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#120a04';
  ctx.stroke();
}

export function drawHours(ctx, x, y, hours, maxHours) {
  drawText(ctx, `HOURS ${hours}/${maxHours}`, x, y + 5, { size: 14, weight: 900, colour: '#ffffff' });
  for (let gem = 0; gem < Math.max(maxHours, 1); gem += 1) {
    const gx = x + 90 + gem * 12;
    const gy = y + 1;
    ctx.beginPath();
    ctx.moveTo(gx, gy - 7);
    ctx.lineTo(gx + 5.5, gy);
    ctx.lineTo(gx, gy + 7);
    ctx.lineTo(gx - 5.5, gy);
    ctx.closePath();
    ctx.fillStyle = gem < hours ? PALETTE.sun : '#3b3150';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#1b130b';
    ctx.stroke();
  }
}
