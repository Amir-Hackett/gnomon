// Between duels the player chooses one of three new cards for their deck. The offer leans toward
// the great FADE creatures and the tricks the starting deck lacks.
import { CARDS, PLAYABLE_CARD_IDS } from './card-catalogue.js';
import { createSeededRandom, shuffleInPlace } from './seeded-random.js';

const DRAFT_POOL = PLAYABLE_CARD_IDS.filter((id) => CARDS[id].kin !== 'cog');

export function draftOffer(seed, rung) {
  const random = createSeededRandom((seed ^ (rung * 2654435761)) >>> 0);
  const great = shuffleInPlace(DRAFT_POOL.filter((id) => (CARDS[id].keys ?? []).includes('FADE')), random);
  const rest = shuffleInPlace(DRAFT_POOL.filter((id) => !(CARDS[id].keys ?? []).includes('FADE')), random);
  return [great[0], rest[0], rest[1]];
}
