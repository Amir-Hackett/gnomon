// Named replays for the screenshots and the play-tests: each one is a seed and a list of inputs the
// real game plays through. Nothing here draws or edits a table; it only presses the buttons.

export const SCENES = {
  title: { seed: 7, replay: '' },
  cover: { seed: 7, replay: 'T,B,E,B,E,B,E,B,E', hover: '640,557' },
  win: { seed: 45, replay: 'T,R,G,D0,R,G,D0,R,G,D0,R,G', freeze: 1600 },
  loss: { seed: 9, replay: 'T,R,G,D0,R,G,D0,R,G,D0,R,G', freeze: 1800 },
};
