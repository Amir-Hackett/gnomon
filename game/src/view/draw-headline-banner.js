// The one headline banner of the moment: a ribbon across the table above your hand, its number in a
// medallion at the left, red for the rival's threat, green for yours, brass for the sky.
import { HEADLINE } from './table-layout.js';
import { drawText, measure } from './heavy-type.js';

const TONES = {
  threat: { band: ['#c8261b', '#6e0d06'], medal: '#ff4b3e' },
  good: { band: ['#2f8f4e', '#0f4a24'], medal: '#4be08a' },
  sky: { band: ['#8a6a1e', '#3a2606'], medal: '#f0cf7a' },
};
const TAG_COLOURS = { bond: ['#5fe08f', '#0d3a1c'], twilight: ['#f59bd0', '#4a0f33'], trick: ['#ffe27a', '#3a2606'], curse: ['#ff6b5e', '#3a0806'], guard: ['#9fd4ff', '#06213d'] };

export function drawHeadlineBanner(ctx, headline) {
  if (!headline) return;
  const tone = TONES[headline.tone] ?? TONES.sky;
  const number = headline.number === undefined || headline.number === '' ? '' : String(headline.number);
  const size = 24;
  const medal = number ? Math.max(64, measure(ctx, number, 34, 900) + 26) : 0;
  const room = HEADLINE.w - medal - 44;
  const tags = headline.tags ?? [];
  const tagsWidth = tags.reduce((sum, tag) => sum + measure(ctx, tag.text, 14, 900) + 20, 0);
  // with chain tags the kin can drop out of the line; its colour is on the card
  if (headline.eyebrow && measure(ctx, headline.eyebrow, 15, 900) + tagsWidth + 10 > room) headline = { ...headline, eyebrow: headline.eyebrowShort };
  const eyebrowWidth = headline.eyebrow ? measure(ctx, headline.eyebrow, 15, 900) + 10 + tagsWidth : 0;
  const textWidth = Math.min(Math.max(measure(ctx, headline.text, size, 900), eyebrowWidth), room);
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
    ctx.roundRect(x + 8, y - 3, medal, HEADLINE.h + 6, 11);
    ctx.fillStyle = tone.medal;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#120a04';
    ctx.stroke();
    drawText(ctx, number, x + 8 + medal / 2, HEADLINE.y + 2, { size: 34, weight: 900, align: 'center', baseline: 'middle', colour: '#120a04', maxWidth: medal - 10 });
  }
  const left = x + medal + 24;
  if (!headline.eyebrow) {
    drawText(ctx, headline.text, left, HEADLINE.y + 1, { size, weight: 900, baseline: 'middle', colour: '#ffffff', outline: '#120a04', outlineWidth: 4, maxWidth: room });
    return;
  }
  drawText(ctx, headline.eyebrow, left, HEADLINE.y - 13, { size: 15, weight: 900, baseline: 'middle', colour: '#ffe9a8', outline: '#120a04', outlineWidth: 3 });
  let tagX = left + measure(ctx, headline.eyebrow, 15, 900) + 10;
  for (const tag of tags) {
    const colours = TAG_COLOURS[tag.kind] ?? TAG_COLOURS.trick;
    const tagW = measure(ctx, tag.text, 14, 900) + 12;
    if (tagX + tagW > x + w + 6) break;
    ctx.beginPath();
    ctx.roundRect(tagX, HEADLINE.y - 25, tagW, 23, 7);
    ctx.fillStyle = colours[0];
    ctx.shadowColor = colours[0];
    ctx.shadowBlur = 12;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#120a04';
    ctx.stroke();
    drawText(ctx, tag.text, tagX + tagW / 2, HEADLINE.y - 13, { size: 14, weight: 900, align: 'center', baseline: 'middle', colour: colours[1] });
    tagX += tagW + 8;
  }
  drawText(ctx, headline.text, left, HEADLINE.y + 14, { size, weight: 900, baseline: 'middle', colour: '#ffffff', outline: '#120a04', outlineWidth: 4, maxWidth: room });
}
