const STORAGE_KEY = 'magna-vs-dante-settings';

const defaults = {
  music: true,
  sfx: true,
  screenShake: true,
  particles: 'high',
  controls: null
};

function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...defaults, ...JSON.parse(raw) };
  } catch (e) {
    // almacenamiento no disponible
  }
  return { ...defaults };
}

export const gameState = {
  mode: 'combat',
  playerId: null,
  enemyId: null,
  difficulty: 'normal',
  settings: loadSettings(),

  startMode(mode) {
    this.mode = mode;
    this.playerId = null;
    this.enemyId = null;
  },

  selectPlayer(id, allIds) {
    this.playerId = id;
    this.enemyId = allIds.find((c) => c !== id) || id;
  },

  setDifficulty(level) {
    this.difficulty = level;
  },

  saveSettings() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.settings));
    } catch (e) {
      // almacenamiento no disponible
    }
  }
};
