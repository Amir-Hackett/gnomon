// A card's art window: a small scene in its kin's light (ember dunes, tide swell, moth night, thorn
// hills, cog works) with the creature or emblem standing large and rim-lit against it. Each window
// is painted once per size into an offscreen canvas and reused.
import { CARDS } from '../rules/card-catalogue.js';
import { KINS } from '../rules/kins-colour-and-shape.js';
import { drawCardArt } from './draw-card-art.js';

const SKIES = {
  cinder: ['#ffd27a', '#f07a3a', '#7a1d0c'],
  tide: ['#c9fff4', '#3cc4b6', '#0a4a52'],
  moth: ['#efe4ff', '#9a72ea', '#2a1760'],
  thorn: ['#e8f5b8', '#7fb84a', '#1f4a14'],
  cog: ['#eef2f8', '#9aa6b8', '#2a303c'],
};

function hills(ctx, w, h, base, amp, waves, phase, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(0, h);
  for (let x = 0; x <= w; x += w / 24) ctx.lineTo(x, base + Math.sin((x / w) * Math.PI * waves + phase) * amp);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();
}

const SCENERY = {
  cinder(ctx, w, h) {
    const sun = ctx.createRadialGradient(w * 0.68, h * 0.5, 0, w * 0.68, h * 0.5, h * 0.42);
    sun.addColorStop(0, '#fff6c8');
    sun.addColorStop(0.55, '#ffc24a');
    sun.addColorStop(1, 'rgba(255, 140, 40, 0)');
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, w, h);
    hills(ctx, w, h, h * 0.74, h * 0.05, 2.2, 0.4, '#b8401a');
    hills(ctx, w, h, h * 0.84, h * 0.04, 3, 1.8, '#6e1c0a');
  },
  tide(ctx, w, h) {
    for (let band = 0; band < 4; band += 1) hills(ctx, w, h, h * (0.6 + band * 0.1), h * 0.035, 5 + band, band * 1.3, ['#5fd8c9', '#26a89b', '#137a72', '#0a4f4a'][band]);
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    for (let foam = 0; foam < 9; foam += 1) ctx.fillRect((foam * 37) % w, h * 0.62 + ((foam * 13) % 5) * h * 0.06, w * 0.05, h * 0.012);
  },
  moth(ctx, w, h) {
    ctx.fillStyle = '#fff6dc';
    for (let star = 0; star < 22; star += 1) {
      const a = Math.sin(star * 12.9898) * 43758.5453;
      const b = Math.sin(star * 78.233) * 12345.6789;
      ctx.globalAlpha = 0.5 + ((star * 7) % 5) * 0.1;
      ctx.fillRect((a - Math.floor(a)) * w, (b - Math.floor(b)) * h * 0.6, 1.6, 1.6);
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#f4ecff';
    ctx.beginPath();
    ctx.arc(w * 0.74, h * 0.26, h * 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5a33a8';
    ctx.beginPath();
    ctx.arc(w * 0.8, h * 0.21, h * 0.14, 0, Math.PI * 2);
    ctx.fill();
    hills(ctx, w, h, h * 0.84, h * 0.04, 2, 2.2, '#1d0f45');
  },
  thorn(ctx, w, h) {
    hills(ctx, w, h, h * 0.62, h * 0.08, 1.6, 0.2, '#5d9a38');
    hills(ctx, w, h, h * 0.76, h * 0.06, 2.4, 2.0, '#38701f');
    hills(ctx, w, h, h * 0.88, h * 0.03, 3.4, 0.9, '#1d4410');
    ctx.strokeStyle = '#163a0c';
    ctx.lineWidth = h * 0.02;
    for (const x of [0.08, 0.92]) {
      ctx.beginPath();
      ctx.moveTo(w * x, h);
      ctx.quadraticCurveTo(w * x + h * 0.06, h * 0.7, w * x - h * 0.02, h * 0.45);
      ctx.stroke();
    }
  },
  cog(ctx, w, h) {
    ctx.strokeStyle = 'rgba(40, 46, 58, 0.35)';
    ctx.lineWidth = h * 0.05;
    for (const [gx, gy, gr] of [[0.18, 0.28, 0.2], [0.82, 0.36, 0.26], [0.5, 0.12, 0.12]]) {
      ctx.beginPath();
      for (let tooth = 0; tooth <= 24; tooth += 1) {
        const angle = (tooth / 24) * Math.PI * 2;
        const r = h * gr * (tooth % 2 ? 0.82 : 1);
        ctx.lineTo(w * gx + Math.cos(angle) * r, h * gy + Math.sin(angle) * r);
      }
      ctx.stroke();
    }
    hills(ctx, w, h, h * 0.86, 0, 1, 0, '#3b4352');
  },
};

function paintWindow(id, w, h, scale) {
  const def = CARDS[id];
  const kin = KINS[def.kin];
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(w * scale);
  canvas.height = Math.ceil(h * scale);
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);
  const [high, mid, low] = SKIES[def.kin];
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, low);
  sky.addColorStop(0.55, mid);
  sky.addColorStop(1, high);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  SCENERY[def.kin](ctx, w, h);

  // the figure: a soft ground shadow, then the body rim-lit in its kin's light
  const size = Math.min(w * 0.98, h * 1.08);
  const left = (w - size) / 2;
  const top = h - size * 0.97;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(w / 2, h * 0.93, w * 0.36, h * 0.05, 0, 0, Math.PI * 2);
  ctx.fill();
  const body = ctx.createLinearGradient(0, top, 0, top + size);
  body.addColorStop(0, kin.deep);
  body.addColorStop(1, '#0c0814');
  ctx.save();
  ctx.shadowColor = def.type === 'creature' ? '#fff4cc' : high;
  ctx.shadowBlur = size * 0.09;
  drawCardArt(ctx, id, left, top, size, body, def.type === 'creature' ? '#ffe7a8' : kin.colour);
  ctx.restore();
  return canvas;
}

const cache = new Map();

/** Draws the art window for card `id` into the box (x, y, w, h). */
export function drawArtWindow(ctx, id, x, y, w, h) {
  const key = `${id}:${Math.round(w)}x${Math.round(h)}`;
  if (!cache.has(key)) cache.set(key, paintWindow(id, w, h, 2));
  ctx.drawImage(cache.get(key), x, y, w, h);
}
