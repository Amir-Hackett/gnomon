// The duelists as people: a framed bust for each rival and for you, lit from the side, drawn in a
// 100 x 130 box. Each has its own head-dress, face and token: the lamplighter's hat and lantern,
// the tide warden's shell circlet, the abbess's wimple and moth wings, the stillwright's brass mask
// and gear halo, and your hood and astrolabe.

const LOOKS = {
  wick: { back: ['#ffcf7a', '#7a2a0e'], robe: '#8f2a10', trim: '#ffb84a', skin: '#e9b48a', head: 'hat', token: 'lantern', eyes: '#2a1206' },
  marrow: { back: ['#9ff3e6', '#0b4f4a'], robe: '#0b5b56', trim: '#bff7f0', skin: '#a9c6c8', head: 'circlet', token: 'shell', eyes: '#0a2c2a' },
  abbess: { back: ['#8a64e0', '#1a0c40'], robe: '#4b2490', trim: '#e3ceff', skin: '#efe2e8', head: 'wimple', token: 'wings', eyes: '#2a1450' },
  stillwright: { back: ['#e6edf6', '#262c38'], robe: '#3b4352', trim: '#d8dee8', skin: '#c9a54a', head: 'mask', token: 'gear', eyes: '#7ff0ff' },
  keeper: { back: ['#fff0c0', '#3a2a12'], robe: '#4a5a2a', trim: '#f0cf7a', skin: '#d9a478', head: 'hood', token: 'astrolabe', eyes: '#1b130b' },
};

function shoulders(ctx, look) {
  const robe = ctx.createLinearGradient(0, 80, 0, 130);
  robe.addColorStop(0, look.robe);
  robe.addColorStop(1, '#0c0814');
  ctx.fillStyle = robe;
  ctx.beginPath();
  ctx.moveTo(4, 130);
  ctx.quadraticCurveTo(8, 88, 50, 84);
  ctx.quadraticCurveTo(92, 88, 96, 130);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = look.trim;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(36, 88);
  ctx.lineTo(50, 112);
  ctx.lineTo(64, 88);
  ctx.stroke();
}

function face(ctx, look) {
  const skin = ctx.createLinearGradient(30, 0, 72, 0);
  skin.addColorStop(0, look.skin);
  skin.addColorStop(1, '#5a3a2a');
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.ellipse(50, 58, 17, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = look.eyes;
  ctx.beginPath();
  ctx.ellipse(43, 56, 2.6, 2.2, 0, 0, Math.PI * 2);
  ctx.ellipse(57, 56, 2.6, 2.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(40, 20, 10, 0.6)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(44, 70);
  ctx.quadraticCurveTo(50, 73, 56, 70);
  ctx.stroke();
}

const HEADS = {
  hat(ctx, look) {
    ctx.fillStyle = '#2a1206';
    ctx.beginPath();
    ctx.ellipse(50, 40, 34, 7, -0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(34, 40);
    ctx.lineTo(38, 14);
    ctx.quadraticCurveTo(50, 8, 62, 14);
    ctx.lineTo(66, 40);
    ctx.fill();
    ctx.fillStyle = look.trim;
    ctx.fillRect(36, 31, 28, 5);
    ctx.fillStyle = '#c9c0b0';
    ctx.beginPath();
    ctx.moveTo(38, 70);
    ctx.quadraticCurveTo(50, 92, 62, 70);
    ctx.quadraticCurveTo(50, 78, 38, 70);
    ctx.fill();
  },
  circlet(ctx, look) {
    ctx.fillStyle = look.robe;
    ctx.beginPath();
    ctx.moveTo(26, 86);
    ctx.quadraticCurveTo(22, 30, 50, 26);
    ctx.quadraticCurveTo(78, 30, 74, 86);
    ctx.lineTo(66, 86);
    ctx.quadraticCurveTo(70, 40, 50, 38);
    ctx.quadraticCurveTo(30, 40, 34, 86);
    ctx.fill();
    ctx.fillStyle = look.trim;
    for (let shell = -2; shell <= 2; shell += 1) {
      ctx.beginPath();
      ctx.arc(50 + shell * 7, 38 - Math.abs(shell) * -1.5, shell === 0 ? 5 : 3.5, Math.PI, 0);
      ctx.fill();
    }
  },
  wimple(ctx, look) {
    ctx.fillStyle = look.trim;
    ctx.globalAlpha = 0.85;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(50 + side * 30, 44, 16, 26, side * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#f6f0ff';
    ctx.beginPath();
    ctx.moveTo(26, 90);
    ctx.quadraticCurveTo(24, 30, 50, 28);
    ctx.quadraticCurveTo(76, 30, 74, 90);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = look.robe;
    ctx.beginPath();
    ctx.moveTo(22, 92);
    ctx.quadraticCurveTo(18, 22, 50, 20);
    ctx.quadraticCurveTo(82, 22, 78, 92);
    ctx.lineTo(72, 92);
    ctx.quadraticCurveTo(74, 34, 50, 32);
    ctx.quadraticCurveTo(26, 34, 28, 92);
    ctx.fill();
  },
  mask(ctx, look) {
    ctx.strokeStyle = look.trim;
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let tooth = 0; tooth <= 32; tooth += 1) {
      const angle = (tooth / 32) * Math.PI * 2;
      const r = tooth % 2 ? 30 : 34;
      ctx.lineTo(50 + Math.cos(angle) * r, 56 + Math.sin(angle) * r);
    }
    ctx.stroke();
    ctx.fillStyle = '#8a6a1e';
    ctx.fillRect(44, 74, 12, 10);
  },
  hood(ctx, look) {
    ctx.fillStyle = look.robe;
    ctx.beginPath();
    ctx.moveTo(24, 92);
    ctx.quadraticCurveTo(20, 26, 50, 24);
    ctx.quadraticCurveTo(80, 26, 76, 92);
    ctx.lineTo(68, 92);
    ctx.quadraticCurveTo(70, 40, 50, 36);
    ctx.quadraticCurveTo(30, 40, 32, 92);
    ctx.fill();
    ctx.fillStyle = '#3a2410';
    ctx.beginPath();
    ctx.ellipse(50, 40, 16, 7, 0, Math.PI, 0);
    ctx.fill();
  },
};

const TOKENS = {
  lantern(ctx) {
    const glow = ctx.createRadialGradient(80, 104, 2, 80, 104, 22);
    glow.addColorStop(0, 'rgba(255, 230, 140, 1)');
    glow.addColorStop(1, 'rgba(255, 160, 40, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(56, 80, 48, 48);
    ctx.fillStyle = '#2a1206';
    ctx.fillRect(74, 94, 12, 18);
    ctx.fillStyle = '#ffe48a';
    ctx.fillRect(76, 97, 8, 12);
  },
  shell(ctx) {
    ctx.fillStyle = '#bff7f0';
    ctx.beginPath();
    ctx.arc(80, 112, 10, Math.PI, 0);
    ctx.fill();
  },
  wings(ctx) {
    ctx.fillStyle = '#e3ceff';
    ctx.beginPath();
    ctx.ellipse(76, 108, 8, 5, -0.6, 0, Math.PI * 2);
    ctx.ellipse(86, 108, 8, 5, 0.6, 0, Math.PI * 2);
    ctx.fill();
  },
  gear(ctx) {
    ctx.fillStyle = '#d8dee8';
    ctx.beginPath();
    ctx.arc(80, 110, 8, 0, Math.PI * 2);
    ctx.fill();
  },
  astrolabe(ctx) {
    const glow = ctx.createRadialGradient(78, 106, 2, 78, 106, 20);
    glow.addColorStop(0, 'rgba(255, 220, 140, 0.9)');
    glow.addColorStop(1, 'rgba(255, 200, 100, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(56, 84, 44, 44);
    ctx.strokeStyle = '#f0cf7a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(78, 106, 9, 0, Math.PI * 2);
    ctx.moveTo(69, 106);
    ctx.lineTo(87, 106);
    ctx.moveTo(78, 97);
    ctx.lineTo(78, 115);
    ctx.stroke();
  },
};

/** A framed bust for `who` ('keeper' for you, else a rival id) in the box (x, y, w, h). */
export function drawDuelistPortrait(ctx, who, x, y, w, h) {
  const look = LOOKS[who] ?? LOOKS.keeper;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(w / 100, h / 130);
  ctx.beginPath();
  ctx.moveTo(0, 130);
  ctx.lineTo(0, 40);
  ctx.quadraticCurveTo(0, 0, 50, 0);
  ctx.quadraticCurveTo(100, 0, 100, 40);
  ctx.lineTo(100, 130);
  ctx.closePath();
  ctx.save();
  ctx.clip();
  const back = ctx.createRadialGradient(36, 40, 4, 50, 60, 100);
  back.addColorStop(0, look.back[0]);
  back.addColorStop(1, look.back[1]);
  ctx.fillStyle = back;
  ctx.fillRect(0, 0, 100, 130);
  if (look.head === 'wimple') HEADS.wimple(ctx, look);
  shoulders(ctx, look);
  if (look.head === 'hood' || look.head === 'circlet') HEADS[look.head](ctx, look);
  face(ctx, look);
  if (look.head === 'hat' || look.head === 'mask') HEADS[look.head](ctx, look);
  TOKENS[look.token](ctx);
  ctx.restore();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#c99a3e';
  ctx.stroke();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#3a2606';
  ctx.stroke();
  ctx.restore();
}
