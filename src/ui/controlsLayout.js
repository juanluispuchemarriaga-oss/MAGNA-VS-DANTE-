import { gameState } from '../utils/gameState.js';

// Diseño por defecto de los controles. Coordenadas en el espacio 1280x720.
// scale: multiplicador de tamaño. El joystick es flotante: 'joy' define su zona táctil.
export const DEFAULT_LAYOUT = {
  joy: { x: 190, y: 560, scale: 1 },
  light: { x: 1140, y: 590, scale: 1 },
  heavy: { x: 1020, y: 650, scale: 1 },
  jump: { x: 1160, y: 460, scale: 1 },
  dash: { x: 900, y: 600, scale: 1 },
  block: { x: 380, y: 640, scale: 1 }
};

export const CONTROL_LABELS = {
  joy: 'JOYSTICK',
  light: 'L',
  heavy: 'H',
  jump: 'SAL',
  dash: 'DSH',
  block: 'BLQ'
};

export const SCALE_MIN = 0.6;
export const SCALE_MAX = 1.6;

// Devuelve el diseño guardado combinado con el de por defecto.
export function getLayout() {
  const saved = gameState.settings.controls || {};
  const out = {};
  Object.keys(DEFAULT_LAYOUT).forEach((k) => {
    out[k] = { ...DEFAULT_LAYOUT[k], ...(saved[k] || {}) };
  });
  return out;
}

export function saveLayout(layout) {
  gameState.settings.controls = layout;
  gameState.saveSettings();
}

export function resetLayout() {
  gameState.settings.controls = null;
  gameState.saveSettings();
}
