// Scripted replay: ?seed=N&replay=TOKENS plays a list of inputs through the real game, instantly,
// so a play-test or a screenshot reaches a real table. ?scene=NAME uses a named list from
// scripted-scenes.js. ?hover=X,Y rests the pointer there; ?freeze=MS stops the clock that long
// after the replay, to catch a card mid-flip or a flourish mid-burst.
//
// Tokens (comma separated): T start the journey from the title; w<h>.<l> wake hand card h into lane l;
// v<h>.<l> set a veil; t<h>.<p|r><l> cast a trick on a lane (t<h>.x for no target); a<l> attack;
// E end the turn (the rival's turn plays at once); B the autopilot plays your turn; P pass turns
// until the duel ends; R autopilot turns until the duel ends; G leave the ended duel;
// D<n> take draft card n; S skip the draft; k<Code> press a key (kDigit2 picks the second card).
import { wakeCreature } from '../rules/wake-a-creature.js';
import { setVeil } from '../rules/veil-a-card-face-down.js';
import { castTrick } from '../rules/tricks-change-sun-and-moon.js';
import { attack } from '../rules/resolve-an-attack.js';
import { playRivalTurnAtOnce } from '../rules/round-and-turn-flow.js';
import { takeEvents } from '../rules/duel-state.js';
import { autopilotPlayerTurn } from './autopilot-player-turn.js';
import { keyApp, leaveDuel, pickDraft, startJourney } from './journey-screens-flow.js';

function untilOver(app, playTurn) {
  for (let guard = 0; guard < 80 && app.duel.winner === null; guard += 1) {
    if (playTurn) autopilotPlayerTurn(app.duel);
    if (app.duel.winner === null) playRivalTurnAtOnce(app.duel);
  }
}

export function runToken(app, token) {
  const duel = app.duel;
  const [head, rest] = [token[0], token.slice(1)];
  if (head === 'T') return startJourney(app);
  if (head === 'w' || head === 'v') {
    const [hand, lane] = rest.split('.').map(Number);
    return head === 'w' ? wakeCreature(duel, 'player', hand, lane) : setVeil(duel, 'player', hand, lane);
  }
  if (head === 't') {
    const [hand, where] = rest.split('.');
    const target = where === 'x' ? { who: null, lane: -1 } : { who: where[0] === 'p' ? 'player' : 'rival', lane: Number(where.slice(1)) };
    return castTrick(duel, 'player', Number(hand), target);
  }
  if (head === 'a') return attack(duel, 'player', Number(rest));
  if (head === 'E') return duel.winner === null && playRivalTurnAtOnce(duel);
  if (head === 'B') return autopilotPlayerTurn(duel);
  if (head === 'P') return untilOver(app, false);
  if (head === 'R') return untilOver(app, true);
  if (head === 'G') return leaveDuel(app);
  if (head === 'D') return pickDraft(app, Number(rest));
  if (head === 'S') return pickDraft(app, null);
  if (head === 'k') return keyApp(app, rest);
  throw new Error(`unknown replay token ${token}`);
}

/** Play every token, then settle the table as if the animations had finished. */
export function replay(app, tokens) {
  for (const token of tokens) {
    if (!token) continue;
    runToken(app, token);
    if (app.duel) takeEvents(app.duel);
  }
  if (app.duel) app.feel.dial.jump(app.duel.skyIndex);
}
