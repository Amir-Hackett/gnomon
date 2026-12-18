// Turning the dial one step: at the start of every round, or early with Hasten the Sky. Reaching
// dawn or dusk springs the veils that wait for it.
import { emit } from './duel-state.js';
import { skyName } from './sky-dial-turns-every-round.js';
import { springOnSky } from './veils-spring-when-triggered.js';

export function advanceSky(duel, reason) {
  duel.skyIndex = (duel.skyIndex + 1) % 4;
  duel.stats.skyTurns += 1;
  emit(duel, 'sky-turn', { skyIndex: duel.skyIndex, reason });
  springOnSky(duel, skyName(duel.skyIndex));
}
