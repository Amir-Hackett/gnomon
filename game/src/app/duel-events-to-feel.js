// Rules events turned into feel: lunge and whoosh, shards and crack, shake and red numbers, a flip
// and chime for veils, a bell when the sky turns.
import { CARDS } from '../rules/card-catalogue.js';
import { KINS } from '../rules/kins-colour-and-shape.js';
import { startLunge } from '../feel/attack-lunge-with-trail.js';
import { CUES } from '../sound/sound-cues.js';
import { MERIDIAN, VIGIL_AT, laneCentre, veilCentre } from '../view/table-layout.js';

export function playDuelEvents(app, events) {
  const { sprites, sparks, words, dial, shake, strikes } = app.feel;
  let dealt = 0;
  let striking = null;
  for (const event of events) {
    const foe = event.who === 'player' ? 'rival' : 'player';
    switch (event.type) {
      case 'clash': {
        const label = event.total > event.guard ? 'DESTROYED' : event.total < event.guard ? 'BLOCKED' : 'BOTH FALL';
        strikes.start(laneCentre(event.who, event.lane), laneCentre(foe, event.lane), KINS[CARDS[event.id].kin].colour, label, event.who === 'player' ? '#ffe27a' : '#ff6b5e');
        break;
      }
      case 'draw':
        if (dealt++ < 1) app.sound.play(CUES.deal);
        break;
      case 'wake': {
        app.sound.play(CUES.wake);
        const at = laneCentre(event.who, event.lane);
        if (event.twilight) words.float(at.x, at.y - 40, '+2 TWILIGHT', '#f59bd0', 24);
        if (event.token) sparks.burst(at.x, at.y, KINS.moth.colour, 30);
        break;
      }
      case 'attack': {
        const sprite = sprites.get(event.uid);
        const to = event.target === 'creature' ? laneCentre(foe, event.lane) : { x: VIGIL_AT[foe].x + 60, y: VIGIL_AT[foe].y };
        if (sprite) startLunge(sprite, to.x, to.y);
        striking = event;
        app.sound.play(CUES.attack);
        break;
      }
      case 'destroy': {
        const at = laneCentre(event.who, event.lane);
        sparks.burst(at.x, at.y, KINS[CARDS[event.id].kin].colour, 36, 320, 7);
        sparks.burst(at.x, at.y, '#fff3c4', 14, 200, 4);
        app.sound.play(CUES.shatter);
        break;
      }
      case 'vigil': {
        const at = VIGIL_AT[event.who];
        if (event.change < 0 && striking) strikes.start(laneCentre(striking.who, striking.lane), { x: at.x + 40, y: at.y - 20 }, KINS[CARDS[striking.id].kin].colour, `${event.change}`, '#ff4b3e');
        else words.float(at.x, at.y - 70, `${event.change > 0 ? '+' : ''}${event.change}`, event.change > 0 ? '#4be08a' : '#ff4b3e', 44);
        if (event.change < 0) {
          app.flash[event.who] = 1;
          shake.kick(Math.min(14, 3 - event.change));
          sparks.burst(at.x, at.y, '#ff6b3e', 20, 260);
          app.sound.play(CUES.strike);
        }
        break;
      }
      case 'veil-spring': {
        sprites.reveal(event.uid, 1.3);
        const at = veilCentre(event.who, event.lane);
        sparks.burst(at.x, at.y, KINS[CARDS[event.id].kin].colour, 26, 240);
        app.sound.play(CUES.spring);
        break;
      }
      case 'sky-turn':
        dial.aim(event.skyIndex);
        app.sound.play(CUES.dial);
        break;
      case 'boost': {
        const at = laneCentre(event.who, event.lane);
        words.float(at.x, at.y - 30, event.label, event.label.includes('CURSE') ? '#ff6b5e' : '#ffe27a', 26);
        app.sound.play(CUES.boost);
        break;
      }
      case 'trick': {
        if (event.who === 'rival') sprites.reveal(event.uid, 1.3, { x: MERIDIAN.x, y: MERIDIAN.y, scale: 1, rot: 0 });
        break;
      }
      case 'fade': {
        const at = laneCentre(event.who, event.lane);
        words.float(at.x, at.y, 'FADES', '#c9b8ff', 26);
        break;
      }
      case 'burn':
        words.float(640, 640, 'HAND FULL: BURNED', '#ff8a5e', 22);
        break;
      case 'duel-over':
        app.overTimer = 2.2;
        app.sound.play(event.winner === 'player' ? CUES.win : CUES.lose);
        break;
      default:
        break;
    }
  }
}
