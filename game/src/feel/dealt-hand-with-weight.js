// Cards dealt with weight: a card new to a hand starts face-down on its deck and, one after another,
// arcs over to its place, flipping face-up on the way for the player (staying a back for the rival).
// Anything else new to the table (a token springing from a veil) pops in where it stands.
import { DECK_AT } from '../view/table-layout.js';

const DEAL_GAP = 0.12;

export function createDealer() {
  let queued = 0;
  let clock = 0;

  /** Called each frame: the stagger resets once the dealing has caught up. */
  function tick(dt) {
    clock = Math.max(0, clock - dt);
    if (clock === 0) queued = 0;
  }

  /** Where a card new to the table starts, for the sprites' spawn hook. */
  function spawnFor(uid, target) {
    if (target.zone === 'hand' || target.zone === 'rival-hand') {
      const deck = target.zone === 'hand' ? DECK_AT.player : DECK_AT.rival;
      const delay = queued * DEAL_GAP;
      queued += 1;
      clock = delay + 0.3;
      return { x: deck.x, y: deck.y, rot: 0.3, scale: target.zone === 'hand' ? 0.6 : 1, face: 0, delay };
    }
    return { ...target, scale: 0.2 };
  }

  return { tick, spawnFor };
}
