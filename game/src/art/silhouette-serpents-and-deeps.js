// Long and deep creatures as bold silhouettes: eel, wyrm, drake and the great whale. 100 x 100 box.

function coil(ctx, points, thickness) {
  // A tapering body along a list of points, as a ribbon of circles.
  for (let index = 0; index < points.length - 1; index += 1) {
    const [x1, y1] = points[index];
    const [x2, y2] = points[index + 1];
    for (let step = 0; step < 8; step += 1) {
      const t = step / 8;
      const along = (index + t) / (points.length - 1);
      const radius = thickness * (1 - along * 0.75);
      const x = x1 + (x2 - x1) * t;
      const y = y1 + (y2 - y1) * t;
      ctx.moveTo(x + radius, y);
      ctx.arc(x, y, radius, 0, Math.PI * 2);
    }
  }
}

function eel(ctx, colour, accent) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  coil(ctx, [[78, 30], [60, 44], [40, 40], [26, 56], [44, 72], [68, 70], [84, 84]], 10);
  ctx.moveTo(92, 26); ctx.lineTo(70, 22); ctx.lineTo(72, 38); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(80, 27, 2.6, 0, Math.PI * 2);
  ctx.fill();
}

function wyrm(ctx, colour, accent) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  coil(ctx, [[70, 22], [52, 30], [36, 48], [52, 62], [76, 58], [80, 78], [56, 88], [26, 84]], 12);
  ctx.moveTo(86, 18); ctx.lineTo(66, 10); ctx.lineTo(62, 30); ctx.closePath();
  ctx.moveTo(64, 14); ctx.lineTo(58, 0); ctx.lineTo(70, 12); ctx.closePath();
  for (let fin = 0; fin < 4; fin += 1) {
    const fx = 40 + fin * 9;
    ctx.moveTo(fx, 44 + fin * 4); ctx.lineTo(fx - 4, 34 + fin * 4); ctx.lineTo(fx + 6, 42 + fin * 4); ctx.closePath();
  }
  ctx.fill();
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(72, 18, 3, 0, Math.PI * 2);
  ctx.fill();
}

function drake(ctx, colour, accent) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(50, 60, 22, 14, -0.1, 0, Math.PI * 2);
  coil(ctx, [[64, 54], [74, 40], [80, 26]], 7);
  ctx.moveTo(80, 18); ctx.lineTo(97, 26); ctx.lineTo(80, 32); ctx.closePath();
  ctx.moveTo(78, 20); ctx.lineTo(74, 6); ctx.lineTo(84, 18); ctx.closePath();
  // wings
  ctx.moveTo(50, 50); ctx.lineTo(16, 6); ctx.lineTo(22, 28); ctx.lineTo(8, 26); ctx.lineTo(24, 44); ctx.lineTo(12, 48); ctx.lineTo(40, 56); ctx.closePath();
  // tail and legs
  ctx.moveTo(30, 62); ctx.quadraticCurveTo(10, 70, 4, 88); ctx.lineTo(14, 84); ctx.quadraticCurveTo(22, 72, 34, 68); ctx.closePath();
  ctx.moveTo(40, 70); ctx.lineTo(36, 88); ctx.lineTo(44, 88); ctx.lineTo(48, 72); ctx.closePath();
  ctx.moveTo(58, 70); ctx.lineTo(60, 88); ctx.lineTo(68, 88); ctx.lineTo(64, 68); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(84, 23, 2.8, 0, Math.PI * 2);
  ctx.fill();
}

function whale(ctx, colour, accent) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(8, 56);
  ctx.quadraticCurveTo(20, 22, 62, 26);
  ctx.quadraticCurveTo(92, 30, 92, 52);
  ctx.quadraticCurveTo(88, 76, 54, 76);
  ctx.quadraticCurveTo(26, 76, 16, 64);
  ctx.closePath();
  ctx.moveTo(14, 58); ctx.lineTo(0, 40); ctx.lineTo(4, 60); ctx.lineTo(0, 78); ctx.closePath();
  ctx.moveTo(50, 70); ctx.lineTo(40, 90); ctx.lineTo(60, 74); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = accent;
  ctx.beginPath();
  // a toothed maw line and an eye
  ctx.moveTo(92, 54);
  for (let tooth = 0; tooth < 6; tooth += 1) {
    ctx.lineTo(88 - tooth * 6, 60 + (tooth % 2 ? 0 : 5));
  }
  ctx.lineTo(58, 58);
  ctx.lineTo(92, 50);
  ctx.closePath();
  ctx.moveTo(76, 42); ctx.arc(73, 42, 3, 0, Math.PI * 2);
  ctx.fill();
}

export const SERPENT_BODIES = ['eel', 'wyrm', 'drake', 'whale'];

export function drawSerpent(ctx, body, colour, accent) {
  if (body === 'eel') eel(ctx, colour, accent);
  else if (body === 'wyrm') wyrm(ctx, colour, accent);
  else if (body === 'drake') drake(ctx, colour, accent);
  else whale(ctx, colour, accent);
}
