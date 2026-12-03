import Phaser from 'phaser';
import Button from '../ui/Button.js';
import { addBackground } from '../utils/background.js';
import { gameState } from '../utils/gameState.js';
import { characters, characterIds } from '../characters/registry.js';

export default class CharacterSelectScene extends Phaser.Scene {
  constructor() {
    super('CharacterSelectScene');
  }

  create() {
    const { width, height } = this.scale;
    this.cameras.main.fadeIn(300, 0, 0, 0);
    addBackground(this);

    const titles = {
      combat: 'ELIGE TU PERSONAJE',
      practice: 'PRÁCTICA: ELIGE PERSONAJE',
      tutorial: 'TUTORIAL: ELIGE PERSONAJE'
    };
    this.add.text(width / 2, 50, titles[gameState.mode] || 'ELIGE TU PERSONAJE', {
      fontFamily: 'Arial Black, Arial, sans-serif', fontSize: '40px',
      color: '#ffffff', stroke: '#000000', strokeThickness: 6
    }).setOrigin(0.5).setDepth(5);

    const xs = [320, 960];
    characterIds.forEach((id, i) => this.buildCard(id, xs[i], 380));

    new Button(this, 150, height - 50, 'VOLVER', () => this.fadeTo('MenuScene'), {
      width: 220, height: 60, fontSize: 24, color: 0x9aa3b5
    }).setDepth(6);
  }

  buildCard(id, x, y) {
    const cfg = characters[id].config;
    const color = cfg.colors.primary;

    const panel = this.add.graphics().setDepth(1);
    panel.fillStyle(0x0a0d1c, 0.7);
    panel.fillRoundedRect(x - 270, y - 270, 540, 560, 20);
    panel.lineStyle(3, color, 0.9);
    panel.strokeRoundedRect(x - 270, y - 270, 540, 560, 20);

    const glow = this.add.image(x, y - 60, 'particle-dot')
      .setTint(color).setAlpha(0.2).setScale(14).setBlendMode('ADD').setDepth(1);
    this.tweens.add({
      targets: glow, alpha: 0.1, duration: 1800,
      yoyo: true, repeat: -1, ease: 'Sine.inOut'
    });

    const art = this.add.image(x, y + 90, cfg.textureKey)
      .setOrigin(0.5, 1).setScale(0.62).setDepth(2);
    if (id === 'dante') art.setFlipX(true);
    this.tweens.add({
      targets: art, scaleY: 0.635, duration: 1600,
      yoyo: true, repeat: -1, ease: 'Sine.inOut'
    });

    this.add.text(x, y - 235, cfg.name, {
      fontFamily: 'Arial Black, Arial, sans-serif', fontSize: '46px',
      color: '#ffffff', stroke: '#000000', strokeThickness: 6
    }).setOrigin(0.5).setDepth(3);
    this.add.text(x, y - 192, cfg.title, {
      fontFamily: 'Arial, sans-serif', fontSize: '22px', color: '#cfd6ee'
    }).setOrigin(0.5).setDepth(3);

    this.add.text(x, y + 125, cfg.ui.description, {
      fontFamily: 'Arial, sans-serif', fontSize: '20px', color: '#ffffff',
      align: 'center', wordWrap: { width: 460 }
    }).setOrigin(0.5).setDepth(3);

    const labels = { power: 'PODER', speed: 'VELOC.', range: 'ALCANCE', control: 'CONTROL' };
    const keys = Object.keys(labels);
    keys.forEach((k, i) => {
      const sx = x - 230 + (i % 2) * 235;
      const sy = y + 170 + Math.floor(i / 2) * 30;
      this.add.text(sx, sy, labels[k], {
        fontFamily: 'Arial, sans-serif', fontSize: '16px', color: '#9aa3b5'
      }).setOrigin(0, 0.5).setDepth(3);
      for (let s = 0; s < 5; s++) {
        const on = s < cfg.ui.stars[k];
        this.add.rectangle(sx + 90 + s * 22, sy, 16, 10, on ? color : 0x2a2f45)
          .setDepth(3);
      }
    });

    const btn = new Button(this, x, y + 250, 'ELEGIR', () => this.choose(id), {
      width: 260, height: 56, fontSize: 24, color
    });
    btn.setDepth(4);
  }

  choose(id) {
    gameState.selectPlayer(id, characterIds);
    const next = gameState.mode === 'combat' ? 'DifficultyScene' : 'MenuScene';
    this.fadeTo(next);
  }

  fadeTo(key) {
    this.cameras.main.fadeOut(250, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start(key));
  }
               }
