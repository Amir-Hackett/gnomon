// The banner across the top of the table: the game's name, the one-line hook, and a thin strip of
// real totals counted from the card catalogue and the rival ladder (never typed by hand).
import { CARDS, PLAYABLE_CARD_IDS } from '../rules/card-catalogue.js';
import { KIN_ORDER } from '../rules/kins-colour-and-shape.js';
import { RIVALS } from '../rules/rival-ladder.js';
import { drawJourneyProgress } from './draw-journey-progress.js';
import { PALETTE } from './palette-brass-parchment-indigo.js';
import { drawText, measure } from './heavy-type.js';
import { HEADER_H } from './table-layout.js';

export const HOOK_LINE = 'THE SKY TURNS EVERY ROUND. SO DOES EVERY CARD.';

export function countTotals() {
  const playable = PLAYABLE_CARD_IDS.map((id) => CARDS[id]);
  return {
    cards: playable.length,
    kins: KIN_ORDER.length,
    rivals: RIVALS.length,
    veils: playable.filter((card) => card.type === 'veil').length,
    tricks: playable.filter((card) => card.type === 'trick').length,
  };
}

/** The top bar: name and hook on the first line; a thin strip of real totals and the rival faced on the second. */
export function drawHookBanner(ctx, width, journey = null) {
  const grad = ctx.createLinearGradient(0, 0, 0, HEADER_H);
  grad.addColorStop(0, '#2a1d0c');
  grad.addColorStop(1, '#140d05');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, HEADER_H);
  ctx.fillStyle = '#3a2a12';
  ctx.fillRect(0, HEADER_H - 22, width, 22);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(0, HEADER_H - 2, width, 2);
  drawText(ctx, 'GNOMON', 16, 32, { size: 30, weight: 700, colour: PALETTE.brassLight, serif: true });
  drawText(ctx, HOOK_LINE, 180, 31, { size: 24, weight: 900, colour: '#ffffff' });
  drawJourneyProgress(ctx, journey, width - 18, 21);
  const totals = countTotals();
  const strip = `${totals.cards} CARDS · ${totals.kins} KINS · ${totals.rivals} RIVALS · ${totals.veils} VEILS · ${totals.tricks} TRICKS`;
  drawText(ctx, strip, 16, HEADER_H - 6, { size: 15, weight: 900, colour: PALETTE.brassLight });
  if (journey?.duel) {
    const rival = journey.duel.rival;
    const facing = `${rival.title}: ${rival.name.toUpperCase()}`;
    drawText(ctx, facing, width - 16 - measure(ctx, facing, 15, 900), HEADER_H - 6, { size: 15, weight: 900, colour: '#ffd0c8' });
  }
}
