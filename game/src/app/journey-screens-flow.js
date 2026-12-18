// Screen to screen: title, duel, card choice, results. Each frame drains events into feel, paces
// the rival and refreshes its intent preview.
import { beginNextDuel, closeDuel, createJourney, takeDraftPick } from '../rules/journey-ladder-of-rivals.js';
import { draftOffer } from '../rules/choose-a-new-card-between-duels.js';
import { previewIntent } from '../rules/opponent-you-can-read-and-counter.js';
import { takeEvents } from '../rules/duel-state.js';
import { CARD } from '../view/table-layout.js';
import { inside } from '../view/draw-buttons.js';
import { BEGIN_BUTTON } from '../view/screen-title.js';
import { DRAFT_SCALE, SKIP_BUTTON, draftCardCentre } from '../view/screen-draft.js';
import { AGAIN_BUTTON } from '../view/screen-results.js';
import { CUES } from '../sound/sound-cues.js';
import { cardTargets } from './where-each-card-belongs.js';
import { playDuelEvents } from './duel-events-to-feel.js';
import { headlineFromEvents } from './headline-for-each-moment.js';
import { stepRivalTurn } from './rival-turn-pacing.js';
import { clickDuel, hoverDuel, keyDuel } from './player-turn-controls.js';

export function createApp(feel, sound, seed) {
  return {
    screen: 'title', seed, journey: null, duel: null, previews: [], previewKey: '',
    rivalQueue: null, rivalTimer: 0, overTimer: 0, resultTime: 0, draftOffer: [],
    ui: { selected: null, hoverUid: null, hoverLane: null, hoverDial: false, hoverDraft: null, pinnedForecast: null },
    flash: { player: 0, rival: 0 }, time: 0, feel, sound,
  };
}

function enterDuel(app, duel) {
  app.duel = duel;
  app.screen = 'duel';
  app.rivalQueue = null;
  app.ui.selected = null;
  app.feel.sprites.clear();
  app.feel.sparks.clear();
  app.feel.strikes.clear();
  app.feel.words.clear();
  app.feel.dial.jump(duel.skyIndex);
  app.previewKey = '';
}

export function startJourney(app) {
  app.journey = createJourney(app.seed);
  enterDuel(app, beginNextDuel(app.journey));
}

/** After a duel's last blow has landed: on to the card choice, or to the results. */
export function leaveDuel(app) {
  const status = closeDuel(app.journey);
  if (status === 'draft') {
    app.screen = 'draft';
    app.draftOffer = draftOffer(app.seed, app.journey.rung);
  } else {
    app.screen = 'results';
    app.resultTime = 0;
  }
}

export function pickDraft(app, index) {
  const id = index === null ? null : app.draftOffer[index];
  enterDuel(app, takeDraftPick(app.journey, id));
}

function refreshPreviews(app) {
  const duel = app.duel;
  const key = `${duel.round}|${duel.turn}|${duel.nextUid}|${JSON.stringify(duel.sides.player.lanes)}|${JSON.stringify(duel.sides.rival.lanes)}|${duel.skyIndex}`;
  if (key === app.previewKey) return;
  app.previewKey = key;
  app.previews = duel.turn === 'player' ? previewIntent(duel) : [];
}

/** Advance everything that moves by `dt` seconds. */
export function updateApp(app, dt) {
  app.time += dt;
  const feel = app.feel;
  feel.dial.update(dt);
  feel.sparks.update(dt);
  feel.strikes.update(dt);
  feel.words.update(dt);
  feel.shake.update(dt);
  feel.dealer.tick(dt);
  app.flash.player = Math.max(0, app.flash.player - dt * 2);
  app.flash.rival = Math.max(0, app.flash.rival - dt * 2);
  if (app.screen === 'results') app.resultTime += dt;
  if (app.screen !== 'duel' && app.screen !== 'results') return;
  if (app.screen === 'duel') {
    stepRivalTurn(app, dt);
    const events = takeEvents(app.duel);
    playDuelEvents(app, events);
    headlineFromEvents(app, events);
    refreshPreviews(app);
    if (app.duel.winner !== null && app.overTimer > 0) {
      app.overTimer -= dt;
      if (app.overTimer <= 0) leaveDuel(app);
    }
  }
  feel.sprites.sync(cardTargets(app), dt, feel.dealer.spawnFor);
}

export function clickApp(app, point) {
  app.sound.unlock();
  if (app.screen === 'title') {
    if (inside(BEGIN_BUTTON, point) || point.y > 160) { app.sound.play(CUES.click); startJourney(app); }
  } else if (app.screen === 'duel') clickDuel(app, point);
  else if (app.screen === 'draft') {
    if (inside(SKIP_BUTTON, point)) { pickDraft(app, null); return; }
    app.draftOffer.forEach((id, index) => {
      const at = draftCardCentre(index);
      if (Math.abs(point.x - at.x) < (CARD.w * DRAFT_SCALE) / 2 && Math.abs(point.y - at.y) < (CARD.h * DRAFT_SCALE) / 2) pickDraft(app, index);
    });
  } else if (app.screen === 'results' && inside(AGAIN_BUTTON, point)) {
    app.seed = (app.seed * 1103515245 + 12345) >>> 0;
    startJourney(app);
  }
}

export function hoverApp(app, point) {
  if (app.screen === 'duel') hoverDuel(app, point);
  if (app.screen === 'draft') {
    app.ui.hoverDraft = null;
    app.draftOffer.forEach((id, index) => {
      const at = draftCardCentre(index);
      if (Math.abs(point.x - at.x) < (CARD.w * DRAFT_SCALE) / 2 && Math.abs(point.y - at.y) < (CARD.h * DRAFT_SCALE) / 2) app.ui.hoverDraft = index;
    });
  }
}

export function keyApp(app, code) {
  app.sound.unlock();
  if (app.screen === 'title' && (code === 'Space' || code === 'Enter')) startJourney(app);
  else if (app.screen === 'duel') keyDuel(app, code);
  else if (app.screen === 'draft') {
    const digit = /^Digit([1-3])$/.exec(code);
    if (digit) pickDraft(app, Number(digit[1]) - 1);
  } else if (app.screen === 'results' && (code === 'Space' || code === 'Enter')) startJourney(app);
}
