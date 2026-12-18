// Every sound is made in code with Web Audio: tones and filtered noise, shaped by envelopes. The
// audio starts on the first click or key (browsers require it), can be muted with M, and nothing
// in the game depends on hearing it.

export function createSound() {
  let context = null;
  let master = null;
  let noise = null;
  let muted = false;

  function unlock() {
    if (context) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    try {
      context = new AudioContextClass();
      master = context.createGain();
      master.gain.value = muted ? 0 : 0.5;
      master.connect(context.destination);
      noise = context.createBuffer(1, context.sampleRate, context.sampleRate);
      const data = noise.getChannelData(0);
      let seed = 7;
      for (let index = 0; index < data.length; index += 1) {
        seed = (seed * 16807) % 2147483647;
        data[index] = (seed / 2147483647) * 2 - 1;
      }
    } catch {
      context = null;
    }
  }

  function tone({ type = 'sine', from, to = from, start = 0, length = 0.2, volume = 0.4 }) {
    const at = context.currentTime + start;
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, at);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), at + length);
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(volume, at + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    osc.connect(gain).connect(master);
    osc.start(at);
    osc.stop(at + length + 0.05);
  }

  function hiss({ start = 0, length = 0.15, volume = 0.3, from = 2000, to = from, q = 1, type = 'bandpass' }) {
    const at = context.currentTime + start;
    const source = context.createBufferSource();
    source.buffer = noise;
    const filter = context.createBiquadFilter();
    filter.type = type;
    filter.Q.value = q;
    filter.frequency.setValueAtTime(from, at);
    filter.frequency.exponentialRampToValueAtTime(Math.max(40, to), at + length);
    const gain = context.createGain();
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(volume, at + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    source.connect(filter).connect(gain).connect(master);
    source.start(at);
    source.stop(at + length + 0.05);
  }

  function play(cue) {
    if (!context || muted) return;
    if (context.state === 'suspended') context.resume();
    cue({ tone, hiss });
  }

  function toggleMute() {
    muted = !muted;
    if (master) master.gain.value = muted ? 0 : 0.5;
    return muted;
  }

  return { unlock, play, toggleMute, isMuted: () => muted };
}
