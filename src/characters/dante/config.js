// NOTA: esta carpeta contiene el arte de MAGNA (cabello morado, gafas, capa del Toro Negro).
export default {
  id: 'magna',
  name: 'MAGNA',
  title: 'Señor de las Cadenas',
  textureKey: 'dante-art',
  portraitKey: 'dante-portrait',
  colors: {
    primary: 0xb48cff,
    secondary: 0x1a1a2e,
    accent: 0xffd34a,
    glow: 0xd9c2ff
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
