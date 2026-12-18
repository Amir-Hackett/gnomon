// Labels on the pieces: what a ready creature of yours would do if it struck now ("YOU: 9 vs 6
// WINS", green; the rival's arrows say "RIVAL:" in red), and a hidden veil behind a rival lane.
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
      const result = forecast.outcome === OUTCOME_VIGIL ? `-${forecast.attack.total} VIGIL` : forecast.outcome === OUTCOME_DESTROYS ? `${forecast.short} WINS` : forecast.outcome === OUTCOME_FALLS ? `${forecast.short} LOSES` : `${forecast.short} TRADE`;
      const words = `YOU: ${result}`;
      const fill = forecast.outcome === OUTCOME_FALLS ? '#5b6078' : forecast.outcome === OUTCOME_DESTROYS || forecast.outcome === OUTCOME_VIGIL ? PALETTE.good : '#ffcf4a';
      pill(ctx, words, at.x, at.y - CARD.h / 2 - 13, fill, forecast.outcome === OUTCOME_FALLS ? '#ffffff' : '#0d2414', 18);
    }
  }
  for (let lane = 0; lane < 3; lane += 1) {
    if (duel.sides.rival.veils[lane]) {
      const at = veilCentre('rival', lane);
      pill(ctx, 'HIDDEN', at.x, at.y + 52, '#2b2a78', '#ffffff', 13);
    }
  }
}
