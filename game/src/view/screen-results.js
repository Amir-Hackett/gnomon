// The end of the journey, over the final table: a win lands with a flourish of light, a loss
// drains it; then big tiles total the run, and a button starts again.
import { RIVALS } from '../rules/rival-ladder.js';
import { drawWinFlourish, drawLossDrain, flourishScale } from '../feel/win-lands-with-a-flourish.js';
import { drawDuelScreen } from './screen-duel.js';
import { drawButton } from './draw-buttons.js';
import { drawText, roundRect } from './heavy-type.js';
import { PALETTE } from './palette-brass-parchment-indigo.js';

export const AGAIN_BUTTON = { x: 500, y: 652, w: 280, h: 64 };

function tile(ctx, x, y, w, h, value, label, colour) {
  roundRect(ctx, x, y, w, h, 14);
  ctx.fillStyle = 'rgba(18, 12, 34, 0.92)';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = colour;
  ctx.stroke();
  drawText(ctx, String(value), x + w / 2, y + 62, { size: 54, weight: 900, align: 'center', colour: '#ffffff' });
  drawText(ctx, label, x + w / 2, y + h - 16, { size: 17, weight: 900, align: 'center', colour, maxWidth: w - 12 });
}

export function drawResultsScreen(ctx, app) {
  const won = app.journey.status === 'won';
  const t = app.resultTime;
  drawDuelScreen(ctx, app);
  ctx.fillStyle = won ? 'rgba(30, 18, 4, 0.45)' : 'rgba(40, 4, 10, 0.32)';
  ctx.fillRect(0, 44, 1280, 756);
  if (won) drawWinFlourish(ctx, 640, 250, t);
  else drawLossDrain(ctx, 640, 250, t);

  const scale = won ? flourishScale(t) : Math.min(1, 0.6 + t * 0.4);
  ctx.save();
  ctx.translate(640, 196);
  ctx.scale(scale, scale);
  drawText(ctx, won ? 'VICTORY' : 'DEFEAT', 0, 0, { size: 112, weight: 900, align: 'center', baseline: 'middle', colour: won ? '#ffd23f' : '#ff5a4e', outline: '#1b0f02', outlineWidth: 12 });
  ctx.restore();
  const rival = app.duel.rival;
  const subtitle = won ? 'EVERY RIVAL FALLS. THE SKY IS YOURS.' : `${rival.name.toUpperCase()} OUTLASTS YOUR VIGIL`;
  drawText(ctx, subtitle, 640, 290, { size: 28, weight: 900, align: 'center', colour: '#ffffff', outline: '#1b0f02', outlineWidth: 7 });

  const totals = app.journey.totals;
  const tiles = [
    [`${totals.duelsWon}/${RIVALS.length}`, 'RIVALS BEATEN', PALETTE.brassLight],
    [totals.damageDealt, 'VIGIL STRUCK', '#ff8a5e'],
    [totals.woken, 'CREATURES WOKEN', '#5fe08f'],
    [totals.destroyed, 'FOES DESTROYED', '#ff6b5e'],
    [totals.veilsSprung, 'VEILS SPRUNG', '#c9a6ff'],
    [totals.skyTurns, 'SKY TURNS', PALETTE.moon],
  ];
  const w = 184;
  const gap = 14;
  const startX = 640 - (tiles.length * w + (tiles.length - 1) * gap) / 2;
  tiles.forEach(([value, label, colour], index) => {
    const appear = Math.min(1, Math.max(0, (t - 0.5 - index * 0.12) * 4));
    ctx.save();
    ctx.globalAlpha = appear;
    tile(ctx, startX + index * (w + gap), 330 + (1 - appear) * 30, w, 110, value, label, colour);
    ctx.restore();
  });
  drawButton(ctx, AGAIN_BUTTON, 'NEW JOURNEY', { hot: true });
}
