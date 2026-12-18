// Where the player stands in the journey, for the top bar: "DUEL 3 OF 4" and the ladder of rival
// portraits, beaten ones crossed off, the current one ringed.
import { RIVALS } from '../rules/rival-ladder.js';
import { drawRivalPortrait } from '../art/rival-portraits.js';
import { PALETTE } from './palette-brass-parchment-indigo.js';
import { drawText } from './heavy-type.js';

export function drawJourneyProgress(ctx, journey, right, y) {
  if (!journey) return;
  const finished = journey.status === 'won';
  const current = Math.min(journey.rung, RIVALS.length - 1);
  const r = 13;
  const gap = 32;
  const firstX = right - r - (RIVALS.length - 1) * gap;
  drawText(ctx, `DUEL ${current + 1} OF ${RIVALS.length}`, firstX - r - 12, y + 7, { size: 20, weight: 900, align: 'right', colour: '#ffffff' });
  RIVALS.forEach((rival, index) => {
    const x = firstX + index * gap;
    const beaten = index < current || (finished && index === current) || (index === current && journey.status === 'draft');
    drawRivalPortrait(ctx, rival, x, y, r);
    if (index === current && !beaten) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x, y, r + 4, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (beaten) {
      ctx.strokeStyle = PALETTE.good;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x - 7, y);
      ctx.lineTo(x - 2, y + 6);
      ctx.lineTo(x + 8, y - 7);
      ctx.stroke();
    }
  });
}
