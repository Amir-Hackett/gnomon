// A card's back, centred on the origin: night indigo with a brass sky-dial emblem. A veil's back
// also shows its kin sigil, the one thing the other side may know about it.
import { drawKinSigil } from '../art/kin-sigil-shapes.js';
import { PALETTE } from './palette-brass-parchment-indigo.js';
import { roundRect } from './heavy-type.js';

export function drawCardBack(ctx, w, h, kinId = null) {
  const x = -w / 2;
  const y = -h / 2;
  const s = w / 116;
  roundRect(ctx, x, y, w, h, 10 * s);
  ctx.fillStyle = PALETTE.brass;
  ctx.fill();
  roundRect(ctx, x + 4 * s, y + 4 * s, w - 8 * s, h - 8 * s, 7 * s);
  const grad = ctx.createLinearGradient(0, y, 0, y + h);
  grad.addColorStop(0, '#2b2a78');
  grad.addColorStop(1, '#131540');
  ctx.fillStyle = grad;
  ctx.fill();

  // the dial emblem: half sun, half moon, four ticks
  const r = Math.min(w, h) * 0.3;
  ctx.fillStyle = PALETTE.sun;
  ctx.beginPath();
  ctx.arc(0, 0, r, Math.PI / 2, Math.PI * 1.5);
  ctx.fill();
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(0, 0, r, -Math.PI / 2, Math.PI / 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassLight;
  ctx.lineWidth = 2.5 * s;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.28, 0, Math.PI * 2);
  for (let tick = 0; tick < 4; tick += 1) {
    const angle = Math.PI / 4 + (tick * Math.PI) / 2;
    ctx.moveTo(Math.cos(angle) * r * 1.28, Math.sin(angle) * r * 1.28);
    ctx.lineTo(Math.cos(angle) * r * 1.6, Math.sin(angle) * r * 1.6);
  }
  ctx.stroke();

  if (kinId) drawKinSigil(ctx, kinId, 0, 0, r * 0.62);
  roundRect(ctx, x, y, w, h, 10 * s);
  ctx.lineWidth = 2.5 * s;
  ctx.strokeStyle = PALETTE.ink;
  ctx.stroke();
}
