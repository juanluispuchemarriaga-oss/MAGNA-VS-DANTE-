import Phaser from 'phaser';
import Button from '../ui/Button.js';
import { addBackground } from '../utils/background.js';
import { gameState } from '../utils/gameState.js';
import { getConfig } from '../characters/registry.js';

const LEVELS = [
  { id: 'easy', label: 'FÁCIL', desc: 'Enemigo lento, comete errores y deja oportunidades.', color: 0x6fe39a },
  { id: 'normal', label: 'NORMAL', desc: 'Combina ataques, usa habilidades y bloquea a veces.', color: 0x7fb4ff },
  { id: 'hard', label: 'DIFÍCIL', desc: 'Esquiva, bloquea, castiga errores y usa combos.', color: 0xffa94a },
  { id: 'absurd', label: 'ABSURDO', desc: 'IA extrema: defensa excelente y habilidades inteligentes.', color: 0xff4a5e }
];

export default class DifficultyScene extends Phaser.Scene {
  constructor() {
    super('DifficultyScene');
  }

  create() {
    const { width, height } = this.scale;
    this.cameras.main.fadeIn(300, 0, 0, 0);
    addBackground(this);

    const player = getConfig(gameState.playerId);
    const enemy = getConfig(gameState.enemyId);

    this.add.text(width / 2, 50, 'ELIGE LA DIFICULTAD', {
      fontFamily: 'Arial Black, Arial, sans-serif', fontSize: '40px',
      color: '#ffffff', stroke: '#000000', strokeThickness: 6
    }).setOrigin(0.5).setDepth(5);

    this.add.text(width / 2, 100, `${player.name}  VS  ${enemy.name}`, {
      fontFamily: 'Arial Black, Arial, sans-serif', fontSize: '26px',
      color: '#ffd34a', stroke: '#000000', strokeThickness: 4
    }).setOrigin(0.5).setDepth(5);

    this.descText = this.add.text(width / 2, 190, '', {
      fontFamily: 'Arial, sans-serif', fontSize: '22px', color: '#ffffff',
      align: 'center', wordWrap: { width: 800 }
    }).setOrigin(0.5).setDepth(5);

    this.buttons = LEVELS.map((lv, i) => {
      const b = new Button(this, width / 2, 290 + i * 90, lv.label, () => this.select(lv.id), {
        width: 400, height: 72, color: lv.color
      });
      b.setDepth(6);
      b.levelId = lv.id;
      b.on('pointerover', () => this.descText.setText(lv.desc));
      return b;
    });

    this.select(gameState.difficulty, false);

    new Button(this, 150, height - 50, 'VOLVER', () => this.fadeTo('CharacterSelectScene'), {
      width: 220, height: 60, fontSize: 24, color: 0x9aa3b5
    }).setDepth(6);
  }

  select(id, go = true) {
    gameState.setDifficulty(id);
    const lv = LEVELS.find((l) => l.id === id);
    this.descText.setText(lv.desc);
    this.buttons.forEach((b) => b.setScale(b.levelId === id ? 1.06 : 1));
    if (go) {
      // La escena de combate se crea en la Fase 3; por ahora vuelve al menú.
      this.fadeTo('MenuScene');
    }
  }

  fadeTo(key) {
    this.cameras.main.fadeOut(250, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start(key));
  }
      }
import Phaser from 'phaser';
import Button from '../ui/Button.js';
import { addBackground } from '../utils/background.js';
import { gameState } from '../utils/gameState.js';
import { getConfig } from '../characters/registry.js';

const LEVELS = [
  { id: 'easy', label: 'FÁCIL', desc: 'Enemigo lento, comete errores y deja oportunidades.', color: 0x6fe39a },
  { id: 'normal', label: 'NORMAL', desc: 'Combina ataques, usa habilidades y bloquea a veces.', color: 0x7fb4ff },
  { id: 'hard', label: 'DIFÍCIL', desc: 'Esquiva, bloquea, castiga errores y usa combos.', color: 0xffa94a },
  { id: 'absurd', label: 'ABSURDO', desc: 'IA extrema: defensa excelente y habilidades inteligentes.', color: 0xff4a5e }
];

export default class DifficultyScene extends Phaser.Scene {
  constructor() {
    super('DifficultyScene');
  }

  create() {
    const { width, height } = this.scale;
    this.cameras.main.fadeIn(300, 0, 0, 0);
    addBackground(this);

    const player = getConfig(gameState.playerId);
    const enemy = getConfig(gameState.enemyId);

    this.add.text(width / 2, 50, 'ELIGE LA DIFICULTAD', {
      fontFamily: 'Arial Black, Arial, sans-serif', fontSize: '40px',
      color: '#ffffff', stroke: '#000000', strokeThickness: 6
    }).setOrigin(0.5).setDepth(5);

    this.add.text(width / 2, 100, `${player.name}  VS  ${enemy.name}`, {
      fontFamily: 'Arial Black, Arial, sans-serif', fontSize: '26px',
      color: '#ffd34a', stroke: '#000000', strokeThickness: 4
    }).setOrigin(0.5).setDepth(5);

    this.descText = this.add.text(width / 2, 190, '', {
      fontFamily: 'Arial, sans-serif', fontSize: '22px', color: '#ffffff',
      align: 'center', wordWrap: { width: 800 }
    }).setOrigin(0.5).setDepth(5);

    this.buttons = LEVELS.map((lv, i) => {
      const b = new Button(this, width / 2, 290 + i * 90, lv.label, () => this.select(lv.id), {
        width: 400, height: 72, color: lv.color
      });
      b.setDepth(6);
      b.levelId = lv.id;
      b.on('pointerover', () => this.descText.setText(lv.desc));
      return b;
    });

    this.select(gameState.difficulty, false);

    new Button(this, 150, height - 50, 'VOLVER', () => this.fadeTo('CharacterSelectScene'), {
      width: 220, height: 60, fontSize: 24, color: 0x9aa3b5
    }).setDepth(6);
  }

  select(id, go = true) {
    gameState.setDifficulty(id);
    const lv = LEVELS.find((l) => l.id === id);
    this.descText.setText(lv.desc);
    this.buttons.forEach((b) => b.setScale(b.levelId === id ? 1.06 : 1));
    if (go) this.fadeTo('FightScene');
  }

  fadeTo(key) {
    this.cameras.main.fadeOut(250, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start(key));
  }
      }
