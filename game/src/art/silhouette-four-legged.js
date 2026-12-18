// Four-legged creatures as bold silhouettes, built from one body plan and a few features: ears,
// horns, antlers, tusks, a tail. Drawn into a 100 x 100 box, filled in one colour.

function ellipse(ctx, x, y, rx, ry, rot = 0) {
  ctx.moveTo(x + rx * Math.cos(rot), y + rx * Math.sin(rot));
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
}

function leg(ctx, x, top, bottom, width) {
  ctx.moveTo(x - width / 2, top);
  ctx.lineTo(x + width / 2, top);
  ctx.lineTo(x + width * 0.35, bottom);
  ctx.lineTo(x - width * 0.45, bottom);
  ctx.closePath();
}

const PLANS = {
  fox: { body: [48, 58, 26, 12], legs: 16, legW: 6, head: [76, 44, 11], snout: 12, ears: 'pointed', tail: 'bushy' },
  boar: { body: [48, 56, 30, 17], legs: 12, legW: 9, head: [78, 56, 14], snout: 9, ears: 'small', tail: 'thin', tusks: true, bristles: true },
  ram: { body: [48, 54, 27, 16], legs: 17, legW: 7, head: [77, 42, 11], snout: 7, ears: 'small', tail: 'stub', horns: 'curl' },
  stag: { body: [48, 54, 26, 13], legs: 22, legW: 5, head: [76, 36, 10], snout: 9, ears: 'pointed', tail: 'stub', horns: 'antlers' },
  hog: { body: [48, 60, 28, 16], legs: 10, legW: 8, head: [76, 60, 12], snout: 8, ears: 'small', tail: 'thin', spikes: true },
  bear: { body: [48, 54, 31, 20], legs: 14, legW: 12, head: [80, 46, 14], snout: 7, ears: 'round', tail: 'stub', hump: true },
  hound: { body: [48, 54, 25, 12], legs: 20, legW: 6, head: [77, 38, 11], snout: 11, ears: 'pointed', tail: 'thin', gears: true },
  newt: { body: [50, 66, 26, 8], legs: 7, legW: 6, head: [80, 64, 9], snout: 7, ears: 'none', tail: 'long', spots: true },
};

export const FOUR_LEGGED_BODIES = Object.keys(PLANS);

export function drawFourLegged(ctx, body, colour, accent) {
  const plan = PLANS[body];
  const [bx, by, brx, bry] = plan.body;
  const [hx, hy, hr] = plan.head;
  ctx.fillStyle = colour;
  ctx.beginPath();
  ellipse(ctx, bx, by, brx, bry);
  if (plan.hump) ellipse(ctx, bx + 6, by - bry * 0.6, brx * 0.6, bry * 0.7);
  const legTop = by + bry * 0.4;
  const legBottom = by + bry + plan.legs;
  for (const offset of [-0.7, -0.4, 0.45, 0.72]) leg(ctx, bx + brx * offset, legTop, legBottom, plan.legW);
  // neck and head
  ctx.moveTo(bx + brx * 0.55, by - bry * 0.6);
  ctx.lineTo(hx - hr * 0.3, hy - hr * 0.7);
  ctx.lineTo(hx + hr * 0.2, hy + hr * 0.8);
  ctx.lineTo(bx + brx * 0.8, by + bry * 0.3);
  ctx.closePath();
  ellipse(ctx, hx, hy, hr, hr * 0.85);
  // snout
  ctx.moveTo(hx + hr * 0.4, hy - hr * 0.5);
  ctx.lineTo(hx + hr + plan.snout, hy + hr * 0.1);
  ctx.lineTo(hx + hr * 0.3, hy + hr * 0.75);
  ctx.closePath();
  // ears
  if (plan.ears === 'pointed') {
    ctx.moveTo(hx - hr * 0.6, hy - hr * 0.5); ctx.lineTo(hx - hr * 0.5, hy - hr * 2.1); ctx.lineTo(hx + hr * 0.1, hy - hr * 0.7); ctx.closePath();
    ctx.moveTo(hx - hr * 0.1, hy - hr * 0.6); ctx.lineTo(hx + hr * 0.2, hy - hr * 2.0); ctx.lineTo(hx + hr * 0.6, hy - hr * 0.5); ctx.closePath();
  } else if (plan.ears === 'round') {
    ellipse(ctx, hx - hr * 0.5, hy - hr * 0.85, hr * 0.38, hr * 0.38);
    ellipse(ctx, hx + hr * 0.25, hy - hr * 0.95, hr * 0.38, hr * 0.38);
  } else if (plan.ears === 'small') {
    ctx.moveTo(hx - hr * 0.5, hy - hr * 0.6); ctx.lineTo(hx - hr * 0.7, hy - hr * 1.5); ctx.lineTo(hx, hy - hr * 0.8); ctx.closePath();
  }
  // tail
  if (plan.tail === 'bushy') {
    ctx.moveTo(bx - brx * 0.85, by - bry * 0.3);
    ctx.quadraticCurveTo(bx - brx * 1.9, by - bry * 2.2, bx - brx * 1.55, by + bry * 0.6);
    ctx.quadraticCurveTo(bx - brx * 1.2, by + bry * 0.2, bx - brx * 0.8, by + bry * 0.3);
    ctx.closePath();
  } else if (plan.tail === 'thin') {
    ctx.moveTo(bx - brx * 0.9, by - bry * 0.4);
    ctx.quadraticCurveTo(bx - brx * 1.5, by - bry * 1.2, bx - brx * 1.35, by + bry * 0.2);
    ctx.lineTo(bx - brx * 1.25, by + bry * 0.2);
    ctx.quadraticCurveTo(bx - brx * 1.3, by - bry * 0.7, bx - brx * 0.9, by - bry * 0.1);
    ctx.closePath();
  } else if (plan.tail === 'long') {
    ctx.moveTo(bx - brx * 0.8, by - bry * 0.5);
    ctx.quadraticCurveTo(bx - brx * 1.6, by - bry * 0.2, bx - brx * 1.8, by - bry * 2.4);
    ctx.quadraticCurveTo(bx - brx * 1.4, by + bry * 0.6, bx - brx * 0.8, by + bry * 0.5);
    ctx.closePath();
  } else ellipse(ctx, bx - brx * 0.95, by - bry * 0.4, 5, 4);
  if (plan.bristles || plan.spikes) {
    const count = plan.spikes ? 7 : 5;
    for (let spike = 0; spike < count; spike += 1) {
      const sx = bx - brx * 0.7 + (spike * brx * 1.4) / (count - 1);
      const sy = by - bry * 0.85 + Math.abs(spike - (count - 1) / 2) * 1.6;
      ctx.moveTo(sx - 4, sy + 4); ctx.lineTo(sx + 1, sy - (plan.spikes ? 14 : 9)); ctx.lineTo(sx + 5, sy + 4); ctx.closePath();
    }
  }
  ctx.fill();

  // horns, antlers and tusks in the accent colour, so they read against the body
  ctx.strokeStyle = accent;
  ctx.lineCap = 'round';
  if (plan.horns === 'curl') {
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(hx - hr * 0.2, hy - hr * 0.2, hr * 1.0, Math.PI * 1.05, Math.PI * 2.2);
    ctx.stroke();
  } else if (plan.horns === 'antlers') {
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    for (const side of [-1, 1]) {
      const rootX = hx + side * hr * 0.3;
      ctx.moveTo(rootX, hy - hr * 0.7);
      ctx.lineTo(rootX + side * 6, hy - hr * 3.4);
      ctx.moveTo(rootX + side * 2, hy - hr * 1.6);
      ctx.lineTo(rootX + side * 13, hy - hr * 2.4);
      ctx.moveTo(rootX + side * 4, hy - hr * 2.5);
      ctx.lineTo(rootX - side * 6, hy - hr * 3.3);
      ctx.moveTo(rootX + side * 5, hy - hr * 2.9);
      ctx.lineTo(rootX + side * 15, hy - hr * 3.6);
    }
    ctx.stroke();
  }
  if (plan.tusks) {
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(hx + hr * 0.9, hy + hr * 0.4);
    ctx.quadraticCurveTo(hx + hr * 1.6, hy + hr * 0.3, hx + hr * 1.5, hy - hr * 0.5);
    ctx.stroke();
  }
  ctx.fillStyle = accent;
  ctx.beginPath();
  ellipse(ctx, hx + hr * 0.2, hy - hr * 0.15, 2.6, 2.6);
  if (plan.spots) for (let spot = 0; spot < 4; spot += 1) ellipse(ctx, bx - 14 + spot * 9, by - 2 + (spot % 2) * 3, 2.5, 2.5);
  if (plan.gears) {
    ctx.moveTo(bx + 7, by);
    ctx.arc(bx, by, 7, 0, Math.PI * 2);
  }
  ctx.fill();
}
