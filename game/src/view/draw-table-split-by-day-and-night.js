// The table itself: the left half warm parchment under sun rays, the right half indigo night with
// stars, meeting on the line through the sky dial. The half the sky is on is lit; the other rests.
import { STAGE } from './stage-scales-to-window.js';
import { DIAL } from './table-layout.js';
import { PALETTE } from './palette-brass-parchment-indigo.js';

const STARS = [];
for (let index = 0; index < 140; index += 1) {
  const a = Math.sin(index * 12.9898) * 43758.5453;
  const b = Math.sin(index * 78.233) * 12345.6789;
  STARS.push({ x: 640 + (a - Math.floor(a)) * 640, y: (b - Math.floor(b)) * STAGE.height, r: 0.6 + ((index * 7) % 5) * 0.35, phase: index * 0.7 });
}

/** `nightAmount` is 0 at full day and 1 at full night (it eases while the dial turns). */
export function drawTableSplit(ctx, nightAmount, time) {
  const mid = DIAL.x;
  const day = ctx.createLinearGradient(0, 0, 0, STAGE.height);
  day.addColorStop(0, PALETTE.dayTop);
  day.addColorStop(1, PALETTE.dayBottom);
  ctx.fillStyle = day;
  ctx.fillRect(0, 0, mid, STAGE.height);

  const night = ctx.createLinearGradient(0, 0, 0, STAGE.height);
  night.addColorStop(0, PALETTE.nightTop);
  night.addColorStop(1, PALETTE.nightBottom);
  ctx.fillStyle = night;
  ctx.fillRect(mid, 0, STAGE.width - mid, STAGE.height);

  // sun rays fanning out of the dial over the day half
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, mid, STAGE.height);
  ctx.clip();
  ctx.globalAlpha = 0.16 + 0.22 * (1 - nightAmount);
  ctx.fillStyle = '#fff6d8';
  const spin = time * 0.03;
  for (let ray = 0; ray < 14; ray += 1) {
    const angle = Math.PI / 2 + (ray / 14) * Math.PI + spin;
    ctx.beginPath();
    ctx.moveTo(DIAL.x, DIAL.y);
    ctx.lineTo(DIAL.x + Math.cos(angle - 0.06) * 1400, DIAL.y + Math.sin(angle - 0.06) * 1400);
    ctx.lineTo(DIAL.x + Math.cos(angle + 0.06) * 1400, DIAL.y + Math.sin(angle + 0.06) * 1400);
    ctx.fill();
  }
  ctx.restore();

  // stars over the night half, brighter by night
  ctx.save();
  for (const star of STARS) {
    const twinkle = 0.55 + 0.45 * Math.sin(time * 1.6 + star.phase);
    ctx.globalAlpha = (0.35 + 0.55 * nightAmount) * twinkle;
    ctx.fillStyle = PALETTE.star;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // the resting half is shaded a little, the lit half not at all
  ctx.fillStyle = `rgba(60, 40, 10, ${0.16 * nightAmount})`;
  ctx.fillRect(0, 0, mid, STAGE.height);
  ctx.fillStyle = `rgba(5, 5, 20, ${0.22 * (1 - nightAmount)})`;
  ctx.fillRect(mid, 0, STAGE.width - mid, STAGE.height);

  // the meridian: a brass line where day meets night
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(mid - 2, 0, 4, STAGE.height);
  drawTableLight(ctx, nightAmount);
}

/**
 * Light across the table: a warm pool falling from the upper left over the day half, a cool moon
 * glow at the upper right of the night half, and a soft vignette that sinks the edges.
 */
export function drawTableLight(ctx, nightAmount) {
  const sunPool = ctx.createRadialGradient(330, 300, 30, 330, 300, 620);
  sunPool.addColorStop(0, `rgba(255, 236, 180, ${0.34 - 0.18 * nightAmount})`);
  sunPool.addColorStop(1, 'rgba(255, 210, 120, 0)');
  ctx.fillStyle = sunPool;
  ctx.fillRect(0, 0, STAGE.width, STAGE.height);
  const moonGlow = ctx.createRadialGradient(1060, 150, 10, 1060, 150, 520);
  moonGlow.addColorStop(0, `rgba(150, 190, 255, ${0.14 + 0.18 * nightAmount})`);
  moonGlow.addColorStop(1, 'rgba(120, 160, 255, 0)');
  ctx.fillStyle = moonGlow;
  ctx.fillRect(DIAL.x, 0, STAGE.width - DIAL.x, STAGE.height);
  const vignette = ctx.createRadialGradient(640, 420, 360, 640, 420, 900);
  vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vignette.addColorStop(1, 'rgba(10, 4, 0, 0.42)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, STAGE.width, STAGE.height);
}

/** Faint lane wells under each creature slot, so empty lanes still read as places. */
export function drawLaneWell(ctx, x, y, w, h, night, highlight) {
  ctx.save();
  ctx.setLineDash([8, 6]);
  ctx.lineWidth = highlight ? 4 : 2.5;
  ctx.strokeStyle = highlight ? '#ffe27a' : night ? 'rgba(200, 210, 255, 0.55)' : 'rgba(110, 79, 23, 0.55)';
  ctx.fillStyle = highlight ? 'rgba(255, 226, 122, 0.18)' : night ? 'rgba(255, 255, 255, 0.05)' : 'rgba(110, 79, 23, 0.07)';
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - h / 2, w, h, 10);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}
