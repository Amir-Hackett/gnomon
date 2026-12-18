// A short shake of the whole table when vigil is struck hard.

export function createShake() {
  let strength = 0;
  let time = 0;
  return {
    kick(amount) { strength = Math.max(strength, amount); },
    update(dt) { time += dt; strength = Math.max(0, strength - dt * 30); },
    offset() { return { x: Math.sin(time * 61) * strength, y: Math.cos(time * 47) * strength }; },
  };
}
