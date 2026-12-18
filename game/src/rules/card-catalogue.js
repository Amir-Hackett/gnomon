// Every card in the game. Creatures carry a SUN value (day) and a MOON value (night), a cost in
// hours, a kin and the body their silhouette is drawn from. Tricks are cast face-up; veils are set
// face-down and spring when their condition is met.
//
// Keywords: GUARD (+2 when defending), TWILIGHT (+2 for good when woken at dawn or dusk),
// FADE (wakes over one of your own creatures, which fades), SKYLESS (always fights with its
// higher value: the sky does not touch it).

function creature(id, name, kin, cost, sun, moon, body, keys = []) {
  return { id, name, kin, type: 'creature', cost, sun, moon, body, keys };
}

function trick(id, name, kin, cost, text, effect) {
  return { id, name, kin, type: 'trick', cost, text, effect };
}

function veil(id, name, kin, cost, text, trigger, effect) {
  return { id, name, kin, type: 'veil', cost, text, trigger, effect };
}

const LIST = [
  creature('ember-fox', 'Ember Fox', 'cinder', 1, 3, 1, 'fox'),
  creature('kiln-boar', 'Kiln Boar', 'cinder', 2, 4, 2, 'boar'),
  creature('sunhorn-ram', 'Sunhorn Ram', 'cinder', 3, 5, 2, 'ram', ['TWILIGHT']),
  creature('pyre-hawk', 'Pyre Hawk', 'cinder', 4, 6, 3, 'hawk'),
  creature('noon-drake', 'Noon Drake', 'cinder', 6, 10, 4, 'drake', ['FADE']),

  creature('brine-newt', 'Brine Newt', 'tide', 1, 2, 2, 'newt', ['TWILIGHT']),
  creature('shoal-eel', 'Shoal Eel', 'tide', 2, 3, 3, 'eel'),
  creature('tide-heron', 'Tide Heron', 'tide', 3, 4, 3, 'heron', ['TWILIGHT']),
  creature('ebb-crab', 'Ebb Crab', 'tide', 3, 2, 5, 'crab', ['GUARD']),
  creature('deepmaw', 'Deepmaw', 'tide', 6, 8, 8, 'whale', ['FADE']),

  creature('dusk-moth', 'Dusk Moth', 'moth', 1, 1, 3, 'moth'),
  creature('gloam-owl', 'Gloam Owl', 'moth', 2, 1, 4, 'owl'),
  creature('hush-bat', 'Hush Bat', 'moth', 3, 2, 5, 'bat', ['TWILIGHT']),
  creature('gloam-stag', 'Gloam Stag', 'moth', 4, 2, 7, 'stag'),
  creature('umbral-wyrm', 'Umbral Wyrm', 'moth', 6, 3, 11, 'wyrm', ['FADE']),

  creature('burr-hog', 'Burr Hog', 'thorn', 1, 2, 2, 'hog', ['GUARD']),
  creature('moss-tortoise', 'Moss Tortoise', 'thorn', 2, 2, 3, 'tortoise', ['GUARD']),
  creature('briar-bear', 'Briar Bear', 'thorn', 4, 5, 5, 'bear'),
  creature('old-gnarl', 'Old Gnarl', 'thorn', 5, 5, 6, 'treant', ['GUARD']),

  creature('clock-raven', 'Clock Raven', 'cog', 1, 3, 0, 'raven', ['SKYLESS']),
  creature('brass-hound', 'Brass Hound', 'cog', 2, 4, 1, 'hound', ['SKYLESS']),
  creature('still-sentinel', 'Still Sentinel', 'cog', 3, 1, 6, 'sentinel', ['SKYLESS', 'GUARD']),
  creature('gear-colossus', 'Gear Colossus', 'cog', 5, 8, 2, 'colossus', ['SKYLESS']),

  creature('ambush-owl', 'Ambush Owl', 'moth', 0, 2, 5, 'owl', ['TOKEN']),

  trick('burning-glass', 'Burning Glass', 'cinder', 1, '+3 SUN to your creature', 'sun+3'),
  trick('moonwash', 'Moonwash', 'moth', 1, '+3 MOON to your creature', 'moon+3'),
  trick('turnabout', 'Turnabout', 'tide', 2, "Swap a creature's SUN and MOON", 'swap'),
  trick('hex-of-ash', 'Hex of Ash', 'thorn', 2, 'CURSE -2 on a rival creature', 'curse2'),
  trick('hasten-the-sky', 'Hasten the Sky', 'tide', 3, 'Turn the sky dial one step now', 'hasten'),

  veil('mirror-pool', 'Mirror Pool', 'tide', 1, 'When attacked here: attacker -4', 'attacked', 'mirror'),
  veil('briar-snare', 'Briar Snare', 'thorn', 2, 'When attacked here: destroy an attacker of 5 or less', 'attacked', 'snare'),
  veil('owls-ambush', "Owl's Ambush", 'moth', 1, 'At dusk: an Ambush Owl 2/5 wakes here', 'dusk', 'ambush'),
  veil('tollbell', 'Tollbell', 'cinder', 1, 'When the rival wakes here: CURSE -2', 'wake', 'toll'),
  veil('dawn-ward', 'Dawn Ward', 'thorn', 1, 'At dawn: restore 4 vigil', 'dawn', 'ward'),
];

export const CARDS = Object.fromEntries(LIST.map((card) => [card.id, card]));

/** Every card a deck can hold (the token is made by a veil, never dealt). */
export const PLAYABLE_CARD_IDS = LIST.filter((card) => !(card.keys ?? []).includes('TOKEN')).map((card) => card.id);

export function cardDef(id) {
  const def = CARDS[id];
  if (!def) throw new Error(`unknown card ${id}`);
  return def;
}

export function hasKey(id, key) {
  return (CARDS[id].keys ?? []).includes(key);
}
