// An attack: the card lunges at its target and springs back, leaving a motion trail of fading
// ghosts behind it.

const LUNGE_SECONDS = 0.5;
const TRAIL_LENGTH = 7;

export function startLunge(sprite, toX, toY) {
  sprite.lunge = { t: 0, dx: (toX - sprite.x) * 0.72, dy: (toY - sprite.y) * 0.72 };
  sprite.trail = [];
}

/** Ease out to the target fast, back slower: the strike lands at ~35% of the lunge. */
function lungeShape(t) {
  const p = t / LUNGE_SECONDS;
  if (p < 0.35) return Math.sin((p / 0.35) * (Math.PI / 2)) ** 2;
  return 1 - (p - 0.35) / 0.65;
}

export function lungeOffset(sprite) {
  if (!sprite.lunge) return { x: 0, y: 0 };
  const amount = lungeShape(sprite.lunge.t);
  return { x: sprite.lunge.dx * amount, y: sprite.lunge.dy * amount };
}

export function stepLunge(sprite, dt) {
  if (!sprite.lunge) {
    if (sprite.trail.length) sprite.trail.shift();
    return;
  }
  sprite.lunge.t += dt;
  const offset = lungeOffset(sprite);
  sprite.trail.push({ x: sprite.x + offset.x, y: sprite.y + offset.y });
  if (sprite.trail.length > TRAIL_LENGTH) sprite.trail.shift();
  if (sprite.lunge.t >= LUNGE_SECONDS) sprite.lunge = null;
}

/** The trail as translucent streaks in the attacker's colour. */
export function drawTrail(ctx, sprite, w, h, colour) {
  sprite.trail.forEach((point, index) => {
    const alpha = ((index + 1) / (sprite.trail.length + 1)) * 0.35;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = colour;
    ctx.translate(point.x, point.y);
    ctx.rotate(sprite.rot);
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, h, 10);
    ctx.fill();
    ctx.restore();
  });
}
