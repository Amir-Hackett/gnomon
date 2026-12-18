// Each rival's portrait: a hooded figure in its colour, holding its sign (a lamp, a wave, moth
// wings, a gear). The player is drawn as a brass astrolabe.

function hood(ctx, x, y, r, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(x, y - r * 0.95);
  ctx.quadraticCurveTo(x + r * 0.75, y - r * 0.7, x + r * 0.7, y + r * 0.2);
  ctx.lineTo(x + r * 0.95, y + r * 0.95);
  ctx.lineTo(x - r * 0.95, y + r * 0.95);
  ctx.lineTo(x - r * 0.7, y + r * 0.2);
  ctx.quadraticCurveTo(x - r * 0.75, y - r * 0.7, x, y - r * 0.95);
  ctx.fill();
  ctx.fillStyle = '#0b0a14';
  ctx.beginPath();
  ctx.ellipse(x, y - r * 0.15, r * 0.36, r * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();
}

function eyes(ctx, x, y, r, glow) {
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x - r * 0.14, y - r * 0.18, r * 0.07, 0, Math.PI * 2);
  ctx.arc(x + r * 0.14, y - r * 0.18, r * 0.07, 0, Math.PI * 2);
  ctx.fill();
}

const SIGNS = {
  lamp(ctx, x, y, r) {
    ctx.fillStyle = '#ffcf4a';
    ctx.beginPath();
    ctx.moveTo(x + r * 0.55, y + r * 0.1);
    ctx.quadraticCurveTo(x + r * 0.75, y + r * 0.35, x + r * 0.55, y + r * 0.6);
    ctx.quadraticCurveTo(x + r * 0.35, y + r * 0.35, x + r * 0.55, y + r * 0.1);
    ctx.fill();
  },
  wave(ctx, x, y, r) {
    ctx.strokeStyle = '#bff7f0';
    ctx.lineWidth = r * 0.1;
    ctx.beginPath();
    ctx.moveTo(x - r * 0.6, y + r * 0.6);
    ctx.quadraticCurveTo(x - r * 0.3, y + r * 0.3, x, y + r * 0.6);
    ctx.quadraticCurveTo(x + r * 0.3, y + r * 0.9, x + r * 0.6, y + r * 0.6);
    ctx.stroke();
  },
  wings(ctx, x, y, r) {
    ctx.fillStyle = '#e3ceff';
    ctx.beginPath();
    ctx.ellipse(x - r * 0.75, y - r * 0.1, r * 0.3, r * 0.5, -0.5, 0, Math.PI * 2);
    ctx.ellipse(x + r * 0.75, y - r * 0.1, r * 0.3, r * 0.5, 0.5, 0, Math.PI * 2);
    ctx.fill();
  },
  gear(ctx, x, y, r) {
    ctx.fillStyle = '#d8dee8';
    ctx.beginPath();
    for (let tooth = 0; tooth < 16; tooth += 1) {
      const angle = (tooth / 16) * Math.PI * 2;
      const radius = tooth % 2 ? r * 0.2 : r * 0.28;
      ctx.lineTo(x + Math.cos(angle) * radius, y + r * 0.55 + Math.sin(angle) * radius);
    }
    ctx.closePath();
    ctx.fill();
  },
};

export function drawRivalPortrait(ctx, rival, x, y, r) {
  ctx.save();
  ctx.fillStyle = '#100e22';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.clip();
  hood(ctx, x, y + r * 0.15, r * 0.9, rival.colour);
  eyes(ctx, x, y + r * 0.15, r * 0.9, rival.id === 'stillwright' ? '#9ff0ff' : '#ffe9a6');
  SIGNS[rival.sigil]?.(ctx, x, y, r);
  ctx.restore();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#c99a3e';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
}

export function drawPlayerAstrolabe(ctx, x, y, r) {
  ctx.save();
  ctx.fillStyle = '#2a1d0c';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f0cf7a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, r * 0.7, 0, Math.PI * 2);
  ctx.moveTo(x - r * 0.7, y); ctx.lineTo(x + r * 0.7, y);
  ctx.moveTo(x, y - r * 0.7); ctx.lineTo(x, y + r * 0.7);
  ctx.stroke();
  ctx.fillStyle = '#ffb21a';
  ctx.beginPath();
  ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7fd0ff';
  ctx.beginPath();
  ctx.arc(x + r * 0.3, y + r * 0.3, r * 0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#c99a3e';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
}
