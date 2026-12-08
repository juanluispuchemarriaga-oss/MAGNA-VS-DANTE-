// Poses de Magna. Lo que no se indica vuelve a reposo (0).
// Raíz: x, y (px), rot (grados; positivo = inclinarse hacia adelante), sx, sy.
// Huesos: arm, fore, armFar, foreFar, thigh, shin, thighFar, shinFar, head, cape, fur.
// En brazos y piernas: negativo = hacia adelante, positivo = hacia atrás.

const f = (pose, ms, tau = 70) => ({ pose, ms, tau });

// ---- Animaciones en bucle / estáticas por estado ----
export const MAGNA_STATES = {
  idle: {
    loop: true,
    frames: [
      f({ y: 0, arm: 6, fore: -30, armFar: -8, foreFar: -50, thigh: 4, shin: -4, thighFar: -6, shinFar: 6, cape: 2, fur: 0 }, 700, 260),
      f({ y: 4, rot: 1, arm: 8, fore: -36, armFar: -10, foreFar: -56, thigh: 5, shin: -2, thighFar: -7, shinFar: 8, head: 2, cape: -2, fur: 2 }, 700, 260)
    ]
  },
  walk: {
    loop: true,
    frames: [
      f({ rot: 3, arm: 22, fore: -30, armFar: -24, foreFar: -40, thigh: -26, shin: 10, thighFar: 22, shinFar: 28, cape: 6 }, 130, 60),
      f({ y: -8, rot: 3, arm: 4, fore: -30, armFar: -4, foreFar: -40, thigh: 0, shin: 34, thighFar: -4, shinFar: 6, cape: 10 }, 130, 60),
      f({ rot: 3, arm: -24, fore: -40, armFar: 22, foreFar: -30, thigh: 22, shinFar: 10, shin: 28, thighFar: -26, cape: 6 }, 130, 60),
      f({ y: -8, rot: 3, arm: -4, fore: -40, armFar: 4, foreFar: -30, thigh: -4, shin: 6, thighFar: 0, shinFar: 34, cape: 10 }, 130, 60)
    ]
  },
  run: {
    loop: true,
    frames: [
      f({ rot: 14, x: 6, arm: 50, fore: -80, armFar: -60, foreFar: -90, thigh: -58, shin: 40, thighFar: 40, shinFar: 70, cape: 28, head: -6 }, 90, 45),
      f({ y: -22, rot: 14, x: 6, arm: 10, fore: -80, armFar: -10, foreFar: -90, thigh: -10, shin: 80, thighFar: -10, shinFar: 20, cape: 36, head: -6 }, 90, 45),
      f({ rot: 14, x: 6, arm: -60, fore: -90, armFar: 50, foreFar: -80, thigh: 40, shin: 70, thighFar: -58, shinFar: 40, cape: 28, head: -6 }, 90, 45),
      f({ y: -22, rot: 14, x: 6, arm: -10, fore: -90, armFar: 10, foreFar: -80, thigh: -10, shin: 20, thighFar: -10, shinFar: 80, cape: 36, head: -6 }, 90, 45)
    ]
  },
  dash: {
    loop: true,
    frames: [f({ rot: 26, x: 24, y: 14, arm: 70, fore: -20, armFar: 60, foreFar: -20, thigh: -70, shin: 50, thighFar: 50, shinFar: 40, cape: 60, head: -14, fur: 10 }, 200, 40)]
  },
  backdash: {
    loop: true,
    frames: [f({ rot: -14, x: -16, y: -14, arm: -30, fore: -70, armFar: -20, foreFar: -80, thigh: -30, shin: 60, thighFar: -10, shinFar: 50, cape: -30, head: 6 }, 220, 40)]
  },
  jump: {
    loop: true,
    frames: [f({ y: -6, rot: 2, arm: -50, fore: -60, armFar: -60, foreFar: -70, thigh: -60, shin: 80, thighFar: -30, shinFar: 60, cape: 40 }, 200, 70)]
  },
  fall: {
    loop: true,
    frames: [f({ y: 0, rot: -2, arm: -110, fore: -20, armFar: -100, foreFar: -20, thigh: -20, shin: 24, thighFar: 12, shinFar: 10, cape: -40, head: -4 }, 200, 90)]
  },
  land: {
    loop: true,
    frames: [f({ sy: 0.88, sx: 1.1, y: 0, rot: 6, arm: 30, fore: -50, armFar: 20, foreFar: -50, thigh: -50, shin: 70, thighFar: -40, shinFar: 60, cape: 10 }, 120, 40)]
  },
  block: {
    loop: true,
    frames: [f({ rot: 4, x: -4, arm: -80, fore: -110, armFar: -70, foreFar: -120, thigh: -12, shin: 12, thighFar: 16, shinFar: 6, head: -6, cape: -6 }, 200, 50)]
  },
  blockstun: {
    loop: true,
    frames: [f({ rot: -4, x: -14, arm: -84, fore: -118, armFar: -74, foreFar: -126, thigh: -16, shin: 16, thighFar: 20, shinFar: 8, head: -10, cape: -14 }, 200, 30)]
  },
  hitstun: {
    loop: true,
    frames: [f({ rot: -16, x: -18, arm: 40, fore: -20, armFar: 50, foreFar: -10, thigh: 6, shin: 10, thighFar: -8, shinFar: 16, head: -26, cape: -30, fur: -8 }, 200, 30)]
  },
  knockdown: {
    loop: true,
    frames: [f({ rot: -86, x: -50, y: 196, arm: -30, fore: -20, armFar: 20, foreFar: -10, thigh: 8, shin: 10, thighFar: -6, shinFar: 14, head: -10, cape: 30 }, 300, 70)]
  },
  getup: {
    loop: true,
    frames: [f({ rot: 18, y: 80, x: 10, arm: -30, fore: -50, armFar: 20, foreFar: -60, thigh: -86, shin: 100, thighFar: -30, shinFar: 90, head: 6, cape: 20 }, 300, 80)]
  },
  win: {
    loop: true,
    frames: [
      f({ rot: -4, arm: -170, fore: -10, armFar: 20, foreFar: -60, thigh: 4, shin: -4, thighFar: -6, shinFar: 6, head: -8, cape: 4 }, 600, 120),
      f({ rot: -4, y: 3, arm: -176, fore: -14, armFar: 16, foreFar: -66, thigh: 5, shin: -2, thighFar: -7, shinFar: 8, head: -10, cape: -4 }, 600, 120)
    ]
  },
  lose: {
    loop: true,
    frames: [f({ rot: 16, x: 10, y: 130, arm: 14, fore: -10, armFar: 8, foreFar: -10, thigh: -88, shin: 100, thighFar: -20, shinFar: 100, head: 28, cape: 24 }, 500, 160)]
  }
};

// ---- Ataques: anticipación (startup), ejecución (active) y recuperación (recovery) ----
// Cada fase dura lo que indica el ataque en CombatSystem, la pose solo la define.
// 'light' tiene dos variantes que se alternan en el combo (brazo cercano / lejano).
export const MAGNA_ATTACKS = {
  light: [
    {
      startup: { rot: -6, x: -8, arm: 50, fore: -70, armFar: -40, foreFar: -90, thigh: -14, shin: 14, thighFar: 20, shinFar: 10, cape: -10, tau: 40 },
      active: { rot: 14, x: 24, arm: -88, fore: -4, armFar: -50, foreFar: -100, thigh: -34, shin: 20, thighFar: 34, shinFar: 14, head: 4, cape: 22, tau: 25 },
      recovery: { rot: 4, x: 6, arm: -40, fore: -50, armFar: -30, foreFar: -80, thigh: -14, shin: 12, thighFar: 16, shinFar: 8, cape: 6, tau: 90 }
    },
    {
      startup: { rot: 6, x: -6, armFar: 50, foreFar: -70, arm: -40, fore: -90, thigh: 16, shin: 12, thighFar: -16, shinFar: 12, cape: -8, tau: 40 },
      active: { rot: 14, x: 26, armFar: -88, foreFar: -4, arm: -50, fore: -100, thigh: 30, shin: 14, thighFar: -34, shinFar: 22, head: 4, cape: 22, tau: 25 },
      recovery: { rot: 4, x: 6, armFar: -40, foreFar: -50, arm: -30, fore: -80, thigh: 14, shin: 8, thighFar: -14, shinFar: 12, cape: 6, tau: 90 }
    }
  ],
  heavy: [
    {
      startup: { rot: -20, x: -14, y: 14, arm: 150, fore: -30, armFar: 30, foreFar: -70, thigh: -40, shin: 60, thighFar: 30, shinFar: 40, head: -10, cape: -40, fur: -6, tau: 90 },
      active: { rot: 30, x: 44, y: 10, arm: -104, fore: -6, armFar: -30, foreFar: -90, thigh: -60, shin: 30, thighFar: 50, shinFar: 20, head: 8, cape: 58, fur: 8, tau: 30 },
      recovery: { rot: 16, x: 26, y: 6, arm: -34, fore: -40, armFar: -10, foreFar: -70, thigh: -30, shin: 24, thighFar: 28, shinFar: 14, cape: 22, tau: 140 }
    }
  ]
};
