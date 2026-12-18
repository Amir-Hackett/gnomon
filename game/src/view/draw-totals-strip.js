// The game's real totals as a heavy strip of big numbers, counted from the catalogue, the ladder, the
// dial and the duel rules (never typed by hand): "33 CARDS · 23 CREATURES · 5 TRICKS ...".
import { CARDS, PLAYABLE_CARD_IDS } from '../rules/card-catalogue.js';
import { KIN_ORDER } from '../rules/kins-colour-and-shape.js';
import { RIVALS } from '../rules/rival-ladder.js';
import { SKY_STEPS } from '../rules/sky-dial-turns-every-round.js';
import { DUEL_RULES } from '../rules/starting-deck.js';
import { drawText, measure } from './heavy-type.js';

export function countTotals() {
  const playable = PLAYABLE_CARD_IDS.map((id) => CARDS[id]);
  return {
    cards: playable.length,
    creatures: playable.filter((card) => card.type === 'creature').length,
    tricks: playable.filter((card) => card.type === 'trick').length,
    veils: playable.filter((card) => card.type === 'veil').length,
    kins: KIN_ORDER.length,
    rivals: RIVALS.length,
    picks: RIVALS.length - 1,
    skies: SKY_STEPS.length,
    lanes: DUEL_RULES.lanes,
  };
}

export function totalsList() {
  const t = countTotals();
  return [
    [t.cards, 'CARDS'], [t.creatures, 'CREATURES'], [t.tricks, 'TRICKS'], [t.veils, 'VEILS'], [t.kins, 'KINS'],
    [t.rivals, 'RIVALS'], [t.picks, 'DRAFT PICKS'], [t.skies, 'SKIES'], [t.lanes, 'LANES'],
  ];
}

/** The strip at (x, baseline y): `big` is the number size, the label a little over half; `align` left or centre. */
export function drawTotalsStrip(ctx, x, y, { big = 20, small = Math.round(big * 0.55), colour = '#ffe27a', label = '#f5d9a8', outline = null, align = 'left', gap = 16 } = {}) {
  const items = totalsList().map(([number, word]) => ({ number: String(number), word, nw: measure(ctx, String(number), big, 900), ww: measure(ctx, word, small, 900) }));
  const width = items.reduce((sum, item) => sum + item.nw + 4 + item.ww, 0) + gap * (items.length - 1);
  let at = align === 'center' ? x - width / 2 : x;
  for (const item of items) {
    drawText(ctx, item.number, at, y, { size: big, weight: 900, colour, outline, outlineWidth: outline ? 5 : 0 });
    drawText(ctx, item.word, at + item.nw + 4, y, { size: small, weight: 900, colour: label, outline, outlineWidth: outline ? 4 : 0 });
    at += item.nw + 4 + item.ww + gap;
  }
  return width;
}
