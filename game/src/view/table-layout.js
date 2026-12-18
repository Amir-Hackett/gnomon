// Where everything sits on the 1280 x 800 table: the seats in the left corners with the great dial
// between them, three lanes on the felt, the hands at top and bottom, a tidy column on the right.

export const CARD = { w: 112, h: 157 };
export const HAND = { w: 138, h: 193 };
export const SMALL = { w: 50, h: 70 };
export const VEIL = { w: 52, h: 73 };

export const LANE_X = [540, 730, 920];
export const ROW_Y = { rival: 226, player: 462 };
export const VEIL_Y = { rival: 226, player: 462 };
export const VEIL_X = LANE_X.map((x) => x - 92);

export const DIAL = { x: 192, y: 428, r: 132 };
export const MERIDIAN = { x: 730, y: 344 };
export const HEADER_H = 64;

export const SEATS = { rival: { x: 22, y: 78, w: 250, h: 150 }, player: { x: 22, y: 630, w: 250, h: 154 } };
export const VIGIL_AT = { rival: { x: 70, y: 152 }, player: { x: 70, y: 706 } };
export const SKY_STRIP = { x: 1004, y: 412, w: 260, h: 98 };
export const FORECAST_PANEL = { x: 1004, y: 238, w: 260, h: 166 };
export const END_TURN = { x: 1022, y: 526, w: 224, h: 62 };
export const DECK_AT = { player: { x: 1206, y: 714 }, rival: { x: 958, y: 112 } };
export const MUTE_AT = { x: 1250, y: 782 };
export const INTENT_LIST = { x: 1004, y: 80, w: 260, h: 150 };
export const HEADLINE = { x: 730, y: 572, w: 560, h: 46 };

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
  const spacing = Math.min(38, 260 / Math.max(1, count));
  const offset = index - (count - 1) / 2;
  return { x: 640 + offset * spacing, y: 98 - Math.abs(offset) * 1.5, rot: -offset * 0.04 };
}
