// Words that rise off the table and fade: "-7", "+3 SUN", "MIRROR POOL!".
import { drawText } from '../view/heavy-type.js';

export function createFloatingWords() {
  const words = [];

  // one floating word at a time: a new one replaces the last
  function float(x, y, text, colour, size = 30) {
    words.length = 0;
    words.push({ x, y, text, colour, size, age: 0, life: 1.4 });
  }

  function update(dt) {
    for (let index = words.length - 1; index >= 0; index -= 1) {
      words[index].age += dt;
      if (words[index].age >= words[index].life) words.splice(index, 1);
    }
  }

  function draw(ctx) {
    for (const word of words) {
      const p = word.age / word.life;
      const pop = p < 0.12 ? 0.6 + (p / 0.12) * 0.6 : 1.2 - Math.min(0.2, (p - 0.12) * 0.6);
      ctx.save();
      ctx.globalAlpha = p > 0.7 ? 1 - (p - 0.7) / 0.3 : 1;
      drawText(ctx, word.text, word.x, word.y - p * 50, { size: Math.round(word.size * pop), weight: 900, align: 'center', baseline: 'middle', colour: word.colour, outline: '#120a04', outlineWidth: 6 });
      ctx.restore();
    }
  }

  return { float, update, draw, clear: () => { words.length = 0; } };
}
