// Each side's vigil (life) as a huge numeral on a brass medallion, and its hours as a row of lamp
// gems: lit for hours left this turn, dark for hours spent.
import { PALETTE } from './palette-brass-parchment-indigo.js';
import { drawText } from './heavy-type.js';

export function drawVigil(ctx, x, y, value, startValue, flash, label) {
  const r = 62;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 16;
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(x, y, r + 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  const low = value <= Math.max(5, startValue * 0.3);
  ctx.fillStyle = flash > 0 ? `rgba(255, 75, 62, ${0.5 + flash * 0.5})` : low ? '#5a0f0a' : '#1d1438';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  // a ring that empties as vigil falls
  const share = Math.max(0, Math.min(1, value / startValue));
  ctx.strokeStyle = low ? PALETTE.danger : PALETTE.brassLight;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(x, y, r - 8, -Math.PI / 2, -Math.PI / 2 + share * Math.PI * 2);
  ctx.stroke();
  drawText(ctx, String(Math.max(0, value)), x, y + 4, { size: 62, weight: 900, align: 'center', baseline: 'middle', colour: '#ffffff', outline: '#000', outlineWidth: 6 });
  drawText(ctx, label, x, y + r + 26, { size: 18, weight: 900, align: 'center', colour: '#ffffff', outline: '#1b130b', outlineWidth: 5 });
}

export function drawHours(ctx, x, y, hours, maxHours) {
  drawText(ctx, 'HOURS', x, y - 14, { size: 15, weight: 900, colour: '#ffffff', outline: '#1b130b', outlineWidth: 4 });
  for (let gem = 0; gem < Math.max(maxHours, 1); gem += 1) {
    const gx = x + 8 + (gem % 4) * 19;
    const gy = y + 6 + Math.floor(gem / 4) * 20;
    ctx.beginPath();
    ctx.moveTo(gx, gy - 8);
    ctx.lineTo(gx + 7, gy);
    ctx.lineTo(gx, gy + 8);
    ctx.lineTo(gx - 7, gy);
    ctx.closePath();
    ctx.fillStyle = gem < hours ? PALETTE.sun : '#3b3150';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#1b130b';
    ctx.stroke();
  }
  drawText(ctx, `${hours}/${maxHours}`, x + 86, y + 12, { size: 20, weight: 900, colour: '#ffffff', outline: '#1b130b', outlineWidth: 4 });
}
