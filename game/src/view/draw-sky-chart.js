// The sky's rules as a scoring table: each kin's best strike under the sky now and the next three,
// the current sky's column lit, +2 where TWILIGHT pays at a turn.
import { CARDS, PLAYABLE_CARD_IDS } from '../rules/card-catalogue.js';
import { KINS, KIN_ORDER } from '../rules/kins-colour-and-shape.js';
import { forecastSky, isNight, isTheTurn, skyName } from '../rules/sky-dial-turns-every-round.js';
import { PALETTE } from './palette-brass-parchment-indigo.js';
import { drawText, roundRect } from './heavy-type.js';

/** Per kin: the best SUN and MOON any of its creatures fights with, and whether it has TWILIGHT cards. */
const BEST = Object.fromEntries(KIN_ORDER.map((kin) => {
  const creatures = PLAYABLE_CARD_IDS.map((id) => CARDS[id]).filter((card) => card.type === 'creature' && card.kin === kin);
  const value = (card, night) => (card.keys.includes('SKYLESS') ? Math.max(card.sun, card.moon) : night ? card.moon : card.sun);
  return [kin, {
    sun: Math.max(...creatures.map((card) => value(card, false))),
    moon: Math.max(...creatures.map((card) => value(card, true))),
    twilight: creatures.some((card) => card.keys.includes('TWILIGHT')),
  }];
}));

export function drawSkyChart(ctx, box, skyIndex) {
  roundRect(ctx, box.x, box.y, box.w, box.h, 12);
  ctx.fillStyle = 'rgba(22, 14, 6, 0.9)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = PALETTE.brass;
  ctx.stroke();
  drawText(ctx, 'SKY CHART', box.x + 12, box.y + 22, { size: 18, weight: 900, colour: PALETTE.brassLight });
  drawText(ctx, 'BEST STRIKE', box.x + box.w - 12, box.y + 21, { size: 12, weight: 900, align: 'right', colour: 'rgba(255, 233, 168, 0.75)' });

  const steps = [skyIndex % 4, ...forecastSky(skyIndex, 3)];
  const nameW = 64;
  const colW = (box.w - 16 - nameW) / 4;
  const headY = box.y + 30;
  const rowH = 19;
  const top = headY + 21;
  steps.forEach((step, column) => {
    const x = box.x + 8 + nameW + column * colW;
    const night = isNight(step);
    if (column === 0) {
      ctx.save();
      ctx.shadowColor = '#ffe27a';
      ctx.shadowBlur = 14;
      roundRect(ctx, x + 1, headY - 2, colW - 2, 22 + rowH * 5 + 4, 7);
      ctx.fillStyle = 'rgba(255, 226, 122, 0.22)';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#ffe27a';
      ctx.stroke();
      ctx.restore();
    }
    roundRect(ctx, x + 3, headY, colW - 6, 18, 5);
    ctx.fillStyle = night ? '#2a3590' : '#ffd36a';
    ctx.fill();
    drawText(ctx, skyName(step), x + colW / 2, headY + 10, { size: 11, weight: 900, align: 'center', baseline: 'middle', colour: night ? '#ffffff' : '#3a2606', maxWidth: colW - 8 });
    KIN_ORDER.forEach((kin, row) => {
      const best = BEST[kin];
      const y = top + row * rowH + rowH / 2;
      const turn = isTheTurn(step) && best.twilight;
      drawText(ctx, String(night ? best.moon : best.sun), x + colW / 2 - (turn ? 7 : 0), y + 1, { size: 17, weight: 900, align: 'center', baseline: 'middle', colour: night ? '#bcd0ff' : '#ffd36a', outline: '#120a04', outlineWidth: 3 });
      if (turn) drawText(ctx, '+2', x + colW / 2 + 12, y - 1, { size: 11, weight: 900, align: 'center', baseline: 'middle', colour: '#f59bd0' });
    });
  });
  KIN_ORDER.forEach((kin, row) => {
    const y = top + row * rowH;
    roundRect(ctx, box.x + 8, y + 2, nameW - 4, rowH - 3, 5);
    ctx.fillStyle = KINS[kin].colour;
    ctx.fill();
    drawText(ctx, KINS[kin].name, box.x + 8 + (nameW - 4) / 2, y + rowH / 2 + 1, { size: 12, weight: 900, align: 'center', baseline: 'middle', colour: '#ffffff', outline: '#120a04', outlineWidth: 3 });
  });
  drawText(ctx, '+2 TWILIGHT AT A TURN · +2 BOND · GUARD +2', box.x + box.w / 2, box.y + box.h - 8, { size: 11, weight: 900, align: 'center', colour: '#f5d9a8', maxWidth: box.w - 16 });
}
