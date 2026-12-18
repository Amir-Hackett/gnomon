// The sky now and the next three, so a player can plan for the turn a card peaks.
import { forecastSky, isNight, skyName } from '../rules/sky-dial-turns-every-round.js';
import { PALETTE } from './palette-brass-parchment-indigo.js';
import { drawText, roundRect } from './heavy-type.js';

/** One upcoming sky as a short row: its sun or moon, then its name. */
function skyRow(ctx, step, x, y, w, h) {
  const night = isNight(step);
  roundRect(ctx, x, y, w, h, 7);
  ctx.fillStyle = night ? '#1c2366' : '#ffe3a0';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.stroke();
  const cx = x + w / 2;
  const cy = y + 13;
  ctx.fillStyle = night ? PALETTE.moon : PALETTE.sun;
  ctx.beginPath();
  ctx.arc(cx, cy, 8, 0, Math.PI * 2);
  ctx.fill();
  if (night) {
    ctx.fillStyle = '#1c2366';
    ctx.beginPath();
    ctx.arc(cx + 4, cy - 3, 6.5, 0, Math.PI * 2);
    ctx.fill();
  }
  drawText(ctx, skyName(step), cx, y + h - 9, { size: 15, weight: 900, align: 'center', colour: night ? '#ffffff' : '#3a2606', maxWidth: w - 6 });
}

/** The next three skies in the side column, in a row under a heading (the dial itself shows now). */
export function drawForecastStrip(ctx, box, skyIndex) {
  roundRect(ctx, box.x, box.y, box.w, box.h, 12);
  ctx.fillStyle = 'rgba(22, 14, 6, 0.86)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = PALETTE.brass;
  ctx.stroke();
  drawText(ctx, 'THE NEXT THREE SKIES', box.x + 12, box.y + 26, { size: 18, weight: 900, colour: PALETTE.brassLight });
  const w = (box.w - 24 - 8) / 3;
  forecastSky(skyIndex, 3).forEach((step, index) => skyRow(ctx, step, box.x + 12 + index * (w + 4), box.y + 42, w, 44));
}
