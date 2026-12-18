// The forecast panel: each modifier on its own chip, then the result.
import { OUTCOME_BOTH, OUTCOME_DESTROYS, OUTCOME_FALLS } from '../rules/attack-forecast-with-every-modifier.js';
import { PALETTE } from './palette-brass-parchment-indigo.js';
import { drawText, measure, roundRect } from './heavy-type.js';

const CHIP_COLOURS = { SUN: PALETTE.sun, MOON: PALETTE.moon, SKYLESS: '#b8c2d4', BOND: '#5fe08f', GUARD: '#c8b08a', CURSE: '#ff6b5e', TWILIGHT: '#f59bd0', GLASS: '#ffd36b', WASH: '#a8e1ff' };

function chips(ctx, parts, x, y, maxX) {
  let cx = x;
  let cy = y;
  parts.forEach((part, index) => {
    const label = index === 0 ? `${part.value} ${part.label}` : `${part.value >= 0 ? '+' : ''}${part.value} ${part.label}`;
    const width = measure(ctx, label, 18, 900) + 14;
    if (cx + width > maxX) { cx = x; cy += 30; }
    roundRect(ctx, cx, cy, width, 26, 6);
    ctx.fillStyle = CHIP_COLOURS[part.label] ?? '#ddd';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#1b130b';
    ctx.stroke();
    drawText(ctx, label, cx + 7, cy + 20, { size: 18, weight: 900, colour: '#160e06' });
    cx += width + 5;
  });
  return cy + 30;
}

export function drawAttackForecastPanel(ctx, box, forecast, heading) {
  roundRect(ctx, box.x, box.y, box.w, box.h, 12);
  ctx.fillStyle = 'rgba(16, 12, 30, 0.88)';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = PALETTE.brass;
  ctx.stroke();
  drawText(ctx, heading, box.x + 12, box.y + 26, { size: 18, weight: 900, colour: PALETTE.brassLight, maxWidth: box.w - 24 });
  if (!forecast) {
    drawText(ctx, 'Point at a creature', box.x + 12, box.y + 62, { size: 18, weight: 800, colour: '#d8d4ea' });
    drawText(ctx, 'to see its attack.', box.x + 12, box.y + 86, { size: 18, weight: 800, colour: '#d8d4ea' });
    return;
  }
  let y = chips(ctx, forecast.attack.parts, box.x + 12, box.y + 38, box.x + box.w - 10);
  drawText(ctx, `= ${forecast.attack.total}`, box.x + 12, y + 18, { size: 22, weight: 900, colour: '#ffffff' });
  if (forecast.defend) {
    drawText(ctx, 'vs', box.x + 70, y + 18, { size: 18, weight: 900, colour: '#d8d4ea' });
    const total = `${forecast.defend.total}`;
    const parts = forecast.defend.parts.map((part, index) => (index === 0 ? `${part.value} ${part.label}` : `${part.value >= 0 ? '+' : ''}${part.value} ${part.label}`)).join(' ');
    drawText(ctx, `${parts} = ${total}`, box.x + 98, y + 18, { size: 18, weight: 900, colour: '#ffffff', maxWidth: box.w - 108 });
  } else {
    drawText(ctx, 'vs open lane', box.x + 70, y + 18, { size: 18, weight: 900, colour: '#d8d4ea' });
  }
  y += 30;
  const verdict = forecast.snared ? `${forecast.veilName.toUpperCase()}: IT FALLS` : forecast.defend ? forecast.outcome : `-${forecast.attack.total} VIGIL`;
  const colour = forecast.outcome === OUTCOME_DESTROYS ? PALETTE.good : forecast.outcome === OUTCOME_FALLS ? PALETTE.danger : forecast.outcome === OUTCOME_BOTH ? '#ffcf4a' : '#ff8a5e';
  const verdictY = Math.min(y + 24, box.y + box.h - 12);
  drawText(ctx, verdict, box.x + 12, verdictY, { size: 26, weight: 900, colour, outline: '#000', outlineWidth: 4, maxWidth: box.w - (forecast.veiled ? 190 : 24) });
  // a rival's veil is a fact the player can see (its kin, not its face), stated beside the verdict
  if (forecast.veiled) drawText(ctx, 'RIVAL VEIL HERE', box.x + box.w - 12, verdictY - 2, { size: 18, weight: 900, align: 'right', colour: '#b9b4ff' });
}
