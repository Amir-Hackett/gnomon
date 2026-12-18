// The game's sound cues, each a short recipe of tones and noise: a deal, a flip, a snap into a
// lane, an attack, a strike, the dial's turn, a veil springing, a win sting and a loss.

export const CUES = {
  deal: ({ hiss }) => hiss({ length: 0.08, volume: 0.25, from: 3200, to: 1800, q: 2 }),
  flip: ({ hiss }) => hiss({ length: 0.1, volume: 0.22, from: 1200, to: 4200, q: 3 }),
  snap: ({ tone, hiss }) => {
    tone({ type: 'triangle', from: 180, to: 70, length: 0.12, volume: 0.5 });
    hiss({ length: 0.04, volume: 0.3, from: 5000, q: 1 });
  },
  wake: ({ tone }) => {
    tone({ type: 'triangle', from: 330, to: 495, length: 0.18, volume: 0.25 });
    tone({ type: 'sine', from: 660, length: 0.25, start: 0.06, volume: 0.15 });
  },
  attack: ({ hiss, tone }) => {
    hiss({ length: 0.25, volume: 0.35, from: 600, to: 3600, q: 1.5 });
    tone({ type: 'sawtooth', from: 220, to: 90, length: 0.22, volume: 0.12 });
  },
  strike: ({ tone, hiss }) => {
    tone({ type: 'sine', from: 120, to: 40, length: 0.3, volume: 0.7 });
    hiss({ length: 0.18, volume: 0.4, from: 900, to: 200, q: 0.8, type: 'lowpass' });
  },
  shatter: ({ hiss, tone }) => {
    hiss({ length: 0.35, volume: 0.35, from: 6000, to: 1500, q: 0.7, type: 'highpass' });
    tone({ type: 'square', from: 300, to: 60, length: 0.25, volume: 0.1 });
  },
  dial: ({ tone }) => {
    tone({ type: 'sine', from: 523, length: 0.9, volume: 0.25 });
    tone({ type: 'sine', from: 784, length: 1.1, start: 0.12, volume: 0.18 });
    tone({ type: 'triangle', from: 1046, length: 0.6, start: 0.24, volume: 0.08 });
  },
  spring: ({ tone, hiss }) => {
    hiss({ length: 0.3, volume: 0.3, from: 300, to: 5000, q: 4 });
    tone({ type: 'triangle', from: 392, to: 784, length: 0.3, volume: 0.25 });
  },
  boost: ({ tone }) => {
    tone({ type: 'sine', from: 600, to: 900, length: 0.2, volume: 0.2 });
  },
  win: ({ tone }) => {
    [523, 659, 784, 1046].forEach((note, index) => tone({ type: 'triangle', from: note, length: 0.5, start: index * 0.11, volume: 0.3 }));
    tone({ type: 'sine', from: 1568, length: 1.4, start: 0.45, volume: 0.15 });
  },
  lose: ({ tone }) => {
    [392, 349, 311, 262].forEach((note, index) => tone({ type: 'sine', from: note, to: note * 0.97, length: 0.6, start: index * 0.22, volume: 0.25 }));
  },
  click: ({ tone }) => tone({ type: 'square', from: 900, to: 600, length: 0.05, volume: 0.08 }),
};
