// Picks the right drawing for a card's art box: a creature silhouette by its body, or a trick or
// veil emblem, scaled from its 100 x 100 design box into the card.
import { CARDS } from '../rules/card-catalogue.js';
import { drawFourLegged, FOUR_LEGGED_BODIES } from './silhouette-four-legged.js';
import { drawWinged, WINGED_BODIES } from './silhouette-winged.js';
import { drawSerpent, SERPENT_BODIES } from './silhouette-serpents-and-deeps.js';
import { drawShellBarkOrClockwork } from './silhouette-shell-bark-and-clockwork.js';
import { drawEmblem } from './emblems-for-tricks-and-veils.js';

export function drawCardArt(ctx, id, x, y, size, colour, accent) {
  const def = CARDS[id];
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 100, size / 100);
  if (def.type !== 'creature') drawEmblem(ctx, id, colour, accent);
  else if (FOUR_LEGGED_BODIES.includes(def.body)) drawFourLegged(ctx, def.body, colour, accent);
  else if (WINGED_BODIES.includes(def.body)) drawWinged(ctx, def.body, colour, accent);
  else if (SERPENT_BODIES.includes(def.body)) drawSerpent(ctx, def.body, colour, accent);
  else drawShellBarkOrClockwork(ctx, def.body, colour, accent);
  ctx.restore();
}
