// One headline per moment, with its number: what the last play did ("HUSH BAT DESTROYS GLOAM OWL",
// 7 vs 6), else what the card in hand will do, else the rival's sharpest declared threat, else
// whose turn it is. Attack numbers are the totals the rules struck with.
import { CARDS } from '../rules/card-catalogue.js';
import { OUTCOME_BOTH, OUTCOME_DESTROYS, OUTCOME_FALLS, OUTCOME_VIGIL } from '../rules/attack-forecast-with-every-modifier.js';
import { skyName } from '../rules/sky-dial-turns-every-round.js';
import { rulesLine } from '../view/draw-card-face.js';

const HOLD = 2.4;
const VEIL_NUMBERS = { 'mirror-pool': '-4', 'briar-snare': '5', 'owls-ambush': '2/5', tollbell: '-2', 'dawn-ward': '+4' };

const nameOf = (id) => CARDS[id].name.toUpperCase();

export function announce(app, text, number, tone) {
  app.headline = { text, number, tone, at: app.time };
}

/** Turn this frame's rules events into the moment's headline (the most decisive one wins). */
export function headlineFromEvents(app, events) {
  let best = null;
  const offer = (rank, text, number, tone) => { if (!best || rank >= best.rank) best = { rank, text, number, tone }; };
  let striking = null;
  for (const event of events) {
    const mine = event.who === 'player';
    if (event.type === 'clash') {
      striking = { who: event.who, id: event.id, number: `${event.total} vs ${event.guard}` };
    } else if (event.type === 'attack') {
      striking = null;
    } else if (event.type === 'destroy' && striking) {
      const number = striking.number;
      if (event.who !== striking.who) offer(5, `${striking.id ? nameOf(striking.id) : 'IT'} DESTROYS ${nameOf(event.id)}`, number, striking.who === 'player' ? 'good' : 'threat');
      else offer(4, `${nameOf(event.id)} FALLS`, number, striking.who === 'player' ? 'threat' : 'good');
    } else if (event.type === 'vigil' && event.change < 0) {
      offer(5, mine ? 'THE RIVAL STRIKES YOUR VIGIL' : 'YOU STRIKE THE RIVAL\'S VIGIL', `${event.change}`, mine ? 'threat' : 'good');
    } else if (event.type === 'vigil') {
      offer(3, mine ? 'YOUR VIGIL IS RESTORED' : 'THE RIVAL\'S VIGIL IS RESTORED', `+${event.change}`, mine ? 'good' : 'threat');
    } else if (event.type === 'veil-spring') {
      offer(4, `${mine ? 'YOUR' : 'RIVAL'} ${nameOf(event.id)} SPRINGS`, VEIL_NUMBERS[event.id] ?? '', mine ? 'good' : 'threat');
    } else if (event.type === 'trick') {
      offer(3, `${mine ? '' : 'RIVAL CASTS '}${nameOf(event.id)}: ${rulesLine(event.id).toUpperCase()}`, CARDS[event.id].cost, mine ? 'good' : 'threat');
    } else if (event.type === 'boost') {
      offer(2, `${event.label} ON ${nameOf(app.duel.sides[event.who].lanes[event.lane]?.id ?? 'ambush-owl')}`, event.label.split(' ')[0], event.label.includes('CURSE') ? 'threat' : 'good');
    } else if (event.type === 'sky-turn') {
      offer(2, `THE SKY TURNS TO ${skyName(event.skyIndex)}`, `${app.duel.round}`, 'sky');
    } else if (event.type === 'wake') {
      offer(1, `${mine ? 'YOU WAKE' : 'THE RIVAL WAKES'} ${nameOf(event.id)}`, `${CARDS[event.id].cost}`, mine ? 'good' : 'threat');
    }
  }
  if (best) announce(app, best.text, best.number, best.tone);
}

function sharpestThreat(app) {
  const duel = app.duel;
  let best = null;
  for (const { action, forecast, gone } of app.previews) {
    if (action.kind !== 'attack' || gone || !forecast) continue;
    const rank = forecast.outcome === OUTCOME_DESTROYS ? 20 : forecast.outcome === OUTCOME_VIGIL ? 10 + forecast.attack.total : forecast.outcome === OUTCOME_BOTH ? 5 : 0;
    if (!best || rank > best.rank) best = { rank, lane: action.lane, forecast };
  }
  if (!best) return null;
  const attacker = duel.sides.rival.lanes[best.lane];
  const defender = duel.sides.player.lanes[best.lane];
  const who = attacker ? nameOf(attacker.id) : 'THE RIVAL';
  const { outcome, short } = best.forecast;
  if (outcome === OUTCOME_VIGIL) return { text: `${who} WILL STRIKE YOUR VIGIL`, number: `-${best.forecast.attack.total}`, tone: 'threat' };
  if (outcome === OUTCOME_DESTROYS) return { text: `${who} WILL DESTROY ${nameOf(defender.id)}`, number: short, tone: 'threat' };
  if (outcome === OUTCOME_FALLS) return { text: `${who} WILL FALL TO ${nameOf(defender.id)}`, number: short, tone: 'good' };
  return { text: `${who} AND ${nameOf(defender.id)} WILL TRADE`, number: short, tone: 'sky' };
}

/** The headline to show now, or null. */
export function chooseHeadline(app) {
  const duel = app.duel;
  if (app.headline && app.time - app.headline.at < HOLD) return app.headline;
  if (duel.winner !== null) return app.headline;
  if (duel.turn !== 'player' || app.rivalQueue) return { text: 'THE RIVAL ACTS AS IT DECLARED', number: '', tone: 'threat' };
  const card = app.ui.selected !== null ? duel.sides.player.hand[app.ui.selected] : null;
  if (card) {
    const def = CARDS[card.id];
    const affordable = def.cost <= duel.sides.player.hours;
    const where = def.type === 'creature' ? 'CHOOSE A LANE' : def.type === 'veil' ? 'CHOOSE A VEIL SLOT' : 'CHOOSE ITS TARGET';
    return { text: `${nameOf(card.id)}: ${affordable ? where : 'NOT ENOUGH HOURS'}`, number: `${def.cost}`, tone: affordable ? 'good' : 'threat' };
  }
  return sharpestThreat(app) ?? { text: `YOUR TURN: ${duel.sides.player.hours} HOURS TO SPEND`, number: `${duel.round}`, tone: 'sky' };
}
