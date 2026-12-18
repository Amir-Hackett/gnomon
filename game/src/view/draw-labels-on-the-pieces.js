// Numbers on the pieces: on the top edge of each ready creature of yours, what its strike would be
// now ("9 vs 6" green, "-7" on an open lane), and a HIDDEN tag under a rival veil.
import { forecastAttack, OUTCOME_DESTROYS, OUTCOME_FALLS, OUTCOME_VIGIL } from '../rules/attack-forecast-with-every-modifier.js';
import { canAttack } from '../rules/resolve-an-attack.js';
import { CARD, laneCentre, veilCentre } from './table-layout.js';
import { PALETTE } from './palette-brass-parchment-indigo.js';
import { drawText, measure, roundRect } from './heavy-type.js';

function pill(ctx, text, x, y, fill, ink, size = 15) {
  const width = measure(ctx, text, size, 900) + 14;
  roundRect(ctx, x - width / 2, y - size * 0.8, width, size * 1.6, 7);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#120a04';
  ctx.stroke();
  drawText(ctx, text, x, y + 1, { size, weight: 900, align: 'center', baseline: 'middle', colour: ink });
}

export function drawPieceLabels(ctx, app) {
  const duel = app.duel;
  if (duel.turn === 'player') {
    for (let lane = 0; lane < 3; lane += 1) {
      if (!canAttack(duel, 'player', lane)) continue;
      const forecast = forecastAttack(duel, 'player', lane);
      const at = laneCentre('player', lane);
      const words = forecast.outcome === OUTCOME_VIGIL ? `-${forecast.attack.total}` : forecast.short;
      const fill = forecast.outcome === OUTCOME_FALLS ? '#5b6078' : forecast.outcome === OUTCOME_DESTROYS || forecast.outcome === OUTCOME_VIGIL ? PALETTE.good : '#ffcf4a';
      pill(ctx, words, at.x, at.y - CARD.h / 2 + 1, fill, forecast.outcome === OUTCOME_FALLS ? '#ffffff' : '#0d2414', 16);
    }
  }
  for (let lane = 0; lane < 3; lane += 1) {
    if (duel.sides.rival.veils[lane]) {
      const at = veilCentre('rival', lane);
      pill(ctx, 'HIDDEN', at.x, at.y - 44, '#2b2a78', '#ffffff', 12);
    }
  }
}
