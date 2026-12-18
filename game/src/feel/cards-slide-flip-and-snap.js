// Every card on the table is a sprite that eases toward where the rules say it belongs: it slides
// there, lifts as it travels (with a deeper shadow), flips when its face should change, and snaps
// into place with a small bump when it lands. A card that leaves the table shrinks and fades out.
import { lungeOffset, stepLunge } from './attack-lunge-with-trail.js';

const SLIDE_RATE = 10;
const FLIP_SECONDS = 0.28;

export function createCardSprites({ onSnap = () => {}, onFlip = () => {} } = {}) {
  const sprites = new Map();

  function spawn(uid, target, from) {
    const start = from ?? target;
    const sprite = {
      uid,
      x: start.x, y: start.y, rot: start.rot ?? 0, scale: start.scale ?? target.scale ?? 1,
      flip: start.face ?? target.face, delay: start.delay ?? 0,
      lift: 0, pulse: 0, alpha: 1, leaving: 0, hold: 0, armed: false,
      lunge: null, trail: [], target,
    };
    sprites.set(uid, sprite);
    return sprite;
  }

  /**
   * Bring every sprite one step closer to `targets` (uid -> { x, y, rot, scale, face, z, ... }).
   * `spawnFor(uid, target)` says where a card new to the table appears from.
   */
  function sync(targets, dt, spawnFor) {
    for (const [uid, target] of targets) {
      const sprite = sprites.get(uid) ?? spawn(uid, target, spawnFor(uid, target));
      sprite.target = target;
      sprite.leaving = 0;
    }
    const ease = 1 - Math.exp(-dt * SLIDE_RATE);
    for (const sprite of sprites.values()) {
      const target = sprite.target;
      if (!targets.has(sprite.uid)) {
        if (sprite.hold > 0) {
          sprite.hold -= dt;
          sprite.flip = Math.min(1, sprite.flip + dt / FLIP_SECONDS);
          sprite.x += (target.x - sprite.x) * ease;
          sprite.y += (target.y - sprite.y) * ease;
          sprite.scale += ((target.scale ?? 1) - sprite.scale) * ease;
          sprite.rot += (0 - sprite.rot) * ease;
          continue;
        }
        sprite.leaving += dt;
        sprite.alpha = Math.max(0, 1 - sprite.leaving / 0.45);
        sprite.scale *= 1 - dt * 0.9;
        if (sprite.alpha <= 0) sprites.delete(sprite.uid);
        continue;
      }
      if (sprite.delay > 0) { sprite.delay -= dt; continue; }
      sprite.x += (target.x - sprite.x) * ease;
      sprite.y += (target.y - sprite.y) * ease;
      sprite.rot += ((target.rot ?? 0) - sprite.rot) * ease;
      sprite.scale += ((target.scale ?? 1) - sprite.scale) * ease;
      const distance = Math.hypot(target.x - sprite.x, target.y - sprite.y);
      sprite.lift = Math.min(1, distance / 260);
      if (distance > 70) sprite.armed = true;
      if (sprite.armed && distance < 3) {
        sprite.armed = false;
        sprite.pulse = 1;
        onSnap(sprite);
      }
      const wantFace = target.face;
      if (sprite.flip !== wantFace) {
        const before = sprite.flip;
        sprite.flip = wantFace > sprite.flip ? Math.min(wantFace, sprite.flip + dt / FLIP_SECONDS) : Math.max(wantFace, sprite.flip - dt / FLIP_SECONDS);
        if ((before - 0.5) * (sprite.flip - 0.5) <= 0) onFlip(sprite);
      }
      sprite.pulse = Math.max(0, sprite.pulse - dt * 3.5);
      stepLunge(sprite, dt);
    }
  }

  /** Jump every sprite to its target at once (a replay reaching a table, a screen change). */
  function settle() {
    for (const sprite of sprites.values()) {
      if (!sprite.target) continue;
      Object.assign(sprite, { x: sprite.target.x, y: sprite.target.y, rot: sprite.target.rot ?? 0, scale: sprite.target.scale ?? 1, flip: sprite.target.face, delay: 0, lift: 0, armed: false, pulse: 0 });
    }
  }

  /** A veil springing: keep it on the table face-up for a moment after it leaves the rules' state. */
  function reveal(uid, seconds = 1.2, at = null) {
    const sprite = sprites.get(uid);
    if (sprite) { sprite.hold = seconds; sprite.target = { ...sprite.target, ...(at ?? {}), face: 1, z: 400 }; }
  }

  function ordered() {
    return [...sprites.values()].sort((a, b) => (a.target?.z ?? 0) - (b.target?.z ?? 0) || (a.lift - b.lift));
  }

  /** Where the sprite is drawn this frame: its place plus any lunge and the lift of its arc. */
  function drawnAt(sprite) {
    const lunge = lungeOffset(sprite);
    return { x: sprite.x + lunge.x, y: sprite.y + lunge.y - sprite.lift * 26 };
  }

  return { sync, settle, reveal, ordered, drawnAt, get: (uid) => sprites.get(uid), clear: () => sprites.clear() };
}
