// Where everything sits on the 1280 x 800 table. Rival above, player below, the sky dial between
// them on the line where the day half meets the night half.

export const CARD = { w: 116, h: 158 };
export const SMALL = { w: 56, h: 78 };
export const VEIL = { w: 58, h: 80 };

export const LANE_X = [430, 640, 850];
export const ROW_Y = { rival: 213, player: 557 };
export const VEIL_Y = { rival: 213, player: 557 };
export const VEIL_X = LANE_X.map((x) => x - 98);

export const DIAL = { x: 640, y: 385, r: 82 };
export const HEADER_H = 44;

export const VIGIL_AT = { rival: { x: 104, y: 210 }, player: { x: 104, y: 560 } };
export const HOURS_AT = { rival: { x: 196, y: 262 }, player: { x: 196, y: 612 } };
export const SKY_STRIP = { x: 26, y: 322, w: 270, h: 128 };
export const FORECAST_PANEL = { x: 968, y: 300, w: 296, h: 174 };
export const END_TURN = { x: 1040, y: 520, w: 210, h: 64 };
export const DECK_AT = { player: { x: 1200, y: 712 }, rival: { x: 1200, y: 88 } };
export const DISCARD_AT = { player: { x: 1100, y: 712 }, rival: { x: 1100, y: 88 } };
export const MUTE_AT = { x: 1240, y: 22 };

export function laneCentre(who, lane) {
  return { x: LANE_X[lane], y: ROW_Y[who] };
}

export function veilCentre(who, lane) {
  return { x: VEIL_X[lane], y: VEIL_Y[who] + (who === 'rival' ? -34 : 34) };
}

/** The player's hand, fanned on a shallow arc along the bottom edge. */
export function handSlot(index, count, lifted) {
  const spacing = Math.min(104, 640 / Math.max(1, count));
  const offset = index - (count - 1) / 2;
  return {
    x: 640 + offset * spacing,
    y: 712 + Math.abs(offset) * Math.abs(offset) * 3 - (lifted ? 46 : 0),
    rot: offset * 0.045,
  };
}

/** The rival's hand: small card backs along the top edge. */
export function rivalHandSlot(index, count) {
  const spacing = Math.min(44, 300 / Math.max(1, count));
  const offset = index - (count - 1) / 2;
  return { x: 640 + offset * spacing, y: 88 - Math.abs(offset) * 1.5, rot: -offset * 0.04 };
}
