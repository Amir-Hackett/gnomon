// The ladder of rivals, weakest first. Each has its own deck, vigil, colours, sigil and habits; the
// last one breaks the rule the player has come to trust: its Cog creatures ignore the sky.

function deck(counts) {
  const ids = [];
  for (const [id, count] of Object.entries(counts)) for (let copy = 0; copy < count; copy += 1) ids.push(id);
  return ids;
}

export const RIVALS = [
  {
    id: 'wick',
    name: 'Wick the Lamplighter',
    title: 'RIVAL I',
    teaches: 'Burns bright by day. Wait for night.',
    vigil: 16,
    colour: '#e4572e',
    sigil: 'lamp',
    aggression: 0.7,
    deck: deck({ 'ember-fox': 3, 'kiln-boar': 3, 'sunhorn-ram': 2, 'pyre-hawk': 2, 'noon-drake': 1, 'burr-hog': 3, 'moss-tortoise': 2, 'briar-bear': 2, 'burning-glass': 2 }),
  },
  {
    id: 'marrow',
    name: 'Marrow, Tide Warden',
    title: 'RIVAL II',
    teaches: 'Sets veils. Attack the lane with no veil.',
    vigil: 18,
    colour: '#12a39a',
    sigil: 'wave',
    aggression: 0.5,
    deck: deck({ 'brine-newt': 3, 'shoal-eel': 3, 'tide-heron': 2, 'ebb-crab': 2, deepmaw: 1, 'burr-hog': 2, 'briar-bear': 1, 'mirror-pool': 2, 'briar-snare': 2, turnabout: 2 }),
  },
  {
    id: 'abbess',
    name: 'The Moth Abbess',
    title: 'RIVAL III',
    teaches: 'Hastens the sky to night. Strike by day.',
    vigil: 20,
    colour: '#9a5cf0',
    sigil: 'wings',
    aggression: 0.6,
    deck: deck({ 'dusk-moth': 3, 'gloam-owl': 3, 'hush-bat': 2, 'gloam-stag': 2, 'umbral-wyrm': 1, 'shoal-eel': 2, 'tide-heron': 1, 'owls-ambush': 2, moonwash: 2, 'hasten-the-sky': 2 }),
  },
  {
    id: 'stillwright',
    name: 'The Stillwright',
    title: 'LAST RIVAL',
    teaches: 'Its Cog creatures ignore the sky.',
    vigil: 22,
    colour: '#7c8799',
    sigil: 'gear',
    aggression: 0.8,
    deck: deck({ 'clock-raven': 3, 'brass-hound': 3, 'still-sentinel': 2, 'gear-colossus': 2, 'gloam-stag': 2, 'hush-bat': 2, 'briar-snare': 2, tollbell: 2, 'hex-of-ash': 2 }),
  },
];

export function rivalAt(index) {
  return RIVALS[Math.min(index, RIVALS.length - 1)];
}
