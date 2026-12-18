// The banner across the top of the table: the game's name, the one-line hook, and a thin strip of
// real totals counted from the card catalogue and the rival ladder (never typed by hand).
import { CARDS, PLAYABLE_CARD_IDS } from '../rules/card-catalogue.js';
import { KIN_ORDER } from '../rules/kins-colour-and-shape.js';
import { RIVALS } from '../rules/rival-ladder.js';
import { drawKinSigil } from '../art/kin-sigil-shapes.js';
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

export function drawHookBanner(ctx, width) {
  const grad = ctx.createLinearGradient(0, 0, 0, HEADER_H);
  grad.addColorStop(0, '#2a1d0c');
  grad.addColorStop(1, '#140d05');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, HEADER_H);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(0, HEADER_H - 3, width, 3);
  drawText(ctx, 'GNOMON', 16, 33, { size: 30, weight: 700, colour: PALETTE.brassLight, serif: true });
  drawText(ctx, HOOK_LINE, 178, 32, { size: 23, weight: 900, colour: '#ffffff' });
  const totals = countTotals();
  const strip = `${totals.cards} CARDS · ${totals.kins} KINS · ${totals.rivals} RIVALS · ${totals.veils} VEILS`;
  const stripWidth = measure(ctx, strip, 16, 900);
  const sx = width - 14 - stripWidth;
  drawText(ctx, strip, sx, 30, { size: 16, weight: 900, colour: PALETTE.brassLight });
}
