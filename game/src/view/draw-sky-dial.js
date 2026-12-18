// The great sky dial set into the table: an engraved brass bezel naming the four steps, a face of
// four skies with the current one lit, and a gnomon blade at an eased angle casting its shadow.
import { SKY_STEPS } from '../rules/sky-dial-turns-every-round.js';
import { PALETTE } from './palette-brass-parchment-indigo.js';
import { drawText, measure } from './heavy-type.js';

/** Each step's angle on the dial: dawn lower left, noon upper left, dusk upper right, midnight lower right. */
export function stepAngle(step) {
  return ((135 + 90 * step) * Math.PI) / 180;
}

export function drawSkyDial(ctx, x, y, r, handAngle, skyIndex, round) {
  ctx.save();
  const face = r * 0.74;
  const scale = r / 130;
  // the bezel: a brass collar set into the table, engraved with ticks
  ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
  ctx.shadowBlur = 26 * scale;
  ctx.shadowOffsetY = 8 * scale;
  const brass = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
  brass.addColorStop(0, '#f6dc8c');
  brass.addColorStop(0.45, '#c99a3e');
  brass.addColorStop(1, '#6e4f17');
  ctx.fillStyle = brass;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#4a3208';
  ctx.beginPath();
  ctx.arc(x, y, r - 4 * scale, 0, Math.PI * 2);
  ctx.arc(x, y, face + 3 * scale, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  for (let tick = 0; tick < 48; tick += 1) {
    const angle = (tick / 48) * Math.PI * 2;
    const inner = tick % 4 ? r - 12 * scale : r - 20 * scale;
    ctx.moveTo(x + Math.cos(angle) * (r - 5 * scale), y + Math.sin(angle) * (r - 5 * scale));
    ctx.lineTo(x + Math.cos(angle) * inner, y + Math.sin(angle) * inner);
  }
  ctx.stroke();

  // the face: the four skies as quarters, the current one lit
  const skies = [['#ffd9a0', '#e88a4a'], ['#fff6c8', '#f2b640'], ['#7a5cc8', '#2b2470'], ['#2c3a8a', '#0c1036']];
  for (let step = 0; step < 4; step += 1) {
    const angle = stepAngle(step);
    const grad = ctx.createRadialGradient(x, y, 4, x + Math.cos(angle) * face * 0.5, y + Math.sin(angle) * face * 0.5, face);
    grad.addColorStop(0, skies[step][0]);
    grad.addColorStop(1, skies[step][1]);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.arc(x, y, face, angle - Math.PI / 4, angle + Math.PI / 4);
    ctx.closePath();
    ctx.fill();
    if (step !== skyIndex) {
      ctx.fillStyle = 'rgba(10, 6, 20, 0.38)';
      ctx.fill();
    }
  }
  ctx.strokeStyle = '#4a3208';
  ctx.lineWidth = 3 * scale;
  ctx.beginPath();
  for (let step = 0; step < 4; step += 1) {
    const edge = stepAngle(step) + Math.PI / 4;
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(edge) * face, y + Math.sin(edge) * face);
  }
  ctx.stroke();

  // sun on the day side, a crescent moon on the night side
  ctx.fillStyle = PALETTE.sun;
  ctx.beginPath();
  ctx.arc(x - face * 0.55, y, face * 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8f4ff';
  ctx.beginPath();
  ctx.arc(x + face * 0.55, y, face * 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1f5c';
  ctx.beginPath();
  ctx.arc(x + face * 0.62, y - face * 0.06, face * 0.12, 0, Math.PI * 2);
  ctx.fill();

  // the gnomon: a brass blade with its shadow cast across the face
  const tip = (reach, spread) => [x + Math.cos(handAngle + spread) * reach, y + Math.sin(handAngle + spread) * reach];
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.moveTo(x + 5 * scale, y + 7 * scale);
  ctx.lineTo(...tip(face * 0.98, 0.04).map((value, index) => value + (index ? 9 : 6) * scale));
  ctx.lineTo(...tip(face * 0.2, -0.9).map((value, index) => value + (index ? 9 : 6) * scale));
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f0cf7a';
  ctx.strokeStyle = '#22180f';
  ctx.lineWidth = 2.5 * scale;
  ctx.beginPath();
  ctx.moveTo(...tip(face * 1.02, 0));
  ctx.lineTo(...tip(face * 0.22, 0.75));
  ctx.lineTo(...tip(face * 0.22, -0.75));
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(x, y, 11 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // the step names on the bezel; the current one on a dark plate
  for (let step = 0; step < 4; step += 1) {
    const angle = stepAngle(step);
    const reach = (face + r) / 2;
    const lx = x + Math.cos(angle) * reach;
    const ly = y + Math.sin(angle) * reach;
    const lit = step === skyIndex;
    const size = Math.round((lit ? 19 : 14) * scale);
    if (lit) {
      const width = measure(ctx, SKY_STEPS[step], size, 900) + 14 * scale;
      ctx.fillStyle = step >= 2 ? '#141a52' : '#7a3b06';
      ctx.strokeStyle = '#fff0c0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(lx - width / 2, ly - size * 0.75, width, size * 1.5, 7);
      ctx.fill();
      ctx.stroke();
    }
    drawText(ctx, SKY_STEPS[step], lx, ly + 1, { size, weight: 900, align: 'center', baseline: 'middle', colour: lit ? '#ffffff' : '#3a2606' });
  }

  if (round) drawText(ctx, `ROUND ${round}`, x, y + r + 26 * scale, { size: Math.round(20 * scale), weight: 900, align: 'center', colour: '#fff3c4', outline: '#1b130b', outlineWidth: 5 });
  ctx.restore();
}
