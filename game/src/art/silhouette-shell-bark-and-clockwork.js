// Armoured, rooted and built creatures as bold silhouettes: crab, tortoise, the walking tree,
// and the Stillwright's clockwork sentinel and colossus. 100 x 100 box.

function crab(ctx, colour, accent) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(50, 62, 26, 15, 0, 0, Math.PI * 2);
  for (const side of [-1, 1]) {
    // claws
    ctx.moveTo(50 + side * 18, 52);
    ctx.lineTo(50 + side * 30, 30);
    ctx.lineTo(50 + side * 40, 18);
    ctx.lineTo(50 + side * 46, 30);
    ctx.lineTo(50 + side * 36, 30);
    ctx.lineTo(50 + side * 40, 40);
    ctx.lineTo(50 + side * 26, 56);
    ctx.closePath();
    for (let leg = 0; leg < 3; leg += 1) {
      ctx.moveTo(50 + side * (18 + leg * 4), 66);
      ctx.lineTo(50 + side * (34 + leg * 6), 80 + leg * 3);
      ctx.lineTo(50 + side * (30 + leg * 6), 82 + leg * 3);
      ctx.lineTo(50 + side * (14 + leg * 4), 70);
      ctx.closePath();
    }
  }
  ctx.fill();
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(44, 52, 3, 0, Math.PI * 2);
  ctx.moveTo(59, 52); ctx.arc(56, 52, 3, 0, Math.PI * 2);
  ctx.fill();
}

function tortoise(ctx, colour, accent) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(14, 68);
  ctx.quadraticCurveTo(20, 26, 52, 26);
  ctx.quadraticCurveTo(84, 26, 86, 68);
  ctx.closePath();
  ctx.moveTo(94, 58); ctx.ellipse(86, 58, 9, 8, 0, 0, Math.PI * 2);
  for (const x of [24, 40, 62, 76]) { ctx.moveTo(x - 6, 66); ctx.lineTo(x + 6, 66); ctx.lineTo(x + 5, 82); ctx.lineTo(x - 5, 82); ctx.closePath(); }
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(30, 44); ctx.lineTo(44, 36); ctx.lineTo(60, 36); ctx.lineTo(72, 46); ctx.lineTo(60, 56); ctx.lineTo(42, 56); ctx.closePath();
  ctx.stroke();
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(89, 56, 2.4, 0, Math.PI * 2);
  ctx.fill();
}

function treant(ctx, colour, accent) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(38, 92); ctx.lineTo(42, 46); ctx.lineTo(58, 46); ctx.lineTo(62, 92); ctx.lineTo(54, 84); ctx.lineTo(50, 92); ctx.lineTo(46, 84); ctx.closePath();
  // crown of leaves as overlapping lobes
  for (const [x, y, r] of [[50, 28, 20], [30, 36, 15], [70, 36, 15], [40, 18, 13], [62, 18, 13]]) {
    ctx.moveTo(x + r, y);
    ctx.arc(x, y, r, 0, Math.PI * 2);
  }
  // branch arms
  ctx.moveTo(44, 58); ctx.lineTo(18, 56); ctx.lineTo(12, 46); ctx.lineTo(20, 52); ctx.lineTo(44, 52); ctx.closePath();
  ctx.moveTo(56, 58); ctx.lineTo(82, 60); ctx.lineTo(90, 50); ctx.lineTo(80, 54); ctx.lineTo(56, 52); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(45, 56, 3, 0, Math.PI * 2);
  ctx.moveTo(58, 56); ctx.arc(55, 56, 3, 0, Math.PI * 2);
  ctx.moveTo(44, 66); ctx.lineTo(56, 66); ctx.lineTo(50, 70); ctx.closePath();
  ctx.fill();
}

function gear(ctx, x, y, r, teeth) {
  for (let tooth = 0; tooth < teeth * 2; tooth += 1) {
    const angle = (tooth / (teeth * 2)) * Math.PI * 2;
    const radius = tooth % 2 ? r : r * 1.22;
    const px = x + Math.cos(angle) * radius;
    const py = y + Math.sin(angle) * radius;
    if (tooth === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function sentinel(ctx, colour, accent) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.rect(36, 30, 28, 40);
  ctx.rect(40, 14, 20, 16);
  ctx.moveTo(36, 34); ctx.lineTo(16, 70); ctx.lineTo(24, 72); ctx.lineTo(38, 46); ctx.closePath();
  ctx.moveTo(64, 34); ctx.lineTo(84, 70); ctx.lineTo(76, 72); ctx.lineTo(62, 46); ctx.closePath();
  ctx.rect(38, 70, 9, 22);
  ctx.rect(53, 70, 9, 22);
  ctx.fill();
  ctx.fillStyle = accent;
  ctx.beginPath();
  gear(ctx, 50, 48, 9, 8);
  ctx.rect(44, 19, 12, 4);
  ctx.fill();
  // the pendulum it carries
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(20, 70); ctx.lineTo(20, 86);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(20, 88, 5, 0, Math.PI * 2);
  ctx.fill();
}

function colossus(ctx, colour, accent) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  gear(ctx, 50, 46, 26, 10);
  ctx.rect(42, 8, 16, 14);
  ctx.moveTo(26, 40); ctx.lineTo(6, 60); ctx.lineTo(12, 82); ctx.lineTo(22, 80); ctx.lineTo(18, 64); ctx.lineTo(32, 54); ctx.closePath();
  ctx.moveTo(74, 40); ctx.lineTo(94, 60); ctx.lineTo(88, 82); ctx.lineTo(78, 80); ctx.lineTo(82, 64); ctx.lineTo(68, 54); ctx.closePath();
  ctx.rect(32, 70, 13, 24);
  ctx.rect(55, 70, 13, 24);
  ctx.fill();
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(50, 46, 10, 0, Math.PI * 2);
  ctx.rect(45, 13, 10, 4);
  ctx.fill();
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(50, 46, 4, 0, Math.PI * 2);
  ctx.fill();
}

export const SHELL_BARK_CLOCKWORK_BODIES = ['crab', 'tortoise', 'treant', 'sentinel', 'colossus'];

export function drawShellBarkOrClockwork(ctx, body, colour, accent) {
  if (body === 'crab') crab(ctx, colour, accent);
  else if (body === 'tortoise') tortoise(ctx, colour, accent);
  else if (body === 'treant') treant(ctx, colour, accent);
  else if (body === 'sentinel') sentinel(ctx, colour, accent);
  else colossus(ctx, colour, accent);
}
