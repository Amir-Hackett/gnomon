// The sky dial: four steps, one per round. Dawn and noon are day (creatures fight with SUN),
// dusk and midnight are night (creatures fight with MOON). Dawn and dusk are "the turn".

export const SKY_STEPS = ['DAWN', 'NOON', 'DUSK', 'MIDNIGHT'];

export function skyName(index) {
  return SKY_STEPS[((index % 4) + 4) % 4];
}

export function isNight(index) {
  const step = ((index % 4) + 4) % 4;
  return step === 2 || step === 3;
}

/** Dawn and dusk: the moments the sky changes side. TWILIGHT cards reward waking then. */
export function isTheTurn(index) {
  const step = ((index % 4) + 4) % 4;
  return step === 0 || step === 2;
}

/** The next `count` sky steps after `index`, for the forecast strip. */
export function forecastSky(index, count = 3) {
  const steps = [];
  for (let ahead = 1; ahead <= count; ahead += 1) steps.push((index + ahead) % 4);
  return steps;
}
