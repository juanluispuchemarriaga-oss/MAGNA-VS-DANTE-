// NOTA: esta carpeta contiene el arte y el rig de DANTE (corona, pelaje y manto).
export default {
  id: 'dante',
  name: 'DANTE',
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
    maxHealth: 950,
    maxMana: 100,
    manaRegen: 7,
    walkSpeed: 230,
    runSpeed: 380,
    jumpForce: 680,
    weight: 0.95
  },
  ui: {
    description: 'Gravedad y golpes de gran impacto.',
    stars: { power: 5, speed: 4, range: 3, control: 4 }
  }
};
