// The two numbers on every creature: a gold SUN badge with rays and a blue MOON badge with a
// crescent notch. The one the sky is using right now is drawn large and lit; the other smaller.
import { PALETTE } from './palette-brass-parchment-indigo.js';

function rays(ctx, x, y, r) {
  ctx.beginPath();
  for (let ray = 0; ray < 10; ray += 1) {
    const angle = (ray / 10) * Math.PI * 2;
    ctx.moveTo(x + Math.cos(angle - 0.2) * r * 0.95, y + Math.sin(angle - 0.2) * r * 0.95);
    ctx.lineTo(x + Math.cos(angle) * r * 1.32, y + Math.sin(angle) * r * 1.32);
    ctx.lineTo(x + Math.cos(angle + 0.2) * r * 0.95, y + Math.sin(angle + 0.2) * r * 0.95);
  }
  ctx.fill();
}

function numeral(ctx, value, x, y, r, colour, outline) {
  ctx.font = `900 ${Math.round(r * 1.25)}px "Avenir Next", "Helvetica Neue", Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(2, r * 0.16);
  ctx.strokeStyle = outline;
  ctx.strokeText(String(value), x, y + r * 0.06);
  ctx.fillStyle = colour;
  ctx.fillText(String(value), x, y + r * 0.06);
}

export function drawSunBadge(ctx, value, x, y, r, active, change = 0) {
  ctx.save();
  ctx.globalAlpha = active ? 1 : 0.82;
  if (active) {
    ctx.shadowColor = 'rgba(255, 190, 40, 0.9)';
    ctx.shadowBlur = r * 0.8;
  }
  ctx.fillStyle = PALETTE.sun;
  rays(ctx, x, y, r);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = Math.max(2, r * 0.12);
  ctx.strokeStyle = PALETTE.sunDeep;
  ctx.stroke();
  numeral(ctx, value, x, y, r, change > 0 ? '#0b4d1f' : change < 0 ? '#7a130b' : '#2a1600', '#fff3c4');
  ctx.restore();
}

export function drawMoonBadge(ctx, value, x, y, r, active, change = 0) {
  ctx.save();
  ctx.globalAlpha = active ? 1 : 0.82;
  if (active) {
    ctx.shadowColor = 'rgba(120, 210, 255, 0.95)';
    ctx.shadowBlur = r * 0.8;
  }
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  // a crescent notch at the badge's upper right
  ctx.fillStyle = '#d9f1ff';
  ctx.beginPath();
  ctx.arc(x + r * 0.72, y - r * 0.72, r * 0.42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(x + r * 0.86, y - r * 0.86, r * 0.34, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = Math.max(2, r * 0.12);
  ctx.strokeStyle = PALETTE.moonDeep;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  numeral(ctx, value, x, y, r, change > 0 ? '#0b4d1f' : change < 0 ? '#7a130b' : '#06213d', '#e6f6ff');
  ctx.restore();
}
