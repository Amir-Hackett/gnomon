// A strike made visible: a glowing arc from attacker to target, an impact burst where it lands and a
// big number over the target ("-7", "DESTROYED"). One strike shows at a time.
import { drawText } from '../view/heavy-type.js';

const GROW = 0.28;
const LIFE = 2.3;

function pointOn(strike, t) {
  const { from, to, bend } = strike;
  const u = 1 - t;
  return { x: u * u * from.x + 2 * u * t * bend.x + t * t * to.x, y: u * u * from.y + 2 * u * t * bend.y + t * t * to.y };
}

export function createStrikes() {
  let strike = null;

  /** `from`/`to` points, the attacker's kin `colour`, the `label` to float and its `labelColour`. */
  function start(from, to, colour, label, labelColour) {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const length = Math.hypot(dx, dy) || 1;
    const side = dx >= 0 ? 1 : -1;
    const bow = Math.max(100, length * 0.4);
    const bend = { x: (from.x + to.x) / 2 + (-dy / length) * bow * side, y: (from.y + to.y) / 2 + (dx / length) * bow * side };
    strike = { from, to, bend, colour, label, labelColour, age: 0 };
  }

  function update(dt) {
    if (!strike) return;
    strike.age += dt;
    if (strike.age >= LIFE) strike = null;
  }

  function drawArc(ctx, reach, fade) {
    const points = [];
    for (let step = 0; step <= 40; step += 1) points.push(pointOn(strike, (step / 40) * reach));
    const path = () => {
      ctx.beginPath();
      points.forEach((point, index) => (index ? ctx.lineTo(point.x, point.y) : ctx.moveTo(point.x, point.y)));
    };
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.globalAlpha = fade;
    ctx.shadowColor = strike.colour;
    ctx.shadowBlur = 30;
    ctx.strokeStyle = strike.colour;
    ctx.globalAlpha = fade * 0.45;
    ctx.lineWidth = 22;
    path();
    ctx.stroke();
    ctx.globalAlpha = fade;
    ctx.lineWidth = 9;
    path();
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#fffbe8';
    ctx.lineWidth = 3.5;
    path();
    ctx.stroke();
    const head = points[points.length - 1];
    ctx.fillStyle = '#fffbe8';
    ctx.shadowColor = strike.colour;
    ctx.shadowBlur = 24;
    ctx.beginPath();
    ctx.arc(head.x, head.y, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawBurst(ctx, since, fade) {
    const { to, colour } = strike;
    const p = Math.min(1, since / 0.9);
    ctx.save();
    ctx.globalAlpha = fade;
    const glow = ctx.createRadialGradient(to.x, to.y, 0, to.x, to.y, 120);
    glow.addColorStop(0, 'rgba(255, 250, 225, 0.95)');
    glow.addColorStop(0.25, colour);
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = glow;
    ctx.globalAlpha = fade * (1 - p * 0.55);
    ctx.beginPath();
    ctx.arc(to.x, to.y, 120, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fff3c4';
    ctx.lineCap = 'round';
    for (let ray = 0; ray < 12; ray += 1) {
      const angle = (ray / 12) * Math.PI * 2 + 0.2;
      const inner = 26 + p * 30;
      const outer = inner + (ray % 2 ? 34 : 58) * (1 - p * 0.4);
      ctx.lineWidth = ray % 2 ? 3 : 5;
      ctx.beginPath();
      ctx.moveTo(to.x + Math.cos(angle) * inner, to.y + Math.sin(angle) * inner);
      ctx.lineTo(to.x + Math.cos(angle) * outer, to.y + Math.sin(angle) * outer);
      ctx.stroke();
    }
    ctx.globalAlpha = fade * (1 - p);
    ctx.lineWidth = 7;
    ctx.strokeStyle = colour;
    ctx.beginPath();
    ctx.arc(to.x, to.y, 24 + p * 100, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawNumber(ctx, since, fade) {
    const { to, label, labelColour } = strike;
    const pop = since < 0.14 ? 0.5 + (since / 0.14) * 0.75 : Math.max(1, 1.25 - (since - 0.14) * 1.2);
    const long = label.length > 4;
    const size = Math.round((long ? 40 : 70) * pop);
    // a fallen target leaves its lane empty, so a word sits in it; a number rises above the target
    const inLane = label === 'DESTROYED' || label === 'BOTH FALL';
    const x = long ? Math.min(Math.max(to.x, 560), 880) : to.x;
    const y = inLane ? to.y + 10 : to.y - 70 - since * 12;
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.shadowColor = labelColour;
    ctx.shadowBlur = 26;
    drawText(ctx, label, x, y, { size, weight: 900, align: 'center', baseline: 'middle', colour: labelColour, outline: '#120a04', outlineWidth: 8 });
    ctx.restore();
  }

  function draw(ctx) {
    if (!strike) return;
    const reach = Math.min(1, strike.age / GROW);
    const fade = strike.age < LIFE - 0.6 ? 1 : (LIFE - strike.age) / 0.6;
    drawArc(ctx, reach, fade);
    if (reach < 1) return;
    const since = strike.age - GROW;
    drawBurst(ctx, since, fade);
    drawNumber(ctx, since, fade);
  }

  /** The strike in flight, for the light under its lane: where it runs, its colour and how faded it is. */
  function focus() {
    if (!strike) return null;
    return { from: strike.from, to: strike.to, colour: strike.colour, fade: strike.age < LIFE - 0.6 ? 1 : (LIFE - strike.age) / 0.6 };
  }

  return { start, update, draw, focus, clear: () => { strike = null; } };
}
