// Emblems for the tricks and veils (lens, wash, swap, hex, hastened dial, mirror, snare, ambush,
// bell, ward), drawn in a 100 x 100 box.

function sunburst(ctx, x, y, r, rays) {
  for (let ray = 0; ray < rays; ray += 1) {
    const angle = (ray / rays) * Math.PI * 2;
    ctx.moveTo(x + Math.cos(angle - 0.12) * r, y + Math.sin(angle - 0.12) * r);
    ctx.lineTo(x + Math.cos(angle) * r * 1.55, y + Math.sin(angle) * r * 1.55);
    ctx.lineTo(x + Math.cos(angle + 0.12) * r, y + Math.sin(angle + 0.12) * r);
    ctx.closePath();
  }
}

function crescent(ctx, x, y, r) {
  ctx.moveTo(x + r * 0.2, y - r);
  ctx.arc(x, y, r, -Math.PI / 2 + 0.2, Math.PI / 2 - 0.2, true);
  ctx.quadraticCurveTo(x - r * 0.15, y, x + r * 0.2, y - r);
}

const DRAW = {
  'burning-glass': (ctx, c, a) => {
    ctx.fillStyle = a; ctx.beginPath(); sunburst(ctx, 62, 36, 14, 10); ctx.arc(62, 36, 14, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = c; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(42, 56, 20, 0, Math.PI * 2); ctx.moveTo(28, 70); ctx.lineTo(12, 88); ctx.stroke();
  },
  moonwash: (ctx, c, a) => {
    ctx.fillStyle = a; ctx.beginPath(); crescent(ctx, 50, 38, 24); ctx.fill();
    ctx.fillStyle = c; ctx.beginPath();
    for (let drop = 0; drop < 3; drop += 1) { const x = 30 + drop * 20; ctx.moveTo(x, 66); ctx.quadraticCurveTo(x + 8, 80, x, 86); ctx.quadraticCurveTo(x - 8, 80, x, 66); }
    ctx.fill();
  },
  turnabout: (ctx, c, a) => {
    ctx.strokeStyle = c; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(50, 50, 28, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    ctx.beginPath(); ctx.arc(50, 50, 28, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke();
    ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(78, 34); ctx.lineTo(88, 50); ctx.lineTo(70, 48); ctx.closePath(); ctx.moveTo(22, 66); ctx.lineTo(12, 50); ctx.lineTo(30, 52); ctx.closePath(); ctx.fill();
    ctx.fillStyle = a; ctx.beginPath(); ctx.arc(50, 50, 10, 0, Math.PI * 2); ctx.fill();
  },
  'hex-of-ash': (ctx, c, a) => {
    ctx.fillStyle = c; ctx.beginPath();
    for (let point = 0; point < 10; point += 1) { const angle = -Math.PI / 2 + (point * Math.PI) / 5; const r = point % 2 ? 14 : 34; ctx.lineTo(50 + Math.cos(angle) * r, 52 + Math.sin(angle) * r); }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = a; ctx.beginPath(); ctx.arc(50, 52, 8, 0, Math.PI * 2); ctx.fill();
  },
  'hasten-the-sky': (ctx, c, a) => {
    ctx.fillStyle = a; ctx.beginPath(); ctx.arc(50, 50, 32, Math.PI / 2, Math.PI * 1.5); ctx.fill();
    ctx.fillStyle = c; ctx.beginPath(); ctx.arc(50, 50, 32, -Math.PI / 2, Math.PI / 2); ctx.fill();
    ctx.strokeStyle = '#1b130b'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(50, 50); ctx.lineTo(72, 26); ctx.stroke();
    ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(50, 50, 40, -1.2, 0.2); ctx.stroke();
  },
  'mirror-pool': (ctx, c, a) => {
    ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(50, 56, 36, 20, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = a; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(28, 52); ctx.lineTo(44, 46); ctx.moveTo(56, 62); ctx.lineTo(72, 56); ctx.stroke();
  },
  'briar-snare': (ctx, c, a) => {
    ctx.strokeStyle = c; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(50, 50, 28, 0, Math.PI * 2); ctx.moveTo(22, 50); ctx.lineTo(78, 50); ctx.stroke();
    ctx.fillStyle = a; ctx.beginPath();
    for (let thorn = 0; thorn < 12; thorn += 1) { const angle = (thorn / 12) * Math.PI * 2; ctx.moveTo(50 + Math.cos(angle) * 30, 50 + Math.sin(angle) * 30); ctx.lineTo(50 + Math.cos(angle + 0.15) * 42, 50 + Math.sin(angle + 0.15) * 42); ctx.lineTo(50 + Math.cos(angle + 0.3) * 30, 50 + Math.sin(angle + 0.3) * 30); }
    ctx.fill();
  },
  'owls-ambush': (ctx, c, a) => {
    ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(50, 56, 26, 30, 0, 0, Math.PI * 2); ctx.moveTo(28, 34); ctx.lineTo(34, 14); ctx.lineTo(44, 30); ctx.moveTo(72, 34); ctx.lineTo(66, 14); ctx.lineTo(56, 30); ctx.fill();
    ctx.fillStyle = a; ctx.beginPath(); ctx.arc(40, 46, 8, 0, Math.PI * 2); ctx.moveTo(68, 46); ctx.arc(60, 46, 8, 0, Math.PI * 2); ctx.fill();
  },
  tollbell: (ctx, c, a) => {
    ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(50, 16); ctx.quadraticCurveTo(26, 20, 26, 60); ctx.lineTo(18, 72); ctx.lineTo(82, 72); ctx.lineTo(74, 60); ctx.quadraticCurveTo(74, 20, 50, 16); ctx.fill();
    ctx.fillStyle = a; ctx.beginPath(); ctx.arc(50, 80, 8, 0, Math.PI * 2); ctx.fill();
  },
  'dawn-ward': (ctx, c, a) => {
    ctx.fillStyle = a; ctx.beginPath(); sunburst(ctx, 50, 62, 18, 9); ctx.arc(50, 62, 18, Math.PI, 0); ctx.fill();
    ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(50, 14); ctx.lineTo(78, 26); ctx.quadraticCurveTo(76, 64, 50, 86); ctx.quadraticCurveTo(24, 64, 22, 26); ctx.closePath(); ctx.globalAlpha = 0.8; ctx.fill(); ctx.globalAlpha = 1;
  },
};

export function drawEmblem(ctx, id, colour, accent) {
  const draw = DRAW[id];
  if (draw) draw(ctx, colour, accent);
}
