// Where everything sits on the 1280 x 800 table: the seats in the left corners with the great dial
// between them, three lanes on the felt, the hands at top and bottom, a tidy column on the right.

export const CARD = { w: 112, h: 157 };
export const HAND = { w: 138, h: 193 };
export const SMALL = { w: 50, h: 70 };
export const VEIL = { w: 52, h: 73 };

export const LANE_X = [540, 730, 920];
export const ROW_Y = { rival: 220, player: 452 };
export const VEIL_Y = { rival: 220, player: 452 };
export const VEIL_X = LANE_X.map((x) => x - 92);

export const DIAL = { x: 192, y: 428, r: 132 };
export const MERIDIAN = { x: 730, y: 344 };
export const HEADER_H = 64;

export const SEATS = { rival: { x: 22, y: 78, w: 282, h: 152 }, player: { x: 22, y: 630, w: 282, h: 154 } };
export const VIGIL_AT = { rival: { x: 160, y: 180 }, player: { x: 160, y: 734 } };
export const SKY_CHART = { x: 1004, y: 400, w: 260, h: 168 };
export const FORECAST_PANEL = { x: 1004, y: 238, w: 260, h: 156 };
export const END_TURN = { x: 1022, y: 578, w: 224, h: 54 };
export const DECK_AT = { player: { x: 1206, y: 714 }, rival: { x: 958, y: 112 } };
export const MUTE_AT = { x: 1250, y: 782 };
export const INTENT_LIST = { x: 1004, y: 80, w: 260, h: 150 };
export const HEADLINE = { x: 728, y: 568, w: 548, h: 58 };

export function laneCentre(who, lane) {
  return { x: LANE_X[lane], y: ROW_Y[who] };
}

export function veilCentre(who, lane) {
  return { x: VEIL_X[lane], y: VEIL_Y[who] + (who === 'rival' ? -34 : 34) };
}
