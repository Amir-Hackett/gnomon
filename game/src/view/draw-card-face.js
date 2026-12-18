// A card's face, drawn centred on the origin: kin-coloured banner and frame, the cost gem in the
// kin's shape, the creature's silhouette, and the big SUN and MOON badges (or a trick or veil's
// emblem and words). Faces stay bright on both halves of the table.
import { CARDS } from '../rules/card-catalogue.js';
import { KINS } from '../rules/kins-colour-and-shape.js';
import { drawKinSigil } from '../art/kin-sigil-shapes.js';
import { drawCardArt } from '../art/draw-card-art.js';
import { drawMoonBadge, drawSunBadge } from './draw-sun-and-moon-badges.js';
import { PALETTE } from './palette-brass-parchment-indigo.js';
import { drawText, roundRect, wrapLines } from './heavy-type.js';

const KEY_MARKS = { GUARD: 'GUARD', TWILIGHT: 'TWILIGHT', FADE: 'FADE', SKYLESS: 'SKYLESS' };

/**
 * `look` carries what the table knows: `sun`/`moon` (live values, default printed), `night`
 * (which badge is lit), `glow` (an outline colour), `dim` (drowsy or spent).
 */
export function drawCardFace(ctx, id, w, h, look = {}) {
  const def = CARDS[id];
  const kin = KINS[def.kin];
  const x = -w / 2;
  const y = -h / 2;
  const s = w / 116;

  if (look.glow) {
    ctx.save();
    ctx.shadowColor = look.glow;
    ctx.shadowBlur = 22 * s;
    roundRect(ctx, x, y, w, h, 10 * s);
    ctx.fillStyle = look.glow;
    ctx.fill();
    ctx.restore();
  }
  roundRect(ctx, x, y, w, h, 10 * s);
  ctx.fillStyle = kin.colour;
  ctx.fill();
  roundRect(ctx, x + 5 * s, y + 5 * s, w - 10 * s, h - 10 * s, 7 * s);
  ctx.fillStyle = PALETTE.cardFace;
  ctx.fill();

  // name banner
  ctx.fillStyle = kin.deep;
  ctx.fillRect(x + 5 * s, y + 5 * s, w - 10 * s, 22 * s);
  drawText(ctx, def.name.toUpperCase(), x + 30 * s, y + 21 * s, { size: Math.round(11 * s), weight: 800, colour: '#fff', maxWidth: w - 38 * s });

  // art box: a soft wash in the kin colour behind the silhouette
  const artTop = y + 28 * s;
  const artH = def.type === 'creature' ? 84 * s : 62 * s;
  const wash = ctx.createRadialGradient(0, artTop + artH / 2, 4 * s, 0, artTop + artH / 2, 60 * s);
  wash.addColorStop(0, `${kin.colour}55`);
  wash.addColorStop(1, `${kin.colour}10`);
  ctx.fillStyle = wash;
  ctx.fillRect(x + 5 * s, artTop, w - 10 * s, artH);
  const artSize = Math.min(w - 20 * s, artH + 4 * s);
  drawCardArt(ctx, id, -artSize / 2, artTop + (artH - artSize) / 2, artSize, kin.deep, def.type === 'creature' ? '#fff3d6' : kin.colour);

  drawKinSigil(ctx, def.kin, x + 16 * s, y + 17 * s, 13 * s, def.cost);

  if (def.type === 'creature') {
    const sun = look.sun ?? def.sun;
    const moon = look.moon ?? def.moon;
    const keys = (def.keys ?? []).filter((key) => KEY_MARKS[key]);
    if (keys.length) {
      drawText(ctx, keys.map((key) => KEY_MARKS[key]).join(' '), 0, y + h - 46 * s, { size: Math.round(10 * s), weight: 900, colour: kin.deep, align: 'center', maxWidth: w - 12 * s });
    }
    const night = Boolean(look.night);
    const skyless = (def.keys ?? []).includes('SKYLESS');
    drawSunBadge(ctx, sun, x + 27 * s, y + h - 24 * s, (night && !skyless ? 17 : 21) * s, !night || skyless, sun - def.sun);
    drawMoonBadge(ctx, moon, x + w - 27 * s, y + h - 24 * s, (night || skyless ? 21 : 17) * s, night || skyless, moon - def.moon);
  } else {
    const lines = wrapLines(ctx, def.text, w - 16 * s, Math.round(11 * s), 700);
    lines.slice(0, 4).forEach((line, index) => {
      drawText(ctx, line, 0, y + 106 * s + index * 13 * s, { size: Math.round(11 * s), weight: 700, colour: PALETTE.ink, align: 'center' });
    });
    drawText(ctx, def.type === 'veil' ? 'VEIL' : 'TRICK', 0, y + h - 9 * s, { size: Math.round(10 * s), weight: 900, colour: kin.deep, align: 'center' });
  }

  roundRect(ctx, x, y, w, h, 10 * s);
  ctx.lineWidth = 2.5 * s;
  ctx.strokeStyle = PALETTE.ink;
  ctx.stroke();

  if (look.dim) {
    roundRect(ctx, x, y, w, h, 10 * s);
    ctx.fillStyle = 'rgba(20, 16, 40, 0.28)';
    ctx.fill();
  }
}
