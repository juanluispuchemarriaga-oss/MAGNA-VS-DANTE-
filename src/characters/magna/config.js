export default {
  id: 'magna',
  name: 'MAGNA',
  title: 'Rey de los Bandidos',
  textureKey: 'magna-art',
    portraitKey: 'magna-portrait',
  rig: true,
  colors: {
    primary: 0x7fb4ff,
    secondary: 0x1b2340,
    accent: 0xe8c14a,
    glow: 0xbfd8ff
  },
  stats: {
    maxHealth: 1000,
    maxMana: 100,
    manaRegen: 6,
    walkSpeed: 190,
    runSpeed: 320,
    jumpForce: 620,
    weight: 1.15
  },
  ui: {
    description: 'Cadenas y control a media distancia.',
    stars: { power: 4, speed: 3, range: 5, control: 5 }
  }
};
