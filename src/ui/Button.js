import Phaser from 'phaser';

export default class Button extends Phaser.GameObjects.Container {
  constructor(scene, x, y, label, onClick, opts = {}) {
    super(scene, x, y);
    const w = opts.width || 340;
    const h = opts.height || 72;
    const color = opts.color || 0x7fb4ff;
    const fontSize = opts.fontSize || 30;

    this.w = w;
    this.h = h;
    this.color = color;
    this.enabled = true;

    this.bg = scene.add.graphics();
    this.text = scene.add.text(0, 0, label, {
      fontFamily: 'Arial Black, Arial, sans-serif',
      fontSize: `${fontSize}px`,
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 4
    }).setOrigin(0.5);

    this.add([this.bg, this.text]);
    this.setSize(w, h);
    this.setInteractive({ useHandCursor: true });
    this.draw(false);

    this.on('pointerover', () => this.draw(true));
    this.on('pointerout', () => {
      this.draw(false);
      this.setScale(1);
    });
    this.on('pointerdown', () => {
      if (!this.enabled) return;
      this.setScale(0.94);
      this.draw(true);
    });
    this.on('pointerup', () => {
      this.setScale(1);
      if (this.enabled && onClick) onClick();
    });

    scene.add.existing(this);
  }

  draw(hot) {
    const { w, h, color } = this;
    const g = this.bg;
    g.clear();
    const alpha = this.enabled ? 1 : 0.4;
    g.fillStyle(0x0a0d1c, 0.85 * alpha);
    g.beginPath();
    g.moveTo(-w / 2 + 18, -h / 2);
    g.lineTo(w / 2, -h / 2);
    g.lineTo(w / 2 - 18, h / 2);
    g.lineTo(-w / 2, h / 2);
    g.closePath();
    g.fillPath();
    g.lineStyle(hot ? 4 : 3, color, alpha);
    g.strokePath();
    if (hot) {
      g.fillStyle(color, 0.22);
      g.fillPath();
    }
  }

  setLabel(text) {
    this.text.setText(text);
    return this;
  }

  setEnabled(value) {
    this.enabled = value;
    this.draw(false);
    return this;
  }
      }
