// Text helpers: heavy, high-contrast type with an optional outline so numbers read on both the
// parchment and the night halves of the table.
import { FONT_HEAVY, FONT_SERIF } from './palette-brass-parchment-indigo.js';

export function setFont(ctx, size, weight = 800, serif = false) {
  ctx.font = `${weight} ${size}px ${serif ? FONT_SERIF : FONT_HEAVY}`;
}

export function drawText(ctx, text, x, y, { size = 20, weight = 800, colour = '#000', align = 'left', baseline = 'alphabetic', outline = null, outlineWidth = 4, serif = false, maxWidth } = {}) {
  setFont(ctx, size, weight, serif);
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  if (outline) {
    ctx.lineJoin = 'round';
    ctx.strokeStyle = outline;
    ctx.lineWidth = outlineWidth;
    ctx.strokeText(text, x, y, maxWidth);
  }
  ctx.fillStyle = colour;
  ctx.fillText(text, x, y, maxWidth);
}

export function measure(ctx, text, size, weight = 800, serif = false) {
  setFont(ctx, size, weight, serif);
  return ctx.measureText(text).width;
}

/** Wrap `text` into lines no wider than `width` at `size`. */
export function wrapLines(ctx, text, width, size, weight = 700) {
  setFont(ctx, size, weight);
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > width && line) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
