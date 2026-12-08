import Phaser from 'phaser';
import Button from '../ui/Button.js';
import { addBackground } from '../utils/background.js';
import { gameState } from '../utils/gameState.js';

export default class MenuScene extends Phaser.Scene {
  constructor() {
    super('MenuScene');
  }

  create() {
    const { width, height } = this.scale;
    this.cameras.main.fadeIn(400, 0, 0, 0);
    addBackground(this);

    // Magna (cabello morado, gafas) a la izquierda. Dante (corona, manto) a la derecha.
    const glowL = this.add.image(250, 400, 'particle-dot')
      .setTint(0xb48cff).setAlpha(0.22).setScale(18).setBlendMode('ADD').setDepth(-4);
    const glowR = this.add.image(1030, 400, 'particle-dot')
      .setTint(0x7fb4ff).setAlpha(0.22).setScale(18).setBlendMode('ADD').setDepth(-4);
    this.tweens.add({
      targets: [glowL, glowR], alpha: 0.12, duration: 2400,
      yoyo: true, repeat: -1, ease: 'Sine.inOut'
    });

    // personajes con respiración sutil
    const magna = this.add.image(230, height + 10, 'dante-art')
      .setOrigin(0.5, 1).setScale(0.9).setDepth(1);
    const dante = this.add.image(1050, height + 10, 'magna-art')
      .setOrigin(0.5, 1).setScale(0.9).setFlipX(true).setDepth(1);
    this.tweens.add({
      targets: magna, scaleY: 0.915, duration: 1500,
      yoyo: true, repeat: -1, ease: 'Sine.inOut'
    });
    this.tweens.add({
      targets: dante, scaleY: 0.915, duration: 1700,
      yoyo: true, repeat: -1, ease: 'Sine.inOut'
    });

    // logo compacto
    const title = this.add.text(width / 2, 70, 'MAGNA', {
      fontFamily: 'Arial Black, Arial, sans-serif', fontSize: '72px',
      color: '#eadcff', stroke: '#341a66', strokeThickness: 8
    }).setOrigin(0.5).setDepth(5);
    title.setShadow(0, 0, '#b48cff', 20, true, true);

    const vs = this.add.text(width / 2, 124, 'VS', {
      fontFamily: 'Arial Black, Arial, sans-serif', fontSize: '30px',
      color: '#ffd34a', stroke: '#3a2a00', strokeThickness: 5
    }).setOrigin(0.5).setDepth(5);

    const title2 = this.add.text(width / 2, 180, 'DANTE', {
      fontFamily: 'Arial Black, Arial, sans-serif', fontSize: '72px',
      color: '#dbe8ff', stroke: '#1b2a66', strokeThickness: 8
    }).setOrigin(0.5).setDepth(5);
    title2.setShadow(0, 0, '#7fb4ff', 20, true, true);

    this.tweens.add({
      targets: vs, scale: 1.15, duration: 900,
      yoyo: true, repeat: -1, ease: 'Sine.inOut'
    });

    // botones
    const bx = width / 2;
    const by = 300;
    const gap = 76;
    const go = (mode) => {
      gameState.startMode(mode);
      this.fadeTo('CharacterSelectScene');
    };
    const opts = (color) => ({ width: 340, height: 64, fontSize: 28, color });
    this.buttons = [
      new Button(this, bx, by, 'JUGAR', () => go('combat'), opts(0x7fb4ff)),
      new Button(this, bx, by + gap, 'PRÁCTICA', () => go('practice'), opts(0xb48cff)),
      new Button(this, bx, by + gap * 2, 'TUTORIAL', () => go('tutorial'), opts(0xffd34a)),
      new Button(this, bx, by + gap * 3, 'AJUSTES', () => this.fadeTo('SettingsScene'), opts(0x9aa3b5))
    ];
    this.buttons.forEach((b, i) => {
      b.setDepth(6).setAlpha(0);
      this.tweens.add({
        targets: b, alpha: 1, duration: 350, delay: 250 + i * 90
      });
    });
  }

  fadeTo(key) {
    this.cameras.main.fadeOut(250, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start(key));
  }
}
