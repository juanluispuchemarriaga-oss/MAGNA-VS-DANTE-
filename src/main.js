import Phaser from 'phaser';
import BootScene from './scenes/BootScene.js';
import MenuScene from './scenes/MenuScene.js';
import CharacterSelectScene from './scenes/CharacterSelectScene.js';
import DifficultyScene from './scenes/DifficultyScene.js';
import SettingsScene from './scenes/SettingsScene.js';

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
  scene: [BootScene, MenuScene, CharacterSelectScene, DifficultyScene, SettingsScene]
};

new Phaser.Game(config);
import Phaser from 'phaser';
import BootScene from './scenes/BootScene.js';
import MenuScene from './scenes/MenuScene.js';
import CharacterSelectScene from './scenes/CharacterSelectScene.js';
import DifficultyScene from './scenes/DifficultyScene.js';
import SettingsScene from './scenes/SettingsScene.js';
import FightScene from './scenes/FightScene.js';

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
  scene: [
    BootScene,
    MenuScene,
    CharacterSelectScene,
    DifficultyScene,
    SettingsScene,
    FightScene
  ]
};

new Phaser.Game(config);
