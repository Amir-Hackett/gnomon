// The rival plans its whole next turn at the start of yours and shows it: which creature it will
// wake and where, which trick it will cast, where it will set a veil (never which one), and which
// lanes will attack, each with a forecast. Then it does exactly that, so you can read it and answer
// with a blocker, a veil, a trick or a turn of the sky.
import { CARDS, hasKey } from './card-catalogue.js';
import { forecastAttack, OUTCOME_BOTH, OUTCOME_DESTROYS, OUTCOME_VIGIL } from './attack-forecast-with-every-modifier.js';
import { hoursForTurn } from './hours-to-summon.js';
import { isNight } from './sky-dial-turns-every-round.js';
import { wakeCreature, wakeLanes } from './wake-a-creature.js';
import { setVeil, veilSlots } from './veil-a-card-face-down.js';
import { castTrick, trickTargets } from './tricks-change-sun-and-moon.js';
import { strengthBreakdown } from './cards-that-combine.js';

/** A throwaway copy of the duel the planner can play forward with the real rules. */
export function simulationOf(duel) {
  return {
    seed: duel.seed,
    random: () => 0.5,
    nextUid: duel.nextUid,
    round: duel.round,
    skyIndex: duel.skyIndex,
    turn: duel.turn,
    rival: duel.rival,
    sides: structuredClone(duel.sides),
    intent: null,
    winner: duel.winner,
    events: [],
    stats: { ...duel.stats },
  };
}

/** The rival's side as it will stand when its turn begins: hours refilled, creatures awake. */
function startRivalTurnIn(sim) {
  const rival = sim.sides.rival;
  rival.hours = hoursForTurn(rival.turnsTaken + 1);
  for (const creature of rival.lanes) if (creature) { creature.drowsy = false; creature.attacked = false; }
}

function valueUnderSky(id, skyIndex) {
  const def = CARDS[id];
  if (hasKey(id, 'SKYLESS')) return Math.max(def.sun, def.moon);
  return isNight(skyIndex) ? def.moon : def.sun;
}

function handIndexOf(side, uid) {
  return side.hand.findIndex((card) => card.uid === uid);
}

/** Turn the sky early when the rival's own field is stronger under the next step than this one. */
function planHasten(sim, actions) {
  const rival = sim.sides.rival;
  const index = rival.hand.findIndex((card) => CARDS[card.id].effect === 'hasten' && CARDS[card.id].cost <= rival.hours);
  if (index < 0) return;
  const field = (sky, side) => side.lanes.reduce((sum, creature) => sum + (creature ? valueUnderSky(creature.id, sky) : 0), 0);
  const gain = field(sim.skyIndex + 1, rival) - field(sim.skyIndex, rival);
  const loss = field(sim.skyIndex + 1, sim.sides.player) - field(sim.skyIndex, sim.sides.player);
  if (gain - loss < 3) return;
  const uid = rival.hand[index].uid;
  if (castTrick(sim, 'rival', index, { who: null, lane: -1 })) actions.push({ kind: 'trick', uid, id: CARDS[rival.discard.at(-1).id].id, target: { who: null, lane: -1 } });
}

/** Wake the strongest creature it can afford, in the lane where it answers the player best. */
function planWakes(sim, actions) {
  const rival = sim.sides.rival;
  const player = sim.sides.player;
  for (let tries = 0; tries < 2; tries += 1) {
    let best = null;
    rival.hand.forEach((card, index) => {
      for (const lane of wakeLanes(sim, 'rival', index)) {
        const value = valueUnderSky(card.id, sim.skyIndex);
        let score = value * 2 + CARDS[card.id].cost;
        const facing = player.lanes[lane];
        if (facing) score += value >= strengthBreakdown(player, lane, 'idle', sim.skyIndex).total ? 4 : -3;
        else score += 1;
        if (hasKey(card.id, 'FADE')) score -= valueUnderSky(rival.lanes[lane].id, sim.skyIndex) * 2;
        if (!best || score > best.score) best = { score, uid: card.uid, id: card.id, lane };
      }
    });
    if (!best || best.score < 2) return;
    const index = handIndexOf(rival, best.uid);
    if (wakeCreature(sim, 'rival', index, best.lane)) actions.push({ kind: 'wake', uid: best.uid, id: best.id, lane: best.lane });
  }
}

/** Cast a trick where it turns a lost or even fight into a win, or curses the player's best creature. */
function planTricks(sim, actions) {
  const rival = sim.sides.rival;
  for (let index = rival.hand.length - 1; index >= 0; index -= 1) {
    const card = rival.hand[index];
    const def = CARDS[card.id];
    if (def.type !== 'trick' || def.effect === 'hasten') continue;
    const targets = trickTargets(sim, 'rival', index);
    if (targets.length === 0) continue;
    let target = null;
    if (def.effect === 'curse2' || def.effect === 'swap') {
      let bestValue = -1;
      for (const option of targets) {
        if (option.who !== 'player') continue;
        const value = strengthBreakdown(sim.sides.player, option.lane, 'idle', sim.skyIndex).total;
        if (value > bestValue) { bestValue = value; target = option; }
      }
      if (def.effect === 'swap' && target) {
        const creature = sim.sides.player.lanes[target.lane];
        const before = valueUnderSky(creature.id, sim.skyIndex);
        const after = isNight(sim.skyIndex) ? CARDS[creature.id].sun : CARDS[creature.id].moon;
        if (creature.swapped || after >= before - 1) target = null;
      }
    } else {
      for (const option of targets) {
        const forecast = forecastAttack(sim, 'rival', option.lane);
        const boost = (def.effect === 'sun+3') !== isNight(sim.skyIndex) ? 3 : 0;
        if (forecast && forecast.defend && boost && forecast.outcome !== OUTCOME_DESTROYS && forecast.attack.total + boost > forecast.defend.total) { target = option; break; }
      }
    }
    if (!target) continue;
    if (castTrick(sim, 'rival', index, target)) actions.push({ kind: 'trick', uid: card.uid, id: card.id, target });
  }
}

/** Set a veil behind the lane the player threatens most. */
function planVeils(sim, actions) {
  const rival = sim.sides.rival;
  const player = sim.sides.player;
  for (let index = rival.hand.length - 1; index >= 0; index -= 1) {
    const card = rival.hand[index];
    const slots = veilSlots(sim, 'rival', index);
    if (slots.length === 0) continue;
    const trigger = CARDS[card.id].trigger;
    let lane = slots[0];
    let best = -Infinity;
    for (const slot of slots) {
      let score = player.lanes[slot] ? valueUnderSky(player.lanes[slot].id, sim.skyIndex) : 0;
      if (trigger === 'dusk' && rival.lanes[slot]) score -= 4;
      if (trigger === 'wake' && !player.lanes[slot]) score += 3;
      if (score > best) { best = score; lane = slot; }
    }
    if (setVeil(sim, 'rival', index, lane)) actions.push({ kind: 'veil', uid: card.uid, id: card.id, lane });
  }
}

/** Attack down every lane where it wins, hits vigil, or (when bold) trades evenly. */
function planAttacks(sim, actions, awake) {
  for (let lane = 0; lane < sim.sides.rival.lanes.length; lane += 1) {
    const creature = sim.sides.rival.lanes[lane];
    if (!creature || !awake.has(creature.uid)) continue;
    const forecast = forecastAttack(sim, 'rival', lane);
    const bold = sim.rival.aggression >= 0.6;
    let go = forecast.outcome === OUTCOME_VIGIL || forecast.outcome === OUTCOME_DESTROYS || (bold && forecast.outcome === OUTCOME_BOTH);
    if (go && forecast.veiled && !bold && forecast.outcome !== OUTCOME_VIGIL) go = false;
    if (go) actions.push({ kind: 'attack', lane, uid: creature.uid });
  }
}

export function planRivalIntent(duel) {
  const sim = simulationOf(duel);
  startRivalTurnIn(sim);
  const awake = new Set(sim.sides.rival.lanes.filter(Boolean).map((creature) => creature.uid));
  const actions = [];
  planHasten(sim, actions);
  planWakes(sim, actions);
  planTricks(sim, actions);
  planVeils(sim, actions);
  planAttacks(sim, actions, awake);
  return { actions, skyIndex: sim.skyIndex, planRound: duel.round };
}

/**
 * The rival's attacks as they would land right now, given everything the player has done since the
 * plan: the planned wakes and tricks are played forward on a copy, then each declared attack is
 * forecast. The arrows over the lanes draw from this.
 */
export function previewIntent(duel) {
  if (!duel.intent) return [];
  const sim = simulationOf(duel);
  startRivalTurnIn(sim);
  const previews = [];
  for (const action of duel.intent.actions) {
    if (action.kind === 'attack') {
      const creature = sim.sides.rival.lanes[action.lane];
      if (!creature || creature.uid !== action.uid) { previews.push({ action, forecast: null, gone: true }); continue; }
      previews.push({ action, forecast: forecastAttack(sim, 'rival', action.lane), gone: false });
    } else {
      applyRivalAction(sim, action);
      previews.push({ action, forecast: null, gone: false });
    }
  }
  return previews;
}

/** Carry out one planned action on `duel` with the real rules; a planned action the board no longer allows is skipped. */
export function applyRivalAction(duel, action) {
  const rival = duel.sides.rival;
  if (action.kind === 'attack') {
    const creature = rival.lanes[action.lane];
    if (!creature || creature.uid !== action.uid) return false;
    return null;
  }
  const index = handIndexOf(rival, action.uid);
  if (index < 0) return false;
  if (action.kind === 'wake') {
    const lanes = wakeLanes(duel, 'rival', index);
    const lane = lanes.includes(action.lane) ? action.lane : lanes[0];
    return lane === undefined ? false : wakeCreature(duel, 'rival', index, lane);
  }
  if (action.kind === 'veil') {
    const slots = veilSlots(duel, 'rival', index);
    const lane = slots.includes(action.lane) ? action.lane : slots[0];
    return lane === undefined ? false : setVeil(duel, 'rival', index, lane);
  }
  if (action.kind === 'trick') return castTrick(duel, 'rival', index, action.target);
  return false;
}
