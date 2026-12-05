import Phaser from 'phaser';
import Fighter from '../combat/Fighter.js';
import CombatSystem from '../combat/CombatSystem.js';
import Hud from '../ui/Hud.js';
import TouchControls from '../ui/TouchControls.js';
import Button from '../ui/Button.js';
import { addBackground } from '../utils/background.js';
import { gameState } from '../utils/gameState.js';
import { getConfig } from '../characters/registry.js';

const GROUND_Y = 620;

export default class FightScene extends Phaser.Scene {
  constructor() {
    super('FightScene');
  }

  create() {
    const { width } = this.scale;
    this.cameras.main.fadeIn(300, 0, 0, 0);
    addBackground(this);

    const p1 = new Fighter(this, getConfig(gameState.playerId), 420, GROUND_Y, 1);
    const p2 = new Fighter(this, getConfig(gameState.enemyId), 860, GROUND_Y, -1);
    this.player = p1;
    this.enemy = p2;

    this.combat = new CombatSystem(this, p1, p2, {
      bounds: { left: 90, right: width - 90 }
    });
    this.hud = new Hud(this, [p1, p2]);
    this.controls = new TouchControls(this, p1, this.combat);

    this.events.on('combat-hit', this.onHit, this);
    this.events.on('combat-end', this.onEnd, this);
    this.events.once('shutdown', () => {
      this.events.off('combat-hit', this.onHit, this);
      this.events.off('combat-end', this.onEnd, this);
    });
  }

  onHit({ point, blocked, knockdown }) {
    const color = blocked ? 0x9aa3b5 : 0xffffff;
    const spark = this.add.image(point.x, point.y, 'particle-dot')
      .setTint(color).setBlendMode('ADD').setScale(0.4).setDepth(50);
    this.tweens.add({
      targets: spark, scale: blocked ? 1.4 : 2.4, alpha: 0,
      duration: 200, onComplete: () => spark.destroy()
    });
    if (gameState.settings.screenShake && !blocked) {
      this.cameras.main.shake(knockdown ? 160 : 80, knockdown ? 0.008 : 0.003);
    }
  }

  onEnd({ winner }) {
    this.controls.setEnabled(false);
    const { width, height } = this.scale;
    const text = winner
      ? (winner === this.player ? 'VICTORIA' : 'DERROTA')
      : 'EMPATE';
    this.add.text(width / 2, height / 2 - 80, text, {
      fontFamily: 'Arial Black, Arial, sans-serif', fontSize: '96px',
      color: '#ffd34a', stroke: '#000000', strokeThickness: 10
    }).setOrigin(0.5).setDepth(300);

    new Button(this, width / 2, height / 2 + 30, 'REPETIR', () => this.scene.restart(), {
      color: 0x7fb4ff
    }).setDepth(300);
    new Button(this, width / 2, height / 2 + 120, 'MENÚ', () => this.scene.start('MenuScene'), {
      color: 0x9aa3b5
    }).setDepth(300);
  }

  update(time, dt) {
    this.controls.update();
    this.combat.update(dt);
    this.hud.update(dt, this.combat.timeLeft);
  }
      }
