// The state of one duel and the small helpers every rule shares: whose side is whose, making a
// card instance, emitting an event the view animates and plays a sound for.
import { DUEL_RULES } from './starting-deck.js';
import { createSeededRandom, shuffleInPlace } from './seeded-random.js';

export function otherSide(who) {
  return who === 'player' ? 'rival' : 'player';
}

function createSide(who, deckIds, vigil, duel) {
  const deck = deckIds.map((id) => makeCard(duel, id));
  shuffleInPlace(deck, duel.random);
  return {
    who,
    vigil,
    startVigil: vigil,
    hours: 0,
    maxHours: 0,
    turnsTaken: 0,
    deck,
    hand: [],
    discard: [],
    lanes: new Array(DUEL_RULES.lanes).fill(null),
    veils: new Array(DUEL_RULES.lanes).fill(null),
  };
}

export function makeCard(duel, id) {
  duel.nextUid += 1;
  return { uid: duel.nextUid, id };
}

/** A card in a lane becomes a creature: it keeps its uid (so the view slides the same card) and gains combat state. */
export function makeCreature(card) {
  return { uid: card.uid, id: card.id, sunMod: 0, moonMod: 0, curse: 0, swapped: false, twilight: false, drowsy: true, attacked: false };
}

export function createDuel({ seed, rival, playerDeck, playerVigil = DUEL_RULES.playerVigil }) {
  const duel = {
    seed,
    random: createSeededRandom(seed),
    nextUid: 0,
    round: 0,
    skyIndex: 0,
    turn: 'player',
    rival,
    sides: {},
    intent: null,
    winner: null,
    events: [],
    stats: { damageDealt: 0, damageTaken: 0, woken: 0, veilsSprung: 0, destroyed: 0, lost: 0, skyTurns: 0, tricks: 0 },
  };
  duel.sides.player = createSide('player', playerDeck, playerVigil, duel);
  duel.sides.rival = createSide('rival', rival.deck, rival.vigil, duel);
  return duel;
}

export function emit(duel, type, detail = {}) {
  duel.events.push({ type, ...detail });
}

export function takeEvents(duel) {
  const events = duel.events;
  duel.events = [];
  return events;
}
