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
    this.add.text(width / 2, 36, titles[gameState.mode] || 'ELIGE TU PERSONAJE', {
      fontFamily: 'Arial Black, Arial, sans-serif', fontSize: '34px',
      color: '#ffffff', stroke: '#000000', strokeThickness: 6
    }).setOrigin(0.5).setDepth(5);

    const xs = [330, 950];
    characterIds.forEach((id, i) => this.buildCard(id, xs[i]));

    new Button(this, 130, height - 36, 'VOLVER', () => this.fadeTo('MenuScene'), {
      width: 200, height: 50, fontSize: 22, color: 0x9aa3b5
    }).setDepth(6);
  }

  buildCard(id, x) {
    const cfg = characters[id].config;
    const color = cfg.colors.primary;
    const top = 70;
    const h = 590;

    const panel = this.add.graphics().setDepth(1);
    panel.fillStyle(0x0a0d1c, 0.7);
    panel.fillRoundedRect(x - 270, top, 540, h, 20);
    panel.lineStyle(3, color, 0.9);
    panel.strokeRoundedRect(x - 270, top, 540, h, 20);

    // Nombre y título arriba de la tarjeta, dentro del panel.
    this.add.text(x, top + 34, cfg.name, {
      fontFamily: 'Arial Black, Arial, sans-serif', fontSize: '40px',
      color: '#ffffff', stroke: '#000000', strokeThickness: 6
    }).setOrigin(0.5).setDepth(4);
    this.add.text(x, top + 76, cfg.title, {
      fontFamily: 'Arial, sans-serif', fontSize: '20px', color: '#cfd6ee'
    }).setOrigin(0.5).setDepth(4);

    // Personaje debajo del nombre, más pequeño para no taparlo.
    const glow = this.add.image(x, top + 230, 'particle-dot')
      .setTint(color).setAlpha(0.2).setScale(10).setBlendMode('ADD').setDepth(1);
    this.tweens.add({
      targets: glow, alpha: 0.1, duration: 1800,
      yoyo: true, repeat: -1, ease: 'Sine.inOut'
    });

    const art = this.add.image(x, top + 370, cfg.textureKey)
      .setOrigin(0.5, 1).setScale(0.46).setDepth(2);
    if (id === 'dante') art.setFlipX(true);
    this.tweens.add({
      targets: art, scaleY: 0.475, duration: 1600,
      yoyo: true, repeat: -1, ease: 'Sine.inOut'
    });

    this.add.text(x, top + 395, cfg.ui.description, {
      fontFamily: 'Arial, sans-serif', fontSize: '19px', color: '#ffffff',
      align: 'center', wordWrap: { width: 460 }
    }).setOrigin(0.5).setDepth(3);

    const labels = { power: 'PODER', speed: 'VELOC.', range: 'ALCANCE', control: 'CONTROL' };
    Object.keys(labels).forEach((k, i) => {
      const sx = x - 230 + (i % 2) * 235;
      const sy = top + 435 + Math.floor(i / 2) * 28;
      this.add.text(sx, sy, labels[k], {
        fontFamily: 'Arial, sans-serif', fontSize: '15px', color: '#9aa3b5'
      }).setOrigin(0, 0.5).setDepth(3);
      for (let s = 0; s < 5; s++) {
        const on = s < cfg.ui.stars[k];
        this.add.rectangle(sx + 88 + s * 22, sy, 16, 10, on ? color : 0x2a2f45)
          .setDepth(3);
      }
    });

    new Button(this, x, top + 535, 'ELEGIR', () => this.choose(id), {
      width: 260, height: 52, fontSize: 24, color
    }).setDepth(4);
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
