// A plain autopilot that plays one player turn with the real rules: block the rival's declared
// attacks, set veils where it will strike, cast tricks that turn a fight, then attack wherever the
// forecast does not fall. Scripted replays use it to reach a table; the play-tests use it to duel.
import { CARDS } from '../rules/card-catalogue.js';
import { forecastAttack, OUTCOME_FALLS, OUTCOME_BOTH } from '../rules/attack-forecast-with-every-modifier.js';
import { strengthBreakdown } from '../rules/cards-that-combine.js';
import { isNight } from '../rules/sky-dial-turns-every-round.js';
import { wakeCreature, wakeLanes } from '../rules/wake-a-creature.js';
import { setVeil, veilSlots } from '../rules/veil-a-card-face-down.js';
import { castTrick, trickTargets } from '../rules/tricks-change-sun-and-moon.js';
import { attack, canAttack } from '../rules/resolve-an-attack.js';

function threatenedLanes(duel) {
  return (duel.intent?.actions ?? []).filter((action) => action.kind === 'attack').map((action) => action.lane);
}

function valueNow(duel, id) {
  const def = CARDS[id];
  if ((def.keys ?? []).includes('SKYLESS')) return Math.max(def.sun, def.moon);
  return isNight(duel.skyIndex) ? def.moon : def.sun;
}

function bestWake(duel) {
  const side = duel.sides.player;
  const threatened = threatenedLanes(duel);
  let best = null;
  side.hand.forEach((card, index) => {
    for (const lane of wakeLanes(duel, 'player', index)) {
      let score = valueNow(duel, card.id) * 2 + CARDS[card.id].cost;
      if (threatened.includes(lane)) score += 5;
      if (!duel.sides.rival.lanes[lane]) score += 2;
      if (CARDS[card.id].keys?.includes('FADE')) score -= valueNow(duel, side.lanes[lane].id) * 2 + 2;
      if (!best || score > best.score) best = { score, index, lane };
    }
  });
  return best;
}

function bestTrick(duel) {
  const side = duel.sides.player;
  for (let index = 0; index < side.hand.length; index += 1) {
    const def = CARDS[side.hand[index].id];
    if (def.type !== 'trick') continue;
    const targets = trickTargets(duel, 'player', index);
    if (!targets.length) continue;
    if (def.effect === 'hasten') {
      const field = (sky) => side.lanes.reduce((sum, c) => sum + (c ? (isNight(sky) ? CARDS[c.id].moon : CARDS[c.id].sun) : 0), 0);
      if (field(duel.skyIndex + 1) - field(duel.skyIndex) >= 4) return { index, target: targets[0] };
      continue;
    }
    if (def.effect === 'curse2') {
      let pick = null;
      let top = -1;
      for (const option of targets) {
        const value = strengthBreakdown(duel.sides.rival, option.lane, 'idle', duel.skyIndex).total;
        if (value > top) { top = value; pick = option; }
      }
      if (pick) return { index, target: pick };
      continue;
    }
    if (def.effect === 'swap') {
      for (const option of targets) {
        if (option.who !== 'rival') continue;
        const creature = duel.sides.rival.lanes[option.lane];
        const now = valueNow(duel, creature.id);
        const after = isNight(duel.skyIndex) ? CARDS[creature.id].sun : CARDS[creature.id].moon;
        if (!creature.swapped && now - after >= 3) return { index, target: option };
      }
      continue;
    }
    const boostsNow = (def.effect === 'sun+3') !== isNight(duel.skyIndex);
    if (!boostsNow) continue;
    for (const option of targets) {
      const forecast = forecastAttack(duel, 'player', option.lane);
      if (forecast && canAttack(duel, 'player', option.lane) && (forecast.outcome === OUTCOME_FALLS || forecast.outcome === OUTCOME_BOTH)) return { index, target: option };
    }
  }
  return null;
}

export function autopilotPlayerTurn(duel) {
  const side = duel.sides.player;
  for (let guard = 0; guard < 12 && duel.winner === null; guard += 1) {
    const wake = bestWake(duel);
    if (wake && wakeCreature(duel, 'player', wake.index, wake.lane)) continue;
    const trick = bestTrick(duel);
    if (trick && castTrick(duel, 'player', trick.index, trick.target)) continue;
    const veilIndex = side.hand.findIndex((card, index) => veilSlots(duel, 'player', index).length > 0);
    if (veilIndex >= 0) {
      const slots = veilSlots(duel, 'player', veilIndex);
      const threatened = threatenedLanes(duel).filter((lane) => slots.includes(lane));
      if (setVeil(duel, 'player', veilIndex, threatened[0] ?? slots[0])) continue;
    }
    break;
  }
  for (let lane = 0; lane < side.lanes.length && duel.winner === null; lane += 1) {
    if (!canAttack(duel, 'player', lane)) continue;
    const forecast = forecastAttack(duel, 'player', lane);
    if (forecast.outcome === OUTCOME_FALLS) continue;
    attack(duel, 'player', lane);
  }
}
