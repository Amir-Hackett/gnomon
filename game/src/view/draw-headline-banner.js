// The one headline banner of the moment: a ribbon across the table above your hand, its number in a
// medallion at the left, red for the rival's threat, green for yours, brass for the sky.
import { HEADLINE } from './table-layout.js';
import { drawText, measure } from './heavy-type.js';

const TONES = {
  threat: { band: ['#c8261b', '#6e0d06'], medal: '#ff4b3e' },
  good: { band: ['#2f8f4e', '#0f4a24'], medal: '#4be08a' },
  sky: { band: ['#8a6a1e', '#3a2606'], medal: '#f0cf7a' },
};

export function drawHeadlineBanner(ctx, headline) {
  if (!headline) return;
  const tone = TONES[headline.tone] ?? TONES.sky;
  const number = headline.number === undefined || headline.number === '' ? '' : String(headline.number);
  const size = 20;
  const medal = number ? Math.max(46, measure(ctx, number, 26, 900) + 26) : 0;
  const room = HEADLINE.w - medal - 44;
  const textWidth = Math.min(measure(ctx, headline.text, size, 900), room);
  const w = textWidth + medal + 44;
  const x = HEADLINE.x - w / 2;
  const y = HEADLINE.y - HEADLINE.h / 2;
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 4;
  const band = ctx.createLinearGradient(0, y, 0, y + HEADLINE.h);
  band.addColorStop(0, tone.band[0]);
  band.addColorStop(1, tone.band[1]);
  ctx.fillStyle = band;
  ctx.beginPath();
  ctx.moveTo(x - 14, y);
  ctx.lineTo(x + w + 14, y);
  ctx.lineTo(x + w, y + HEADLINE.h / 2);
  ctx.lineTo(x + w + 14, y + HEADLINE.h);
  ctx.lineTo(x - 14, y + HEADLINE.h);
  ctx.lineTo(x, y + HEADLINE.h / 2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#ffe9a8';
  ctx.stroke();
  if (number) {
    ctx.beginPath();
    ctx.roundRect(x + 8, y - 6, medal, HEADLINE.h + 12, 12);
    ctx.fillStyle = tone.medal;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#120a04';
    ctx.stroke();
    drawText(ctx, number, x + 8 + medal / 2, HEADLINE.y + 1, { size: 26, weight: 900, align: 'center', baseline: 'middle', colour: '#120a04' });
  }
  drawText(ctx, headline.text, x + medal + 24, HEADLINE.y + 1, { size, weight: 900, baseline: 'middle', colour: '#ffffff', outline: '#120a04', outlineWidth: 4, maxWidth: room });
}
