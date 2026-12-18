// The duel table, painted every frame: the split sky, the dial and its forecast strip, both vigils,
// the lanes and veils, every card where its sprite is, the rival's intent and the attack forecast.
import { CARDS } from '../rules/card-catalogue.js';
import { KINS } from '../rules/kins-colour-and-shape.js';
import { forecastAsSeen, forecastAttack } from '../rules/attack-forecast-with-every-modifier.js';
import { isNight } from '../rules/sky-dial-turns-every-round.js';
import { drawTrail } from '../feel/attack-lunge-with-trail.js';
import { drawRivalPortrait, drawPlayerAstrolabe } from '../art/rival-portraits.js';
import { STAGE } from './stage-scales-to-window.js';
import { CARD, DECK_AT, DIAL, MERIDIAN, END_TURN, FORECAST_PANEL, HOURS_AT, INTENT_LIST, LANE_X, MUTE_AT, ROW_Y, SKY_STRIP, VEIL, VEIL_X, VIGIL_AT, laneCentre, veilCentre } from './table-layout.js';
import { drawPieceLabels } from './draw-labels-on-the-pieces.js';
import { drawLaneWell, drawTableSplit } from './draw-table-split-by-day-and-night.js';
import { drawSkyDial } from './draw-sky-dial.js';
import { drawForecastStrip } from './draw-forecast-strip.js';
import { drawHookBanner } from './draw-hook-banner.js';
import { drawHours, drawVigil } from './draw-vigil-and-hours.js';
import { drawCardFace } from './draw-card-face.js';
import { drawCardBack } from './draw-card-back.js';
import { drawIntentArrows, drawPlannedMoves } from './draw-intent-arrows.js';
import { drawAttackForecastPanel } from './draw-attack-forecast-panel.js';
import { drawButton } from './draw-buttons.js';
import { drawText, roundRect } from './heavy-type.js';
import { optionsForSelected } from '../app/player-turn-controls.js';

function drawDeckPile(ctx, at, count) {
  for (let layer = Math.min(4, count) - 1; layer >= 0; layer -= 1) {
    ctx.save();
    ctx.translate(at.x - layer * 2, at.y - layer * 2);
    ctx.scale(0.55, 0.55);
    drawCardBack(ctx, CARD.w, CARD.h);
    ctx.restore();
  }
  drawText(ctx, String(count), at.x, at.y + 6, { size: 26, weight: 900, align: 'center', baseline: 'middle', colour: '#ffffff', outline: '#000', outlineWidth: 5 });
}

function drawSprite(ctx, app, sprite) {
  const target = sprite.target;
  if (!target) return;
  const at = app.feel.sprites.drawnAt(sprite);
  const w = target.w;
  const h = target.h;
  if (sprite.trail.length) drawTrail(ctx, sprite, w * sprite.scale, h * sprite.scale, KINS[CARDS[target.id].kin].colour);
  ctx.save();
  ctx.globalAlpha = sprite.alpha;
  // shadow: deeper and further as the card lifts
  ctx.save();
  ctx.translate(at.x + 5 + sprite.lift * 16, at.y + 7 + sprite.lift * 26);
  ctx.rotate(sprite.rot);
  ctx.scale(sprite.scale, sprite.scale);
  ctx.fillStyle = `rgba(10, 5, 0, ${0.3 + sprite.lift * 0.15})`;
  roundRect(ctx, -w / 2, -h / 2, w, h, 10);
  ctx.fill();
  ctx.restore();
  ctx.translate(at.x, at.y);
  ctx.rotate(sprite.rot);
  const bump = 1 + sprite.pulse * 0.1;
  const turn = Math.abs(Math.cos(sprite.flip * Math.PI));
  ctx.scale(sprite.scale * bump * Math.max(0.03, turn), sprite.scale * bump);
  if (sprite.flip >= 0.5) drawCardFace(ctx, target.id, w, h, target.look ?? { night: isNight(app.duel.skyIndex) });
  else drawCardBack(ctx, w, h, target.zone === 'veil' ? target.kin : null);
  ctx.restore();

  if (target.zone === 'lane' && sprite.flip >= 0.5 && !sprite.lunge) {
    if (target.look?.drowsy && target.who === 'player') drawText(ctx, 'Zz', at.x - w / 2 + 14, at.y - h / 2 + 50, { size: 20, weight: 900, colour: '#7fd0ff', outline: '#06213d', outlineWidth: 4 });
  }
  if (target.zone === 'veil' && target.own && sprite.flip < 0.5) {
    drawText(ctx, CARDS[target.id].name.toUpperCase(), at.x, at.y + (target.who === 'player' ? 56 : -50), { size: 12, weight: 900, align: 'center', colour: '#ffffff', outline: '#1b130b', outlineWidth: 4, maxWidth: 110 });
  }
}

/** Cards that combine: a green chain links two creatures of one kin in neighbouring lanes, "+2 BOND" on it. */
function drawBondChains(ctx, duel) {
  for (const who of ['rival', 'player']) {
    const lanes = duel.sides[who].lanes;
    for (let lane = 0; lane < lanes.length - 1; lane += 1) {
      if (!lanes[lane] || !lanes[lane + 1] || CARDS[lanes[lane].id].kin !== CARDS[lanes[lane + 1].id].kin) continue;
      const x0 = LANE_X[lane] + CARD.w / 2 - 6;
      const x1 = LANE_X[lane + 1] - CARD.w / 2 + 6;
      const y = ROW_Y[who] - 18;
      ctx.save();
      ctx.strokeStyle = '#0d3a1c';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(x0, y);
      ctx.lineTo(x1, y);
      ctx.stroke();
      ctx.strokeStyle = '#5fe08f';
      ctx.lineWidth = 5;
      ctx.setLineDash([10, 5]);
      ctx.stroke();
      ctx.restore();
      const mid = (x0 + x1) / 2;
      roundRect(ctx, mid - 38, y - 15, 76, 30, 8);
      ctx.fillStyle = '#5fe08f';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#0d3a1c';
      ctx.stroke();
      drawText(ctx, '+2 BOND', mid, y + 1, { size: 16, weight: 900, align: 'center', baseline: 'middle', colour: '#0d3a1c' });
    }
  }
}

/** Which attack the forecast panel explains right now, and under what heading. */
export function chooseForecast(app) {
  const duel = app.duel;
  const hover = app.ui.hoverLane;
  if (hover && duel.sides[hover.who].lanes[hover.lane]) {
    if (hover.who === 'player') return { heading: 'YOUR ATTACK, IN NUMBERS', forecast: forecastAttack(duel, 'player', hover.lane) };
    const planned = app.previews.find((preview) => preview.action.kind === 'attack' && preview.action.lane === hover.lane && preview.forecast);
    if (planned) return { heading: 'RIVAL ATTACK, IN NUMBERS', forecast: planned.forecast };
    return { heading: 'IF IT ATTACKS', forecast: forecastAsSeen(duel, 'rival', hover.lane) };
  }
  if (app.ui.pinnedForecast) return app.ui.pinnedForecast;
  const planned = app.previews.find((preview) => preview.action.kind === 'attack' && preview.forecast);
  if (planned) return { heading: 'RIVAL ATTACK, IN NUMBERS', forecast: planned.forecast };
  return { heading: 'ATTACK FORECAST', forecast: null };
}

function drawIntentList(ctx, app) {
  const box = INTENT_LIST;
  roundRect(ctx, box.x, box.y, box.w, box.h, 12);
  ctx.fillStyle = 'rgba(60, 8, 4, 0.82)';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#ff6b5e';
  ctx.stroke();
  drawText(ctx, 'A RIVAL YOU CAN READ', box.x + 12, box.y + 26, { size: 18, weight: 900, colour: '#ffd0c8' });
  const lines = [];
  for (const { action, forecast, gone } of app.previews) {
    if (action.kind === 'wake') lines.push(`WAKES ${CARDS[action.id].name.toUpperCase()}`);
    else if (action.kind === 'veil') lines.push(`SETS A VEIL, LANE ${action.lane + 1}`);
    else if (action.kind === 'trick') lines.push(`CASTS ${CARDS[action.id].name.toUpperCase()}`);
    else if (action.kind === 'attack') lines.push(gone ? `LANE ${action.lane + 1}: STOPPED` : `STRIKES LANE ${action.lane + 1}${forecast ? ` FOR ${forecast.attack.total}` : ''}`);
  }
  if (!lines.length) lines.push(app.duel.turn === 'player' ? 'WAITS AND WATCHES' : 'ACTING...');
  lines.slice(0, 4).forEach((line, index) => drawText(ctx, line, box.x + 12, box.y + 52 + index * 23, { size: 18, weight: 900, colour: '#ffffff', maxWidth: box.w - 22 }));
}

function drawSidePanels(ctx, app) {
  const duel = app.duel;
  const { player, rival } = duel.sides;
  drawRivalPortrait(ctx, duel.rival, 46, 106, 34);
  drawText(ctx, duel.rival.name.toUpperCase(), 90, 100, { size: 18, weight: 900, colour: '#22180f', maxWidth: 200 });
  drawText(ctx, duel.rival.teaches, 90, 120, { size: 13, weight: 800, colour: '#5a3d10', maxWidth: 210 });
  drawVigil(ctx, VIGIL_AT.rival.x, VIGIL_AT.rival.y, rival.vigil, rival.startVigil, app.flash.rival, 'RIVAL VIGIL');
  drawHours(ctx, HOURS_AT.rival.x, HOURS_AT.rival.y, duel.turn === 'rival' ? rival.hours : Math.min(8, rival.maxHours + 1), duel.turn === 'rival' ? rival.maxHours : Math.min(8, rival.maxHours + 1));
  drawVigil(ctx, VIGIL_AT.player.x, VIGIL_AT.player.y, player.vigil, player.startVigil, app.flash.player, 'YOUR VIGIL');
  drawHours(ctx, HOURS_AT.player.x, HOURS_AT.player.y, player.hours, player.maxHours);
  drawPlayerAstrolabe(ctx, 46, 700, 30);
  drawText(ctx, `DECK ${player.deck.length}`, 88, 706, { size: 16, weight: 900, colour: '#22180f' });
}

export function drawDuelScreen(ctx, app) {
  const duel = app.duel;
  const night = isNight(duel.skyIndex);
  const shake = app.feel.shake.offset();
  ctx.save();
  ctx.translate(shake.x, shake.y);
  drawTableSplit(ctx, app.feel.dial.nightAmount(), app.time);

  const options = optionsForSelected(app);
  for (const who of ['rival', 'player']) {
    for (let lane = 0; lane < 3; lane += 1) {
      const at = laneCentre(who, lane);
      const open = options.some((option) => option.who === who && option.lane === lane && option.kind !== 'veil');
      drawLaneWell(ctx, at.x, at.y, CARD.w + 8, CARD.h + 8, LANE_X[lane] > MERIDIAN.x, open);
      const veilAt = veilCentre(who, lane);
      const veilOpen = options.some((option) => option.kind === 'veil' && option.lane === lane && who === 'player');
      drawLaneWell(ctx, veilAt.x, veilAt.y, VEIL.w + 6, VEIL.h + 6, VEIL_X[lane] > MERIDIAN.x, veilOpen);
    }
  }
  drawText(ctx, 'VEILS', VEIL_X[0], ROW_Y.rival + 30, { size: 13, weight: 900, align: 'center', colour: 'rgba(80,50,10,0.8)' });

  drawSidePanels(ctx, app);
  drawDeckPile(ctx, DECK_AT.rival, duel.sides.rival.deck.length);
  drawDeckPile(ctx, DECK_AT.player, duel.sides.player.deck.length);
  drawForecastStrip(ctx, SKY_STRIP, duel.skyIndex, duel.round);
  drawSkyDial(ctx, DIAL.x, DIAL.y, DIAL.r, app.feel.dial.angle(), duel.skyIndex, 0);
  if (options.some((option) => option.who === null)) {
    ctx.save();
    ctx.strokeStyle = '#ffe27a';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(DIAL.x, DIAL.y, DIAL.r + 20, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  drawPlannedMoves(ctx, duel.turn === 'player' ? app.previews : [], app.time);
  for (const sprite of app.feel.sprites.ordered()) drawSprite(ctx, app, sprite);
  drawBondChains(ctx, duel);
  if (duel.turn === 'player' && duel.winner === null) drawIntentArrows(ctx, app.previews, app.time);
  if (duel.winner === null) drawPieceLabels(ctx, app);

  drawIntentList(ctx, app);
  const shown = chooseForecast(app);
  drawAttackForecastPanel(ctx, FORECAST_PANEL, shown.forecast, shown.heading);

  const yourTurn = duel.turn === 'player' && !app.rivalQueue && duel.winner === null;
  drawButton(ctx, END_TURN, yourTurn ? 'END TURN' : 'RIVAL ACTS', { enabled: yourTurn, hot: yourTurn && duel.sides.player.hours === 0 });
  let hint = yourTurn ? 'Pick a card, then a lane' : '';
  if (app.ui.selected !== null && yourTurn) {
    const card = duel.sides.player.hand[app.ui.selected];
    hint = !card ? '' : options.length ? (CARDS[card.id].type === 'creature' ? 'Choose a lane to wake it' : CARDS[card.id].type === 'veil' ? 'Choose a veil slot' : 'Choose its target') : `Not enough hours (${CARDS[card.id].cost})`;
  }
  if (hint) drawText(ctx, hint, END_TURN.x + END_TURN.w / 2, END_TURN.y + END_TURN.h + 24, { size: 18, weight: 900, align: 'center', colour: '#ffffff', outline: '#1b130b', outlineWidth: 4 });

  drawText(ctx, app.sound.isMuted() ? 'M: SOUND OFF' : 'M: SOUND ON', MUTE_AT.x - 16, MUTE_AT.y + 5, { size: 13, weight: 900, align: 'right', colour: '#c9d6ff' });
  ctx.fillStyle = app.sound.isMuted() ? '#5d5546' : '#f0cf7a';
  ctx.beginPath();
  ctx.arc(MUTE_AT.x, MUTE_AT.y, 9, 0, Math.PI * 2);
  ctx.fill();

  app.feel.sparks.draw(ctx);
  app.feel.words.draw(ctx);
  ctx.restore();
  drawHookBanner(ctx, STAGE.width, app.journey);
}
