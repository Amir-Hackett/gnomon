// The twenty cards every journey starts with: a little of each of the four sky kins, two tricks
// and two veils. The great FADE creatures only come from the choices between duels.

export const STARTING_DECK = [
  'ember-fox', 'ember-fox', 'kiln-boar', 'sunhorn-ram', 'pyre-hawk',
  'brine-newt', 'brine-newt', 'shoal-eel', 'tide-heron',
  'dusk-moth', 'dusk-moth', 'gloam-owl', 'gloam-stag',
  'burr-hog', 'moss-tortoise', 'briar-bear',
  'burning-glass', 'moonwash',
  'mirror-pool', 'owls-ambush',
];

export const DUEL_RULES = {
  lanes: 3,
  startingHand: 5,
  handLimit: 8,
  maxHours: 8,
  playerVigil: 20,
  emptyDeckDamage: 2,
  bondBonus: 2,
  guardBonus: 2,
  twilightBonus: 2,
  roundLimit: 40,
};
