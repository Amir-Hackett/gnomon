// Boot and the one loop. The modules that make the game deep and make it feel good load first, so
// they lead the source; then the table, the screens and the input. Every animation frame the
// world advances and the whole stage is repainted, so a capture is never blank.
import './rules/opponent-you-can-read-and-counter.js';
import './rules/cards-that-combine.js';
import './rules/attack-forecast-with-every-modifier.js';
import './rules/veils-spring-when-triggered.js';
import './rules/journey-ladder-of-rivals.js';
import './rules/choose-a-new-card-between-duels.js';
import './app/autopilot-player-turn.js';
import './view/draw-intent-arrows.js';
import './view/draw-attack-forecast-panel.js';
import './view/draw-labels-on-the-pieces.js';
import './app/player-turn-controls.js';
import { createCardSprites } from './feel/cards-slide-flip-and-snap.js';
import { createDealer } from './feel/dealt-hand-with-weight.js';
import './feel/win-lands-with-a-flourish.js';
import { createSparks } from './feel/spark-particles.js';
import { createFloatingWords } from './feel/floating-words.js';
import { createDialSweep } from './feel/dial-turn-sweep.js';
import { createShake } from './feel/screen-shake.js';
import { createSound } from './sound/sound-made-in-code.js';
import { CUES } from './sound/sound-cues.js';
import './app/duel-events-to-feel.js';
import { clickApp, createApp, hoverApp, keyApp, updateApp } from './app/journey-screens-flow.js';
import { createStage } from './view/stage-scales-to-window.js';
import { drawTitleScreen } from './view/screen-title.js';
import { drawDuelScreen } from './view/screen-duel.js';
import { drawDraftScreen } from './view/screen-draft.js';
import { drawResultsScreen } from './view/screen-results.js';
import { replay, runToken } from './app/scripted-replay-from-url.js';
import { SCENES } from './app/scripted-scenes.js';
import { createMusic } from './sound/background-music-follows-the-duel.js';

const params = new URLSearchParams(window.location.search);
const scene = SCENES[params.get('scene') ?? ''] ?? null;
const seedParam = Number.parseInt(params.get('seed') ?? (scene ? String(scene.seed) : ''), 10);
const seed = Number.isInteger(seedParam) ? seedParam >>> 0 : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('table');
const stage = createStage(canvas);
const sound = createSound();
const music = createMusic();
const feel = {
  sprites: createCardSprites({ onSnap: (sprite) => { if (sprite.target?.zone === 'lane' || sprite.target?.zone === 'veil') sound.play(CUES.snap); }, onFlip: () => sound.play(CUES.flip) }),
  dealer: createDealer(),
  sparks: createSparks(),
  words: createFloatingWords(),
  dial: createDialSweep(),
  shake: createShake(),
};
const app = createApp(feel, sound, seed);

const tokens = (params.get('replay') ?? scene?.replay ?? '').split(',').filter(Boolean);
if (tokens.length) {
  replay(app, tokens);
  updateApp(app, 0);
  feel.sprites.settle();
}
const hover = (params.get('hover') ?? scene?.hover ?? '').split(',').map(Number);
if (hover.length === 2 && hover.every(Number.isFinite)) hoverApp(app, { x: hover[0], y: hover[1] });
// live tokens play after the table has settled, with their animations, so a capture can catch them mid-motion
const live = (params.get('live') ?? scene?.live ?? '').split(',').filter(Boolean);
for (const token of live) runToken(app, token);
const freezeAfter = Number(params.get('freeze') ?? scene?.freeze ?? NaN);
if (Number.isFinite(freezeAfter)) {
  // a capture: play the animations forward in fixed steps to the chosen moment, then hold it
  for (let clock = 0; clock < freezeAfter / 1000; clock += 1 / 60) updateApp(app, 1 / 60);
}

function paint() {
  stage.begin();
  const ctx = stage.ctx;
  if (app.screen === 'title') drawTitleScreen(ctx, app);
  else if (app.screen === 'duel') drawDuelScreen(ctx, app);
  else if (app.screen === 'draft') drawDraftScreen(ctx, app);
  else drawResultsScreen(ctx, app);
}

let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  let dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  if (Number.isFinite(freezeAfter)) dt = 0;
  if (dt > 0) updateApp(app, dt);
  music.update(app);
  paint();
}
requestAnimationFrame(frame);

canvas.addEventListener('pointerdown', (event) => {
  music.start();
  clickApp(app, stage.toStage(event.clientX, event.clientY));
});
canvas.addEventListener('pointermove', (event) => hoverApp(app, stage.toStage(event.clientX, event.clientY)));
window.addEventListener('keydown', (event) => {
  if (event.repeat) return;
  music.start();
  keyApp(app, event.code);
  if (['Space', 'Enter'].includes(event.code)) event.preventDefault();
});
window.__gnomon = app;
app.music = music;
