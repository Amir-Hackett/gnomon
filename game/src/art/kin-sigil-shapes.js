// Each kin's sigil shape: triangle, circle, diamond, square, hexagon. Cost gems and veil backs
// use it, so a kin reads by shape as well as colour.
import { KINS } from '../rules/kins-colour-and-shape.js';

export function traceKinShape(ctx, shape, x, y, r) {
  ctx.beginPath();
  if (shape === 'circle') ctx.arc(x, y, r * 0.92, 0, Math.PI * 2);
  else if (shape === 'triangle') {
    ctx.moveTo(x, y - r * 1.08);
    ctx.lineTo(x + r * 1.05, y + r * 0.78);
    ctx.lineTo(x - r * 1.05, y + r * 0.78);
  } else if (shape === 'diamond') {
    ctx.moveTo(x, y - r * 1.1);
    ctx.lineTo(x + r * 0.95, y);
    ctx.lineTo(x, y + r * 1.1);
    ctx.lineTo(x - r * 0.95, y);
  } else if (shape === 'square') ctx.rect(x - r * 0.84, y - r * 0.84, r * 1.68, r * 1.68);
  else {
    for (let side = 0; side < 6; side += 1) {
      const angle = Math.PI / 6 + (side * Math.PI) / 3;
      const px = x + Math.cos(angle) * r;
      const py = y + Math.sin(angle) * r;
      if (side === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
  }
  ctx.closePath();
}

/** A filled kin sigil with a dark rim, and an optional number on it (a cost). */
export function drawKinSigil(ctx, kinId, x, y, r, number = null) {
  const kin = KINS[kinId];
  traceKinShape(ctx, kin.shape, x, y, r);
  ctx.fillStyle = kin.colour;
  ctx.fill();
  ctx.lineWidth = Math.max(2, r * 0.16);
  ctx.strokeStyle = '#1b130b';
  ctx.stroke();
  if (number !== null) {
    ctx.font = `900 ${Math.round(r * 1.15)}px "Avenir Next", "Helvetica Neue", Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = Math.max(2, r * 0.2);
    ctx.strokeStyle = '#1b130b';
    const dy = kin.shape === 'triangle' ? r * 0.22 : r * 0.04;
    ctx.strokeText(String(number), x, y + dy);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(String(number), x, y + dy);
  }
}
