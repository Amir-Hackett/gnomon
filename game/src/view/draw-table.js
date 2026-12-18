// The card table: a walnut rail with grain and a brass trim around a felt bed. The felt takes the
// sky's light: warm sunlight spilling from the great dial by day, cool moonlight by night, with a
// vignette that sinks the corners. Lane wells are pressed into the felt.
import { STAGE } from './stage-scales-to-window.js';

const RAIL = 16;

let feltTexture = null;
function feltNoise() {
  if (feltTexture) return feltTexture;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  for (let index = 0; index < 5200; index += 1) {
    const a = Math.sin(index * 12.9898) * 43758.5453;
    const b = Math.sin(index * 78.233) * 12345.6789;
    ctx.fillStyle = index % 2 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.08)';
    ctx.fillRect((a - Math.floor(a)) * 256, (b - Math.floor(b)) * 256, 1.5, 1.5);
  }
  feltTexture = canvas;
  return canvas;
}

function mix(day, night, amount) {
  return day.map((value, index) => Math.round(value + (night[index] - value) * amount));
}

function rail(ctx, top) {
  const wood = ctx.createLinearGradient(0, top, 0, STAGE.height);
  wood.addColorStop(0, '#5a3418');
  wood.addColorStop(0.5, '#3e220e');
  wood.addColorStop(1, '#2a1608');
  ctx.fillStyle = wood;
  ctx.fillRect(0, top, STAGE.width, STAGE.height - top);
  ctx.strokeStyle = 'rgba(20, 8, 0, 0.35)';
  ctx.lineWidth = 1.5;
  for (let line = 0; line < 26; line += 1) {
    const y = top + 3 + line * 31;
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= STAGE.width; x += 80) ctx.lineTo(x, y + Math.sin(x * 0.013 + line) * 3);
    ctx.stroke();
  }
}

/** The whole table. `nightAmount` is 0 at full day and 1 at full night; `light` is where the sky's light falls from. */
export function drawTable(ctx, nightAmount, time, light = { x: 190, y: 425 }, top = 64) {
  rail(ctx, top);
  const fx = RAIL;
  const fy = top + RAIL;
  const fw = STAGE.width - RAIL * 2;
  const fh = STAGE.height - top - RAIL * 2;

  const [r, g, b] = mix([46, 92, 74], [26, 40, 92], nightAmount);
  const felt = ctx.createLinearGradient(0, fy, 0, fy + fh);
  felt.addColorStop(0, `rgb(${r + 8}, ${g + 8}, ${b + 8})`);
  felt.addColorStop(1, `rgb(${r - 12}, ${g - 14}, ${b - 10})`);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(fx, fy, fw, fh, 22);
  ctx.fillStyle = felt;
  ctx.fill();
  ctx.clip();
  ctx.fillStyle = ctx.createPattern(feltNoise(), 'repeat');
  ctx.fillRect(fx, fy, fw, fh);

  // sunlight spilling from the dial by day, moonlight by night
  const sun = ctx.createRadialGradient(light.x, light.y, 40, light.x + 260, light.y - 60, 900);
  sun.addColorStop(0, `rgba(255, 214, 130, ${0.42 * (1 - nightAmount)})`);
  sun.addColorStop(0.5, `rgba(255, 190, 90, ${0.16 * (1 - nightAmount)})`);
  sun.addColorStop(1, 'rgba(255, 180, 80, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(fx, fy, fw, fh);
  const moon = ctx.createRadialGradient(light.x, light.y, 40, light.x + 300, light.y - 80, 900);
  moon.addColorStop(0, `rgba(170, 200, 255, ${0.34 * nightAmount})`);
  moon.addColorStop(1, 'rgba(120, 150, 255, 0)');
  ctx.fillStyle = moon;
  ctx.fillRect(fx, fy, fw, fh);
  // soft beams from the dial across the felt, turning slowly
  ctx.globalAlpha = 0.07 + 0.05 * (1 - nightAmount);
  ctx.fillStyle = nightAmount > 0.5 ? '#cfe0ff' : '#fff2c8';
  for (let ray = 0; ray < 9; ray += 1) {
    const angle = -0.75 + ray * 0.19 + Math.sin(time * 0.2) * 0.03;
    ctx.beginPath();
    ctx.moveTo(light.x, light.y);
    ctx.lineTo(light.x + Math.cos(angle - 0.035) * 1500, light.y + Math.sin(angle - 0.035) * 1500);
    ctx.lineTo(light.x + Math.cos(angle + 0.035) * 1500, light.y + Math.sin(angle + 0.035) * 1500);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  const vignette = ctx.createRadialGradient(660, 420, 300, 660, 420, 820);
  vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vignette.addColorStop(1, 'rgba(0, 0, 0, 0.5)');
  ctx.fillStyle = vignette;
  ctx.fillRect(fx, fy, fw, fh);
  // the felt's inner shadow under the rail
  ctx.lineWidth = 18;
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.roundRect(fx - 6, fy - 6, fw + 12, fh + 12, 26);
  ctx.stroke();
  ctx.restore();

  // brass trim between rail and felt
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#e2b860';
  ctx.beginPath();
  ctx.roundRect(fx - 2, fy - 2, fw + 4, fh + 4, 23);
  ctx.stroke();
  ctx.lineWidth = 1;
  ctx.strokeStyle = '#6e4f17';
  ctx.beginPath();
  ctx.roundRect(fx - 5, fy - 5, fw + 10, fh + 10, 26);
  ctx.stroke();
}

/** A lane well pressed into the felt, so an empty lane still reads as a place. */
export function drawLaneWell(ctx, x, y, w, h, highlight) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - h / 2, w, h, 10);
  ctx.fillStyle = highlight ? 'rgba(255, 226, 122, 0.22)' : 'rgba(0, 0, 0, 0.18)';
  ctx.fill();
  ctx.lineWidth = highlight ? 4 : 2;
  ctx.setLineDash(highlight ? [] : [7, 6]);
  ctx.strokeStyle = highlight ? '#ffe27a' : 'rgba(255, 240, 200, 0.32)';
  ctx.stroke();
  ctx.restore();
}
