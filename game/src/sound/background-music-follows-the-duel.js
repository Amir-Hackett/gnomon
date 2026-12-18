// Background music made in code with Web Audio, original and low. A warm day theme and a modal
// night theme play together and cross-fade as the sky dial turns; a heartbeat and tremolo rise on
// the rival's turn; a decisive play gets a sting; victory and defeat get their own cues. It starts
// on the first key or click, and follows the game's mute (M).

const LEVEL = 0.13;
const EIGHTH = 60 / 84 / 2;
// four-bar progressions as chord tones (MIDI): day D Bm G A, night Dm Bb C Am
const DAY = [[62, 66, 69, 74], [59, 62, 66, 71], [55, 59, 62, 67], [57, 61, 64, 69]];
const NIGHT = [[62, 65, 69, 74], [58, 62, 65, 70], [60, 64, 67, 72], [57, 60, 64, 69]];
const PLUCK = [0, 1, 2, 3, 2, 1, 2, 1];
const BELL = [3, 2, 1, 2];

const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

export function createMusic() {
  let ctx = null;
  let master = null;
  const bus = {};
  let next = 0;
  let step = 0;
  let lastHeadline = null;
  let lastScreen = null;

  function start() {
    if (ctx) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    try {
      ctx = new AudioContextClass();
      master = ctx.createGain();
      master.gain.value = 0;
      master.connect(ctx.destination);
      for (const name of ['day', 'night', 'tension', 'cue']) {
        bus[name] = ctx.createGain();
        bus[name].gain.value = name === 'day' || name === 'cue' ? 1 : 0;
        bus[name].connect(master);
      }
      next = ctx.currentTime + 0.1;
    } catch {
      ctx = null;
    }
  }

  function note(target, midi, at, length, type, volume, cutoff = 0) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(hz(midi), at);
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(volume, at + Math.min(0.03, length / 4));
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    let chain = osc;
    if (cutoff) {
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = cutoff;
      chain = osc.connect(filter);
    }
    chain.connect(gain).connect(target);
    osc.start(at);
    osc.stop(at + length + 0.05);
  }

  /** One eighth note of every layer; the buses decide what is heard. */
  function playStep(at, index) {
    const bar = Math.floor(index / 8) % 4;
    const beat = index % 8;
    note(bus.day, DAY[bar][PLUCK[beat]] + 12, at, 0.4, 'triangle', 0.16);
    if (beat % 4 === 0) note(bus.day, DAY[bar][0] - 12, at, EIGHTH * 3.5, 'sine', 0.24);
    if (beat === 0) for (const tone of DAY[bar].slice(0, 3)) note(bus.day, tone, at, EIGHTH * 8, 'sine', 0.05);
    if (beat % 2 === 0) note(bus.night, NIGHT[bar][BELL[beat / 2]] + 12, at, 1.1, 'sine', 0.13);
    if (beat === 0) {
      note(bus.night, NIGHT[bar][0] - 24, at, EIGHTH * 8, 'triangle', 0.16, 300);
      for (const tone of NIGHT[bar].slice(0, 3)) note(bus.night, tone - 12, at, EIGHTH * 8, 'sawtooth', 0.025, 900);
    }
    if (beat === 0 || beat === 1) note(bus.tension, 33, at, 0.22, 'sine', beat === 0 ? 0.5 : 0.32);
    note(bus.tension, 62 + (bar % 2), at, EIGHTH * 0.9, 'sawtooth', 0.03, 1400);
  }

  function cue(notes, type, gap, length, volume) {
    const at = ctx.currentTime + 0.05;
    notes.forEach((midi, index) => note(bus.cue, midi, at + index * gap, length, type, volume, 3000));
  }

  /** Called every frame: follow the sky, the turn, the headline and the screen. */
  function update(app) {
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume();
    const now = ctx.currentTime;
    const inDuel = app.screen === 'duel' && app.duel;
    const night = inDuel ? app.feel.dial.nightAmount() : 0.3;
    const rivalTurn = inDuel && app.duel.winner === null && (app.duel.turn === 'rival' || Boolean(app.rivalQueue));
    const quiet = app.screen === 'results' ? 0.25 : 1;
    master.gain.setTargetAtTime(app.sound.isMuted() ? 0 : LEVEL, now, 0.3);
    bus.day.gain.setTargetAtTime((1 - night) * quiet * (rivalTurn ? 0.6 : 1), now, 0.6);
    bus.night.gain.setTargetAtTime(night * quiet * (rivalTurn ? 0.6 : 1), now, 0.6);
    bus.tension.gain.setTargetAtTime(rivalTurn ? 1 : 0, now, 0.4);
    if (next < now - 0.1) next = now + 0.05; // after a sleeping tab, pick up the beat instead of catching up
    while (next < now + 0.25) {
      playStep(next, step);
      next += EIGHTH;
      step += 1;
    }

    const headline = app.headline;
    if (headline && headline !== lastHeadline && /DESTROYS|VIGIL|SPRINGS/.test(headline.text) && headline.tone !== 'sky') {
      if (headline.tone === 'good') cue([74, 78, 81, 86], 'triangle', 0.06, 0.5, 0.2);
      else cue([62, 61, 56], 'sawtooth', 0.08, 0.45, 0.12);
    }
    lastHeadline = headline;
    if (app.screen === 'results' && lastScreen !== 'results') {
      if (app.journey?.status === 'won') cue([62, 66, 69, 74, 78, 81, 86], 'triangle', 0.11, 1.4, 0.22);
      else cue([69, 65, 62, 58, 57], 'sine', 0.22, 1.6, 0.2);
    }
    lastScreen = app.screen;
  }

  return { start, update, stepsPlayed: () => step, isRunning: () => Boolean(ctx) && ctx.state === 'running' };
}
