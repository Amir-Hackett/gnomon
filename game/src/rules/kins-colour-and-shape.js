// The five kins. Each has its own colour and its own sigil shape, so a cost gem or a veil's back
// tells its kin by colour and shape together, never by text alone.

export const KINS = {
  cinder: { id: 'cinder', name: 'CINDER', colour: '#e4572e', deep: '#8f2a10', shape: 'triangle', motto: 'strong by day' },
  tide: { id: 'tide', name: 'TIDE', colour: '#12a39a', deep: '#0b5b56', shape: 'circle', motto: 'strong at the turn' },
  moth: { id: 'moth', name: 'MOTH', colour: '#9a5cf0', deep: '#4b2490', shape: 'diamond', motto: 'strong by night' },
  thorn: { id: 'thorn', name: 'THORN', colour: '#4f9d32', deep: '#2a5a17', shape: 'square', motto: 'guards its lane' },
  cog: { id: 'cog', name: 'COG', colour: '#7c8799', deep: '#3b4352', shape: 'hexagon', motto: 'ignores the sky' },
};

export const KIN_ORDER = ['cinder', 'tide', 'moth', 'thorn', 'cog'];
