import Phaser from 'phaser';
import Button from '../ui/Button.js';
import { addBackground } from '../utils/background.js';
import {
  getLayout, saveLayout, resetLayout, CONTROL_LABELS,
  DEFAULT_LAYOUT, SCALE_MIN, SCALE_MAX
} from '../ui/controlsLayout.js';

const COLORS = {
  joy: 0x7fb4ff, light: 0x7fb4ff, heavy: 0xffa94a,
  jump: 0x6fe39a, dash: 0xffd34a, block: 0xb48cff
};
const BASE_R = { joy: 85, light: 54, heavy: 54, jump: 54, dash: 54, block: 54 };

export default class ControlsEditScene extends Phaser.Scene {
  constructor() {
    super('ControlsEditScene');
  }

  create() {
    const { width, height } = this.scale;
    this.cameras.main.fadeIn(300, 0, 0, 0);
    addBackground(this);

    this.layout = getLayout();
    this.selected = null;
    this.nodes = {};

    this.add.text(width / 2, 36, 'EDITAR CONTROLES', {
      fontFamily: 'Arial Black, Arial, sans-serif', fontSize: '34px',
      color: '#ffffff', stroke: '#000000', strokeThickness: 5
    }).setOrigin(0.5).setDepth(5);
    this.hint = this.add.text(width / 2, 78, 'Arrastra cada control. Toca uno para cambiar su tamaño.', {
      fontFamily: 'Arial, sans-serif', fontSize: '20px', color: '#cfd6ee'
    }).setOrigin(0.5).setDepth(5);

    Object.keys(this.layout).forEach((name) => this.buildNode(name));

    // Controles de tamaño (arriba al centro)
    this.sizeLabel = this.add.text(width / 2, 130, '', {
      fontFamily: 'Arial Black, Arial, sans-serif', fontSize: '22px', color: '#ffd34a'
    }).setOrigin(0.5).setDepth(6);
    this.minus = new Button(this, width / 2 - 130, 170, '-', () => this.resize(-0.1), {
      width: 90, height: 56, fontSize: 32, color: 0xff4a5e
    }).setDepth(6);
    this.plus = new Button(this, width / 2 + 130, 170, '+', () => this.resize(0.1), {
      width: 90, height: 56, fontSize: 32, color: 0x6fe39a
    }).setDepth(6);

    // Botones inferiores
    new Button(this, width / 2 - 190, height - 40, 'RESTABLECER', () => this.reset(), {
      width: 260, height: 54, fontSize: 20, color: 0xffa94a
    }).setDepth(6);
    new Button(this, width / 2 + 190, height - 40, 'GUARDAR', () => this.save(), {
      width: 260, height: 54, fontSize: 22, color: 0x6fe39a
    }).setDepth(6);

    this.select(null);
  }

  buildNode(name) {
    const spec = this.layout[name];
    const r = BASE_R[name] * spec.scale;
    const c = this.add.container(spec.x, spec.y).setDepth(10);
    const bg = this.add.circle(0, 0, r, 0x0a0d1c, 0.6)
      .setStrokeStyle(4, COLORS[name], 0.9);
    const txt = this.add.text(0, 0, CONTROL_LABELS[name], {
      fontFamily: 'Arial Black, Arial, sans-serif',
      fontSize: `${name === 'joy' ? 20 : Math.round(r * 0.5)}px`,
      color: '#ffffff', stroke: '#000000', strokeThickness: 4
    }).setOrigin(0.5);
    c.add([bg, txt]);
    c.setSize(r * 2, r * 2).setInteractive({ draggable: true });
    this.input.setDraggable(c);

    c.on('pointerdown', () => this.select(name));
    c.on('drag', (p, dx, dy) => {
      const { width, height } = this.scale;
      c.x = Phaser.Math.Clamp(dx, 50, width - 50);
      c.y = Phaser.Math.Clamp(dy, 120, height - 50);
      this.layout[name].x = Math.round(c.x);
      this.layout[name].y = Math.round(c.y);
    });
    this.nodes[name] = { c, bg, txt };
  }

  select(name) {
    this.selected = name;
    Object.entries(this.nodes).forEach(([n, node]) => {
      node.bg.setStrokeStyle(n === name ? 6 : 4, n === name ? 0xffffff : COLORS[n], 0.95);
    });
    const show = name !== null;
    this.sizeLabel.setVisible(show);
    this.minus.setVisible(show);
    this.plus.setVisible(show);
    if (show) this.updateSizeLabel();
  }

  updateSizeLabel() {
    const n = this.selected;
    this.sizeLabel.setText(`${CONTROL_LABELS[n]}: ${Math.round(this.layout[n].scale * 100)}%`);
  }

  resize(delta) {
    const n = this.selected;
    if (!n) return;
    const spec = this.layout[n];
    spec.scale = Phaser.Math.Clamp(Math.round((spec.scale + delta) * 10) / 10, SCALE_MIN, SCALE_MAX);
    const node = this.nodes[n];
    const r = BASE_R[n] * spec.scale;
    node.bg.setRadius(r);
    node.c.setSize(r * 2, r * 2);
    if (node.c.input) node.c.input.hitArea.setSize(r * 2, r * 2);
    if (n !== 'joy') node.txt.setFontSize(Math.round(r * 0.5));
    this.updateSizeLabel();
  }

  reset() {
    resetLayout();
    this.scene.restart();
  }

  save() {
    saveLayout(this.layout);
    this.hint.setText('¡Guardado!');
    this.cameras.main.fadeOut(300, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('SettingsScene'));
  }
                              }
