// Sparks and shards: bursts where a creature falls, where a veil springs, where vigil is struck.

export function createSparks() {
  const sparks = [];

  function burst(x, y, colour, count = 24, speed = 260, size = 5) {
    for (let index = 0; index < count; index += 1) {
      const angle = (index / count) * Math.PI * 2 + Math.random() * 0.4;
      const velocity = speed * (0.45 + Math.random() * 0.75);
      sparks.push({ x, y, vx: Math.cos(angle) * velocity, vy: Math.sin(angle) * velocity - 60, life: 0.7 + Math.random() * 0.4, age: 0, colour, size: size * (0.6 + Math.random() * 0.8), spin: Math.random() * 6 });
    }
  }

  function update(dt) {
    for (let index = sparks.length - 1; index >= 0; index -= 1) {
      const spark = sparks[index];
      spark.age += dt;
      spark.vy += 380 * dt;
      spark.vx *= 1 - dt * 1.5;
      spark.x += spark.vx * dt;
      spark.y += spark.vy * dt;
      if (spark.age >= spark.life) sparks.splice(index, 1);
    }
  }

  function draw(ctx) {
    for (const spark of sparks) {
      const fade = 1 - spark.age / spark.life;
      ctx.save();
      ctx.globalAlpha = fade;
      ctx.fillStyle = spark.colour;
      ctx.translate(spark.x, spark.y);
      ctx.rotate(spark.spin * spark.age);
      ctx.fillRect(-spark.size / 2, -spark.size / 2, spark.size, spark.size * 1.8);
      ctx.restore();
    }
  }

  return { burst, update, draw, clear: () => { sparks.length = 0; } };
}
