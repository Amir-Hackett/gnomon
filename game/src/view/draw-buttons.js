// Brass buttons with heavy labels; each one registers itself as a pointer target while drawn.
import { PALETTE } from './palette-brass-parchment-indigo.js';
import { drawText, roundRect } from './heavy-type.js';

export function drawButton(ctx, box, label, { hot = false, enabled = true, size = 24 } = {}) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;
  roundRect(ctx, box.x, box.y, box.w, box.h, 12);
  const grad = ctx.createLinearGradient(0, box.y, 0, box.y + box.h);
  grad.addColorStop(0, enabled ? (hot ? '#ffe08a' : PALETTE.brassLight) : '#8a8070');
  grad.addColorStop(1, enabled ? (hot ? '#d9a23c' : PALETTE.brass) : '#5d5546');
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.restore();
  roundRect(ctx, box.x, box.y, box.w, box.h, 12);
  ctx.lineWidth = 3;
  ctx.strokeStyle = PALETTE.ink;
  ctx.stroke();
  drawText(ctx, label, box.x + box.w / 2, box.y + box.h / 2 + 2, { size, weight: 900, align: 'center', baseline: 'middle', colour: PALETTE.ink });
}

export function inside(box, point) {
  return point.x >= box.x && point.x <= box.x + box.w && point.y >= box.y && point.y <= box.y + box.h;
}
