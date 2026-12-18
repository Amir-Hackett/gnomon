// The rival's intent drawn over the lanes: a red arrow straight down each lane it will strike,
// tagged with whose move it is and its forecast ("RIVAL: 9 vs 6 WINS", "RIVAL: -7 VIGIL"). Tags
// are staggered so neighbours never touch. Planned wakes show as a ghost card name over the lane.
import { CARDS } from '../rules/card-catalogue.js';
import { OUTCOME_DESTROYS, OUTCOME_FALLS, OUTCOME_VIGIL } from '../rules/attack-forecast-with-every-modifier.js';
import { CARD, LANE_X, ROW_Y, VEIL_X } from './table-layout.js';
import { PALETTE } from './palette-brass-parchment-indigo.js';
import { drawText, measure, roundRect } from './heavy-type.js';

const TAG_Y = [352, 412, 352];
const TAG_NUDGE = [16, 0, 0];

function arrowPath(lane) {
  const x = LANE_X[lane];
  const top = ROW_Y.rival + CARD.h / 2 - 6;
  const bottom = ROW_Y.player - CARD.h / 2 - 26;
  return { x0: x, y0: top, c1x: x, c1y: top + 60, c2x: x, c2y: bottom - 60, x1: x, y1: bottom, tagX: x + TAG_NUDGE[lane], tagY: TAG_Y[lane] };
}

function tag(ctx, text, x, y, colour) {
  const width = measure(ctx, text, 18, 900) + 18;
  roundRect(ctx, x - width / 2, y - 16, width, 32, 8);
  ctx.fillStyle = colour;
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#1b0503';
  ctx.stroke();
  drawText(ctx, text, x, y + 1, { size: 18, weight: 900, align: 'center', baseline: 'middle', colour: '#ffffff' });
}

export function drawIntentArrows(ctx, previews, time) {
  const pulse = 0.75 + 0.25 * Math.sin(time * 5);
  for (const preview of previews) {
    const { action, forecast, gone } = preview;
    if (action.kind !== 'attack' || gone || !forecast) continue;
    const path = arrowPath(action.lane);
    const losing = forecast.outcome === OUTCOME_FALLS;
    const colour = losing ? '#8a8fa8' : PALETTE.danger;
    ctx.save();
    ctx.globalAlpha = losing ? 0.75 : pulse;
    ctx.strokeStyle = '#3a0602';
    ctx.lineWidth = 16;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(path.x0, path.y0);
    ctx.bezierCurveTo(path.c1x, path.c1y, path.c2x, path.c2y, path.x1, path.y1 - 14);
    ctx.stroke();
    ctx.strokeStyle = colour;
    ctx.lineWidth = 10;
    ctx.setLineDash([18, 10]);
    ctx.lineDashOffset = -time * 40;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.moveTo(path.x1, path.y1 + 4);
    ctx.lineTo(path.x1 - 16, path.y1 - 20);
    ctx.lineTo(path.x1 + 16, path.y1 - 20);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#3a0602';
    ctx.stroke();
    ctx.restore();
    const result = forecast.snared ? 'SNARED' : forecast.outcome === OUTCOME_VIGIL ? `-${forecast.attack.total} VIGIL` : forecast.outcome === OUTCOME_DESTROYS ? `${forecast.short} WINS` : forecast.outcome === OUTCOME_FALLS ? `${forecast.short} FAILS` : `${forecast.short} TRADE`;
    const words = `RIVAL: ${result}`;
    tag(ctx, words, path.tagX, path.tagY, losing ? '#5b6078' : '#c8261b');
  }
}

/** The rival's planned wakes, tricks and veils, as ghosts over its lanes and a short list. */
export function drawPlannedMoves(ctx, previews, time) {
  for (const { action } of previews) {
    if (action.kind === 'wake') {
      const x = LANE_X[action.lane];
      const y = ROW_Y.rival;
      ctx.save();
      ctx.globalAlpha = 0.6 + 0.2 * Math.sin(time * 3);
      ctx.setLineDash([10, 6]);
      ctx.lineWidth = 3;
      ctx.strokeStyle = PALETTE.danger;
      ctx.strokeRect(x - CARD.w / 2 + 4, y - CARD.h / 2 + 4, CARD.w - 8, CARD.h - 8);
      ctx.restore();
      drawText(ctx, 'WAKES', x, y - 10, { size: 15, weight: 900, align: 'center', colour: '#ffffff', outline: '#7a130b', outlineWidth: 5 });
      drawText(ctx, CARDS[action.id].name.toUpperCase(), x, y + 12, { size: 14, weight: 900, align: 'center', colour: '#ffffff', outline: '#7a130b', outlineWidth: 5, maxWidth: CARD.w - 6 });
    } else if (action.kind === 'veil') {
      drawText(ctx, 'VEIL', VEIL_X[action.lane], ROW_Y.rival - 84, { size: 14, weight: 900, align: 'center', colour: '#ffffff', outline: '#7a130b', outlineWidth: 5 });
    }
  }
}
