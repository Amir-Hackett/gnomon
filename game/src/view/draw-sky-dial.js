// The great sky dial at the centre of the table: a brass ring with the four steps, the left half
// sunlit and the right half night, and a gnomon hand that points at the sky now. The hand's angle
// is passed in already eased, so a turn sweeps rather than jumps.
import { SKY_STEPS } from '../rules/sky-dial-turns-every-round.js';
import { PALETTE } from './palette-brass-parchment-indigo.js';
import { drawText } from './heavy-type.js';

/** Each step's angle on the dial: dawn lower left, noon upper left, dusk upper right, midnight lower right. */
export function stepAngle(step) {
  return ((135 + 90 * step) * Math.PI) / 180;
}

export function drawSkyDial(ctx, x, y, r, handAngle, skyIndex, round) {
  ctx.save();
  // outer brass ring with a soft shadow
  ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
  ctx.shadowBlur = 18;
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(x, y, r + 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  // day and night halves of the face
  const dayFace = ctx.createRadialGradient(x - r * 0.4, y - r * 0.3, 4, x, y, r);
  dayFace.addColorStop(0, '#fff4c8');
  dayFace.addColorStop(1, '#f2b640');
  ctx.fillStyle = dayFace;
  ctx.beginPath();
  ctx.arc(x, y, r, Math.PI / 2, Math.PI * 1.5);
  ctx.fill();
  const nightFace = ctx.createRadialGradient(x + r * 0.4, y - r * 0.3, 4, x, y, r);
  nightFace.addColorStop(0, '#3b4bb0');
  nightFace.addColorStop(1, '#141a52');
  ctx.fillStyle = nightFace;
  ctx.beginPath();
  ctx.arc(x, y, r, -Math.PI / 2, Math.PI / 2);
  ctx.fill();

  // the current quadrant glows
  const now = stepAngle(skyIndex);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.arc(x, y, r, now - Math.PI / 4, now + Math.PI / 4);
  ctx.closePath();
  ctx.fill();

  // sun and moon glyphs on their halves
  ctx.fillStyle = PALETTE.sun;
  ctx.beginPath();
  ctx.arc(x - r * 0.5, y, r * 0.16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8f4ff';
  ctx.beginPath();
  ctx.arc(x + r * 0.5, y, r * 0.16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#141a52';
  ctx.beginPath();
  ctx.arc(x + r * 0.57, y - r * 0.06, r * 0.13, 0, Math.PI * 2);
  ctx.fill();

  // quadrant lines and step names around the ring
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let step = 0; step < 4; step += 1) {
    const edge = stepAngle(step) + Math.PI / 4;
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(edge) * r, y + Math.sin(edge) * r);
  }
  ctx.stroke();
  for (let step = 0; step < 4; step += 1) {
    const angle = stepAngle(step);
    const lx = x + Math.cos(angle) * (r * 0.68);
    const ly = y + Math.sin(angle) * (r * 0.68);
    const lit = step === skyIndex;
    const night = step >= 2;
    drawText(ctx, SKY_STEPS[step], lx, ly, {
      size: lit ? 15 : 12,
      weight: 900,
      align: 'center',
      baseline: 'middle',
      colour: lit ? '#ffffff' : night ? '#c9d6ff' : '#6e4f17',
      outline: lit ? '#1b130b' : null,
      outlineWidth: 4,
    });
  }

  // the gnomon hand
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + Math.cos(handAngle) * r * 0.92, y + Math.sin(handAngle) * r * 0.92);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassLight;
  ctx.beginPath();
  ctx.moveTo(x + Math.cos(handAngle) * r * 1.02, y + Math.sin(handAngle) * r * 1.02);
  ctx.lineTo(x + Math.cos(handAngle + 0.2) * r * 0.7, y + Math.sin(handAngle + 0.2) * r * 0.7);
  ctx.lineTo(x + Math.cos(handAngle - 0.2) * r * 0.7, y + Math.sin(handAngle - 0.2) * r * 0.7);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(x, y, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // round counter on the ring
  drawText(ctx, `ROUND ${round}`, x, y + r + 34, { size: 16, weight: 900, align: 'center', colour: '#fff', outline: '#1b130b', outlineWidth: 5 });
  ctx.restore();
}
