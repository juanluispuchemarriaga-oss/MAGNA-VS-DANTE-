import Phaser from 'phaser';
import { characters } from '../characters/registry.js';
import { gameState } from '../utils/gameState.js';
import { ensureBackgroundTextures } from '../utils/background.js';

export default class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  create() {
    this.registry.set('particleQuality', gameState.settings.particles);

    ensureBackgroundTextures(this);
    Object.values(characters).forEach((c) => c.draw(this));

    this.scene.start('MenuScene');
  }
                                       }
