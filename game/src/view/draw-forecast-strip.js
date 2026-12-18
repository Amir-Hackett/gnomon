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
  const cx = x + 16;
  const cy = y + h / 2;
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
  drawText(ctx, skyName(step), x + 30, cy + 1, { size: 18, weight: 900, baseline: 'middle', colour: night ? '#ffffff' : '#3a2606', maxWidth: w - 36 });
}

/** The round, then the next three skies as a column beside the dial (the dial itself shows now). */
export function drawForecastStrip(ctx, box, skyIndex, round) {
  roundRect(ctx, box.x, box.y, box.w, box.h, 12);
  ctx.fillStyle = 'rgba(34, 24, 15, 0.82)';
  ctx.fill();
  const x = box.x + 10;
  drawText(ctx, `ROUND ${round}`, x, box.y + 24, { size: 18, weight: 900, colour: PALETTE.brassLight });
  drawText(ctx, 'THE NEXT', x, box.y + 48, { size: 18, weight: 900, colour: '#ffffff' });
  drawText(ctx, 'THREE SKIES', x, box.y + 68, { size: 18, weight: 900, colour: '#ffffff' });
  forecastSky(skyIndex, 3).forEach((step, index) => skyRow(ctx, step, x, box.y + 78 + index * 35, box.w - 20, 31));
}
