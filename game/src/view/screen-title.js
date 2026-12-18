// The title doubles as a catalogue: name, dial, hook, a fan of real cards, kins, rivals, totals.
import { KINS, KIN_ORDER } from '../rules/kins-colour-and-shape.js';
import { RIVALS } from '../rules/rival-ladder.js';
import { drawKinSigil } from '../art/kin-sigil-shapes.js';
import { drawDuelistPortrait } from '../art/draw-duelist-portraits.js';
import { HAND } from './table-layout.js';
import { drawTable } from './draw-table.js';
import { drawSkyDial, stepAngle } from './draw-sky-dial.js';
import { drawCardFace } from './draw-card-face.js';
import { drawButton } from './draw-buttons.js';
import { drawText, roundRect } from './heavy-type.js';
import { HOOK_LINE, countTotals } from './draw-hook-banner.js';
import { PALETTE } from './palette-brass-parchment-indigo.js';

export const BEGIN_BUTTON = { x: 490, y: 706, w: 300, h: 60 };
const SHOWCASE = ['ember-fox', 'tide-heron', 'gloam-stag', 'old-gnarl', 'umbral-wyrm'];

export function drawTitleScreen(ctx, app) {
  const t = app.time;
  const step = Math.floor(t / 2.2) % 4;
  drawTable(ctx, step >= 2 ? 0.8 : 0.2, t, { x: 640, y: 300 }, 0);
  // the hand rests between the steps' words, so no label hides under it
  const hand = stepAngle(step) - 0.42 + Math.sin(t * 1.3) * 0.04;
  drawSkyDial(ctx, 640, 284, 112, hand, step, 0);

  drawText(ctx, 'GNOMON', 640, 120, { size: 104, weight: 700, align: 'center', colour: PALETTE.brassLight, outline: '#22180f', outlineWidth: 10, serif: true });
  roundRect(ctx, 190, 414, 900, 52, 12);
  ctx.fillStyle = 'rgba(20, 13, 5, 0.86)';
  ctx.fill();
  drawText(ctx, HOOK_LINE, 640, 449, { size: 28, weight: 900, align: 'center', colour: '#ffffff' });

  // a fan of five cards, one from each sky kin and a great one
  SHOWCASE.forEach((id, index) => {
    const offset = index - 2;
    ctx.save();
    ctx.translate(640 + offset * 120, 598 + offset * offset * 6);
    ctx.rotate(offset * 0.07);
    ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 6;
    drawCardFace(ctx, id, HAND.w * 0.95, HAND.h * 0.95, { night: offset > 0 });
    ctx.restore();
  });

  // the kins: colour and shape
  drawText(ctx, 'FIVE KINS', 40, 176, { size: 20, weight: 900, colour: '#ffffff' });
  KIN_ORDER.forEach((kinId, index) => {
    const y = 210 + index * 44;
    drawKinSigil(ctx, kinId, 56, y, 14);
    drawText(ctx, KINS[kinId].name, 80, y + 7, { size: 20, weight: 900, colour: '#ffffff' });
    drawText(ctx, KINS[kinId].motto, 172, y + 7, { size: 18, weight: 800, colour: PALETTE.brassLight });
  });

  // the ladder of rivals
  drawText(ctx, 'FOUR RIVALS', 990, 176, { size: 20, weight: 900, colour: '#ffffff' });
  RIVALS.forEach((rival, index) => {
    const y = 214 + index * 52;
    drawDuelistPortrait(ctx, rival.id, 988, y - 24, 36, 47);
    drawText(ctx, `${index + 1}. ${rival.name.toUpperCase()}`, 1034, y + 7, { size: 18, weight: 900, colour: index === 3 ? '#ffd166' : '#ffffff', maxWidth: 228 });
  });
  drawText(ctx, 'The last one breaks the sky.', 990, 400, { size: 18, weight: 800, colour: '#ffd166' });

  const totals = countTotals();
  drawText(ctx, `${totals.cards} CARDS · ${totals.kins} KINS · ${totals.rivals} RIVALS · ${totals.veils} VEILS · ${totals.tricks} TRICKS`, 640, 494, { size: 18, weight: 900, align: 'center', colour: PALETTE.brassLight, outline: '#22180f', outlineWidth: 5 });
  drawButton(ctx, BEGIN_BUTTON, 'BEGIN THE JOURNEY', { hot: Math.sin(t * 3) > 0, size: 24 });
  drawText(ctx, 'Click or press Space', 640, 790, { size: 18, weight: 800, align: 'center', colour: '#ffffff', outline: '#1b130b', outlineWidth: 4 });
}
