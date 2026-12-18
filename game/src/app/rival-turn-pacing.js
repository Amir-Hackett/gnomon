// The rival's turn, played one declared action at a time with a beat between each, so every wake,
// veil and attack can be seen landing.
import { endPlayerTurn, finishRivalTurn, performRivalAction } from '../rules/round-and-turn-flow.js';

const BEAT = 0.8;

export function startRivalTurn(app) {
  app.rivalQueue = endPlayerTurn(app.duel);
  app.rivalTimer = 0.6;
  app.ui.selected = null;
}

export function stepRivalTurn(app, dt) {
  if (!app.rivalQueue) return;
  app.rivalTimer -= dt;
  if (app.rivalTimer > 0) return;
  if (app.duel.winner !== null) { app.rivalQueue = null; return; }
  if (app.rivalQueue.length) {
    performRivalAction(app.duel, app.rivalQueue.shift());
    app.rivalTimer = BEAT;
    return;
  }
  finishRivalTurn(app.duel);
  app.rivalQueue = null;
}
