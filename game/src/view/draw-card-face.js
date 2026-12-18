// A real card face centred on the origin: a frame in its kin's colour, a large art window, the name
// on a banner, the cost in a kin-shaped corner gem, one rules line, SUN and MOON corner badges.
import { CARDS } from '../rules/card-catalogue.js';
import { KINS } from '../rules/kins-colour-and-shape.js';
import { drawKinSigil } from '../art/kin-sigil-shapes.js';
import { drawArtWindow } from '../art/paint-card-art-window.js';
import { drawMoonBadge, drawSunBadge } from './draw-sun-and-moon-badges.js';
import { PALETTE } from './palette-brass-parchment-indigo.js';
import { drawText, roundRect } from './heavy-type.js';

const KEY_LINES = { GUARD: 'GUARD +2 when defending', TWILIGHT: 'TWILIGHT +2 if woken at a turn', FADE: 'FADE: wakes over your own', SKYLESS: 'SKYLESS: fights with its best' };
const SHORT_LINES = {
  'mirror-pool': 'Attacked here: attacker -4',
  'briar-snare': 'Attacked here: snare 5 or less',
  'owls-ambush': 'At dusk: a 2/5 owl wakes here',
  tollbell: 'Rival wakes here: CURSE -2',
  'dawn-ward': 'At dawn: restore 4 vigil',
  'burning-glass': '+3 SUN to your creature',
  moonwash: '+3 MOON to your creature',
  turnabout: 'Swap its SUN and MOON',
  'hex-of-ash': 'CURSE -2 on a rival creature',
  'hasten-the-sky': 'Turn the sky one step now',
};

/** The one rules line a card carries. */
export function rulesLine(id) {
  const def = CARDS[id];
  if (SHORT_LINES[id]) return SHORT_LINES[id];
  const key = (def.keys ?? []).find((mark) => KEY_LINES[mark]);
  if (key) return KEY_LINES[key];
  return def.type === 'creature' ? `${KINS[def.kin].name}: ${KINS[def.kin].motto}` : def.text;
}

function nameBanner(ctx, text, x, y, w, h, kin, s) {
  const tail = 6 * s;
  ctx.fillStyle = kin.deep;
  for (const side of [-1, 1]) {
    const edge = side < 0 ? x - tail : x + w + tail;
    ctx.beginPath();
    ctx.moveTo(side < 0 ? x + 4 * s : x + w - 4 * s, y + 4 * s);
    ctx.lineTo(edge, y + 4 * s);
    ctx.lineTo(edge + side * -4 * s, y + h / 2 + 4 * s);
    ctx.lineTo(edge, y + h + 4 * s);
    ctx.lineTo(side < 0 ? x + 4 * s : x + w - 4 * s, y + h + 4 * s);
    ctx.fill();
  }
  const band = ctx.createLinearGradient(0, y, 0, y + h);
  band.addColorStop(0, '#fff4d8');
  band.addColorStop(1, '#e8cf98');
  roundRect(ctx, x, y, w, h, 3 * s);
  ctx.fillStyle = band;
  ctx.fill();
  ctx.lineWidth = 1.6 * s;
  ctx.strokeStyle = kin.deep;
  ctx.stroke();
  drawText(ctx, text, 0, y + h / 2 + 0.5 * s, { size: Math.round(12.5 * s), weight: 900, align: 'center', baseline: 'middle', colour: PALETTE.ink, maxWidth: w - 8 * s });
}

/**
 * `look` carries what the table knows: `sun`/`moon` (live values, default printed), `night`
 * (which badge is lit), `glow` (an outline colour), `dim` (drowsy or spent).
 */
export function drawCardFace(ctx, id, w, h, look = {}) {
  const def = CARDS[id];
  const kin = KINS[def.kin];
  const x = -w / 2;
  const y = -h / 2;
  const s = w / 120;

  if (look.glow) {
    ctx.save();
    ctx.shadowColor = look.glow;
    ctx.shadowBlur = 24 * s;
    roundRect(ctx, x - 2 * s, y - 2 * s, w + 4 * s, h + 4 * s, 11 * s);
    ctx.fillStyle = look.glow;
    ctx.fill();
    ctx.restore();
  }
  // frame: the kin's colour, lit from the top, with a gilt hairline inside
  const frame = ctx.createLinearGradient(0, y, 0, y + h);
  frame.addColorStop(0, kin.colour);
  frame.addColorStop(1, kin.deep);
  roundRect(ctx, x, y, w, h, 9 * s);
  ctx.fillStyle = frame;
  ctx.fill();
  roundRect(ctx, x + 3.5 * s, y + 3.5 * s, w - 7 * s, h - 7 * s, 7 * s);
  ctx.lineWidth = 1.4 * s;
  ctx.strokeStyle = 'rgba(255, 236, 170, 0.75)';
  ctx.stroke();

  // the parchment text panel under the art
  const pad = 8 * s;
  roundRect(ctx, x + pad, y + 98 * s, w - pad * 2, h - 98 * s - pad, 4 * s);
  ctx.fillStyle = PALETTE.cardFace;
  ctx.fill();

  // the art window
  const artX = x + pad;
  const artY = y + pad;
  const artW = w - pad * 2;
  const artH = 94 * s;
  drawArtWindow(ctx, id, artX, artY, artW, artH);
  roundRect(ctx, artX, artY, artW, artH, 4 * s);
  ctx.lineWidth = 2 * s;
  ctx.strokeStyle = '#1b130b';
  ctx.stroke();

  nameBanner(ctx, def.name.toUpperCase(), x + 12 * s, y + 92 * s, w - 24 * s, 20 * s, kin, s);
  drawText(ctx, rulesLine(id), 0, y + 125 * s, { size: Math.round(9.5 * s), weight: 800, align: 'center', baseline: 'middle', colour: PALETTE.ink, maxWidth: w - 20 * s });

  // the cost gem, in the kin's own shape, at the top-left corner
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
  ctx.shadowBlur = 5 * s;
  drawKinSigil(ctx, def.kin, x + 15 * s, y + 15 * s, 15 * s, def.cost);
  ctx.restore();

  if (def.type === 'creature') {
    const sun = look.sun ?? def.sun;
    const moon = look.moon ?? def.moon;
    const night = Boolean(look.night);
    const skyless = (def.keys ?? []).includes('SKYLESS');
    drawSunBadge(ctx, sun, x + 19 * s, y + h - 19 * s, (night && !skyless ? 16 : 19) * s, !night || skyless, sun - def.sun);
    drawMoonBadge(ctx, moon, x + w - 19 * s, y + h - 19 * s, (night || skyless ? 19 : 16) * s, night || skyless, moon - def.moon);
    drawText(ctx, kin.name, 0, y + h - 15 * s, { size: Math.round(9 * s), weight: 900, align: 'center', colour: kin.deep });
  } else {
    drawText(ctx, def.type === 'veil' ? 'VEIL' : 'TRICK', 0, y + h - 15 * s, { size: Math.round(10 * s), weight: 900, align: 'center', colour: kin.deep });
  }

  roundRect(ctx, x, y, w, h, 9 * s);
  ctx.lineWidth = 2.2 * s;
  ctx.strokeStyle = '#140d05';
  ctx.stroke();

  if (look.dim) {
    roundRect(ctx, x, y, w, h, 9 * s);
    ctx.fillStyle = 'rgba(20, 16, 40, 0.3)';
    ctx.fill();
  }
}
