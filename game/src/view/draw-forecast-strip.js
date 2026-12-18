// The forecast strip: the sky now and the next three steps, each a tile with a sun or a moon, so a
// player can plan for the turn a card peaks.
import { forecastSky, isNight, skyName } from '../rules/sky-dial-turns-every-round.js';
import { PALETTE } from './palette-brass-parchment-indigo.js';
import { drawText, roundRect } from './heavy-type.js';

function skyTile(ctx, step, x, y, w, h, now) {
  const night = isNight(step);
  roundRect(ctx, x, y, w, h, 8);
  ctx.fillStyle = night ? '#1c2366' : '#ffe3a0';
  ctx.fill();
  ctx.lineWidth = now ? 4 : 2;
  ctx.strokeStyle = now ? '#ffffff' : PALETTE.brassDark;
  ctx.stroke();
  const cx = x + w / 2;
  const cy = y + h * 0.4;
  const r = Math.min(w, h) * 0.2;
  if (night) {
    ctx.fillStyle = PALETTE.moon;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1c2366';
    ctx.beginPath();
    ctx.arc(cx + r * 0.45, cy - r * 0.25, r * 0.8, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = PALETTE.sun;
    ctx.beginPath();
    for (let ray = 0; ray < 8; ray += 1) {
      const angle = (ray / 8) * Math.PI * 2;
      ctx.moveTo(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r);
      ctx.lineTo(cx + Math.cos(angle) * r * 1.6, cy + Math.sin(angle) * r * 1.6);
    }
    ctx.strokeStyle = PALETTE.sun;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  drawText(ctx, skyName(step), cx, y + h - 9, { size: 13, weight: 900, align: 'center', colour: night ? '#ffffff' : '#3a2606' });
}

export function drawForecastStrip(ctx, box, skyIndex) {
  roundRect(ctx, box.x, box.y, box.w, box.h, 12);
  ctx.fillStyle = 'rgba(34, 24, 15, 0.82)';
  ctx.fill();
  const tileW = (box.w - 24 - 18) / 4;
  drawText(ctx, 'NOW', box.x + 12 + tileW / 2, box.y + 24, { size: 16, weight: 900, colour: PALETTE.brassLight, align: 'center' });
  drawText(ctx, 'THE NEXT THREE SKIES ▸', box.x + 18 + tileW, box.y + 24, { size: 16, weight: 900, colour: '#ffffff' });
  const tileH = box.h - 44;
  const steps = [skyIndex, ...forecastSky(skyIndex, 3)];
  steps.forEach((step, index) => skyTile(ctx, step, box.x + 12 + index * (tileW + 6), box.y + 34, tileW, tileH, index === 0));
}
