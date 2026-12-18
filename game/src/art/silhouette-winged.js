// Winged creatures as bold silhouettes: hawk, heron, owl, raven, moth and bat. 100 x 100 box.

function wing(ctx, rootX, rootY, tipX, tipY, spread, feathers) {
  ctx.moveTo(rootX, rootY);
  ctx.quadraticCurveTo((rootX + tipX) / 2, tipY - spread, tipX, tipY);
  const step = 1 / feathers;
  for (let feather = 1; feather <= feathers; feather += 1) {
    const t = feather * step;
    const x = tipX + (rootX - tipX) * t;
    const y = tipY + (rootY + 10 - tipY) * t;
    ctx.lineTo(x - 3, y + 8);
    ctx.lineTo(x, y + 2);
  }
  ctx.closePath();
}

function bird(ctx, colour, accent, { neck = 0, legs = 0, beak = 10, wingsUp = true, tufts = false, crest = false, roundHead = false }) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(50, 58, 16, 22, 0.15, 0, Math.PI * 2);
  const headY = 32 - neck;
  if (neck) {
    ctx.moveTo(46, 44); ctx.quadraticCurveTo(40, 30, 50, headY + 4); ctx.lineTo(58, headY + 6); ctx.quadraticCurveTo(50, 34, 58, 46); ctx.closePath();
  }
  ctx.moveTo(62, headY);
  ctx.arc(52, headY, roundHead ? 14 : 10, 0, Math.PI * 2);
  ctx.moveTo(60, headY - 3); ctx.lineTo(62 + beak, headY + 2); ctx.lineTo(60, headY + 5); ctx.closePath();
  if (wingsUp) {
    wing(ctx, 42, 50, 6, 18, 6, 4);
    wing(ctx, 58, 50, 94, 18, 6, 4);
  } else {
    wing(ctx, 40, 46, 12, 76, -4, 3);
    wing(ctx, 60, 46, 88, 76, -4, 3);
  }
  ctx.moveTo(44, 76); ctx.lineTo(50, 92); ctx.lineTo(56, 76); ctx.closePath();
  if (tufts) {
    ctx.moveTo(42, headY - 6); ctx.lineTo(40, headY - 20); ctx.lineTo(48, headY - 10); ctx.closePath();
    ctx.moveTo(56, headY - 10); ctx.lineTo(64, headY - 20); ctx.lineTo(62, headY - 6); ctx.closePath();
  }
  if (crest) {
    ctx.moveTo(46, headY - 6); ctx.lineTo(30, headY - 14); ctx.lineTo(44, headY); ctx.closePath();
  }
  ctx.fill();
  if (legs) {
    ctx.strokeStyle = colour;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(46, 76); ctx.lineTo(44, 76 + legs);
    ctx.moveTo(54, 76); ctx.lineTo(56, 76 + legs);
    ctx.stroke();
  }
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(55, headY - 1, roundHead ? 4 : 2.6, 0, Math.PI * 2);
  if (roundHead) { ctx.moveTo(49, headY - 1); ctx.arc(46, headY - 1, 4, 0, Math.PI * 2); }
  ctx.fill();
}

function moth(ctx, colour, accent) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(28, 38, 24, 20, -0.5, 0, Math.PI * 2);
  ctx.moveTo(98, 38); ctx.ellipse(72, 38, 24, 20, 0.5, 0, Math.PI * 2);
  ctx.moveTo(52, 70); ctx.ellipse(34, 68, 17, 14, 0.4, 0, Math.PI * 2);
  ctx.moveTo(84, 70); ctx.ellipse(66, 68, 17, 14, -0.4, 0, Math.PI * 2);
  ctx.moveTo(57, 52); ctx.ellipse(50, 54, 7, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = colour;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(48, 30); ctx.quadraticCurveTo(40, 12, 30, 10);
  ctx.moveTo(52, 30); ctx.quadraticCurveTo(60, 12, 70, 10);
  ctx.stroke();
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(28, 38, 7, 0, Math.PI * 2);
  ctx.moveTo(79, 38); ctx.arc(72, 38, 7, 0, Math.PI * 2);
  ctx.fill();
}

function bat(ctx, colour, accent) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(50, 40);
  ctx.lineTo(4, 26);
  ctx.quadraticCurveTo(14, 44, 8, 60);
  ctx.quadraticCurveTo(20, 52, 26, 64);
  ctx.quadraticCurveTo(34, 54, 42, 66);
  ctx.lineTo(50, 74);
  ctx.lineTo(58, 66);
  ctx.quadraticCurveTo(66, 54, 74, 64);
  ctx.quadraticCurveTo(80, 52, 92, 60);
  ctx.quadraticCurveTo(86, 44, 96, 26);
  ctx.closePath();
  ctx.moveTo(60, 44); ctx.ellipse(50, 46, 10, 16, 0, 0, Math.PI * 2);
  ctx.moveTo(42, 34); ctx.lineTo(40, 18); ctx.lineTo(48, 30); ctx.closePath();
  ctx.moveTo(52, 30); ctx.lineTo(60, 18); ctx.lineTo(58, 34); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(46, 38, 2.6, 0, Math.PI * 2);
  ctx.moveTo(56.6, 38); ctx.arc(54, 38, 2.6, 0, Math.PI * 2);
  ctx.fill();
}

export const WINGED_BODIES = ['hawk', 'heron', 'owl', 'raven', 'moth', 'bat'];

export function drawWinged(ctx, body, colour, accent) {
  if (body === 'moth') return moth(ctx, colour, accent);
  if (body === 'bat') return bat(ctx, colour, accent);
  if (body === 'hawk') return bird(ctx, colour, accent, { beak: 8, wingsUp: true, crest: true });
  if (body === 'heron') return bird(ctx, colour, accent, { neck: 14, legs: 8, beak: 22, wingsUp: false, crest: true });
  if (body === 'owl') return bird(ctx, colour, accent, { beak: 3, wingsUp: false, tufts: true, roundHead: true });
  return bird(ctx, colour, accent, { beak: 14, wingsUp: true });
}
