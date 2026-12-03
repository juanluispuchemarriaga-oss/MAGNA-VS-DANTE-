import Phaser from 'phaser';
import BootScene from './scenes/BootScene.js';

const config = {
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#000000',
  width: 1280,
  height: 720,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },
  input: {
    activePointers: 4
  },
  render: {
    antialias: true,
    powerPreference: 'high-performance'
  },
  fps: {
    target: 60
  },
  scene: [BootScene]
};

new Phaser.Game(config);
