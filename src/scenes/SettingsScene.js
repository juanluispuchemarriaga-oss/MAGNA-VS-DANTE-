import Phaser from 'phaser';
import Button from '../ui/Button.js';
import { addBackground } from '../utils/background.js';
import { gameState } from '../utils/gameState.js';

const PARTICLE_LEVELS = ['high', 'medium', 'low'];
const PARTICLE_LABELS = { high: 'ALTA', medium: 'MEDIA', low: 'BAJA' };

export default class SettingsScene extends Phaser.Scene {
  constructor() {
    super('SettingsScene');
  }

  create() {
    const { width, height } = this.scale;
    this.cameras.main.fadeIn(300, 0, 0, 0);
    addBackground(this);

    this.add.text(width / 2, 50, 'AJUSTES', {
      fontFamily: 'Arial Black, Arial, sans-serif', fontSize: '44px',
      color: '#ffffff', stroke: '#000000', strokeThickness: 6
    }).setOrigin(0.5).setDepth(5);

    const s = gameState.settings;
    const onOff = (v) => (v ? 'SÍ' : 'NO');
    const rows = [
      {
        label: 'MÚSICA',
        value: () => onOff(s.music),
        toggle: () => { s.music = !s.music; }
      },
      {
        label: 'EFECTOS DE SONIDO',
        value: () => onOff(s.sfx),
        toggle: () => { s.sfx = !s.sfx; }
      },
      {
        label: 'SACUDIDA DE CÁMARA',
        value: () => onOff(s.screenShake),
        toggle: () => { s.screenShake = !s.screenShake; }
      },
      {
        label: 'PARTÍCULAS',
        value: () => PARTICLE_LABELS[s.particles],
        toggle: () => {
          const i = PARTICLE_LEVELS.indexOf(s.particles);
          s.particles = PARTICLE_LEVELS[(i + 1) % PARTICLE_LEVELS.length];
          this.registry.set('particleQuality', s.particles);
        }
      }
    ];

    rows.forEach((row, i) => {
      const y = 130 + i * 80;
      this.add.text(width / 2 - 360, y, row.label, {
        fontFamily: 'Arial Black, Arial, sans-serif', fontSize: '26px',
        color: '#ffffff', stroke: '#000000', strokeThickness: 4
      }).setOrigin(0, 0.5).setDepth(5);

      const btn = new Button(this, width / 2 + 260, y, row.value(), () => {
        row.toggle();
        gameState.saveSettings();
        btn.setLabel(row.value());
      }, { width: 220, height: 60, fontSize: 24, color: 0x7fb4ff });
      btn.setDepth(6);
    });

    new Button(this, width / 2, 470, 'EDITAR CONTROLES', () => this.fadeTo('ControlsEditScene'), {
      width: 420, height: 64, fontSize: 26, color: 0xffd34a
    }).setDepth(6);

    this.add.text(width / 2, 540, 'Los cambios de partículas se aplican al volver al menú.', {
      fontFamily: 'Arial, sans-serif', fontSize: '18px', color: '#9aa3b5'
    }).setOrigin(0.5).setDepth(5);

    new Button(this, 150, height - 45, 'VOLVER', () => this.fadeTo('MenuScene'), {
      width: 220, height: 56, fontSize: 24, color: 0x9aa3b5
    }).setDepth(6);
  }

  fadeTo(key) {
    this.cameras.main.fadeOut(250, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start(key));
  }
}
