// The dial's hand sweeps clockwise to the new step with a little overshoot, and the table's light
// eases from day to night (or back) as it goes.
import { isNight } from '../rules/sky-dial-turns-every-round.js';
import { stepAngle } from '../view/draw-sky-dial.js';

export function createDialSweep() {
  let angle = stepAngle(0);
  let goal = stepAngle(0);
  let velocity = 0;
  let night = 0;
  let shown = 0;

  /** Point the hand at `skyIndex`, always turning forward (clockwise). */
  function aim(skyIndex) {
    if (skyIndex === shown) return;
    shown = skyIndex;
    let next = stepAngle(skyIndex);
    while (next <= goal - 1e-6) next += Math.PI * 2;
    goal = next;
  }

  function jump(skyIndex) {
    shown = skyIndex;
    angle = goal = stepAngle(skyIndex);
    velocity = 0;
    night = isNight(skyIndex) ? 1 : 0;
  }

  function update(dt) {
    // a damped spring: quick, with a small overshoot like a brass hand settling
    const force = (goal - angle) * 90 - velocity * 11;
    velocity += force * dt;
    angle += velocity * dt;
    const wanted = isNight(shown) ? 1 : 0;
    night += (wanted - night) * (1 - Math.exp(-dt * 3));
  }

  return { aim, jump, update, angle: () => angle, nightAmount: () => night, turning: () => Math.abs(goal - angle) > 0.05 };
}
