// A win lands with a flourish: a burst of sunlight behind the result, turning rays, rings of light
// rolling outward and a shower of kin sigils, while the title drops in with an overshoot. A loss
// gets the opposite: the light drains and the title sinks in slowly.
import { KIN_ORDER } from '../rules/kins-colour-and-shape.js';
import { drawKinSigil } from '../art/kin-sigil-shapes.js';

const CONFETTI = [];
for (let index = 0; index < 70; index += 1) {
  const a = Math.sin(index * 91.7) * 1000;
  const b = Math.sin(index * 17.3) * 1000;
  CONFETTI.push({ x: (a - Math.floor(a)) * 1280, speed: 120 + (b - Math.floor(b)) * 220, kin: KIN_ORDER[index % 4], spin: (index % 7) - 3, size: 7 + (index % 4) * 2, delay: (index % 10) * 0.08 });
}

/** The title's scale at `t` seconds: drops in large, overshoots, settles. */
export function flourishScale(t) {
  if (t <= 0) return 2.4;
  if (t < 0.35) return 2.4 - (t / 0.35) * 1.55;
  if (t < 0.6) return 0.85 + ((t - 0.35) / 0.25) * 0.2;
  return 1.05 - Math.min(0.05, (t - 0.6) * 0.2);
}

export function drawWinFlourish(ctx, cx, cy, t) {
  ctx.save();
  // the burst of light
  const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 520);
  glow.addColorStop(0, `rgba(255, 236, 170, ${Math.min(0.95, t * 2)})`);
  glow.addColorStop(0.4, `rgba(255, 190, 60, ${Math.min(0.5, t)})`);
  glow.addColorStop(1, 'rgba(255, 150, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(cx - 640, cy - 520, 1280, 1040);
  // turning rays
  ctx.translate(cx, cy);
  ctx.rotate(t * 0.25);
  ctx.globalAlpha = Math.min(0.55, t);
  ctx.fillStyle = '#fff1bd';
  for (let ray = 0; ray < 18; ray += 1) {
    const angle = (ray / 18) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(angle - 0.07) * 900, Math.sin(angle - 0.07) * 900);
    ctx.lineTo(Math.cos(angle + 0.07) * 900, Math.sin(angle + 0.07) * 900);
    ctx.fill();
  }
  ctx.restore();
  // rings rolling outward
  ctx.save();
  for (let ring = 0; ring < 3; ring += 1) {
    const age = t - ring * 0.25;
    if (age <= 0) continue;
    const radius = (age % 1.6) * 420;
    ctx.globalAlpha = Math.max(0, 0.7 - (age % 1.6) / 1.6);
    ctx.strokeStyle = '#ffe08a';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  // a shower of kin sigils
  for (const bit of CONFETTI) {
    const age = t - bit.delay;
    if (age <= 0) continue;
    const y = -20 + age * bit.speed;
    if (y > 820) continue;
    ctx.save();
    ctx.translate(bit.x + Math.sin(age * 2 + bit.spin) * 18, y);
    ctx.rotate(age * bit.spin);
    drawKinSigil(ctx, bit.kin, 0, 0, bit.size);
    ctx.restore();
  }
}

export function drawLossDrain(ctx, cx, cy, t) {
  ctx.save();
  const shade = ctx.createRadialGradient(cx, cy, 60, cx, cy, 700);
  shade.addColorStop(0, `rgba(40, 0, 10, ${Math.min(0.15, t * 0.2)})`);
  shade.addColorStop(1, `rgba(0, 0, 0, ${Math.min(0.4, t * 0.4)})`);
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, 1280, 800);
  ctx.restore();
}
