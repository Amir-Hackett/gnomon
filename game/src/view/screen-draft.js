// Between duels: the fallen rival, a choice of three new cards for the deck, and who waits next.
import { rivalAt } from '../rules/rival-ladder.js';
import { drawRivalPortrait } from '../art/rival-portraits.js';
import { CARD } from './table-layout.js';
import { drawTableSplit } from './draw-table-split-by-day-and-night.js';
import { drawCardFace } from './draw-card-face.js';
import { drawButton } from './draw-buttons.js';
import { drawText, roundRect } from './heavy-type.js';
import { drawHookBanner } from './draw-hook-banner.js';
import { PALETTE } from './palette-brass-parchment-indigo.js';

export const SKIP_BUTTON = { x: 540, y: 690, w: 200, h: 56 };
export const DRAFT_SCALE = 1.55;

export function draftCardCentre(index) {
  return { x: 640 + (index - 1) * 230, y: 420 };
}

export function drawDraftScreen(ctx, app) {
  const journey = app.journey;
  drawTableSplit(ctx, 0.5, app.time);
  drawHookBanner(ctx, 1280, journey);
  const fallen = rivalAt(journey.rung);
  const next = rivalAt(journey.rung + 1);
  drawText(ctx, `${fallen.name.toUpperCase()} FALLS`, 640, 112, { size: 44, weight: 900, align: 'center', colour: '#ffffff', outline: '#22180f', outlineWidth: 8 });
  drawText(ctx, 'CHOOSE A CARD FOR YOUR DECK', 640, 160, { size: 26, weight: 900, align: 'center', colour: PALETTE.brassLight, outline: '#22180f', outlineWidth: 6 });
  app.draftOffer.forEach((id, index) => {
    const at = draftCardCentre(index);
    const hovered = app.ui.hoverDraft === index;
    ctx.save();
    ctx.translate(at.x, at.y - (hovered ? 14 : 0));
    ctx.scale(DRAFT_SCALE, DRAFT_SCALE);
    drawCardFace(ctx, id, CARD.w, CARD.h, { glow: hovered ? '#ffe27a' : null });
    ctx.restore();
  });
  roundRect(ctx, 300, 580, 680, 84, 14);
  ctx.fillStyle = 'rgba(20, 13, 5, 0.85)';
  ctx.fill();
  drawRivalPortrait(ctx, next, 350, 622, 32);
  drawText(ctx, `NEXT: ${next.name.toUpperCase()}`, 396, 614, { size: 22, weight: 900, colour: '#ffffff' });
  drawText(ctx, next.teaches, 396, 642, { size: 18, weight: 800, colour: PALETTE.brassLight });
  drawButton(ctx, SKIP_BUTTON, 'SKIP', { size: 22 });
}
