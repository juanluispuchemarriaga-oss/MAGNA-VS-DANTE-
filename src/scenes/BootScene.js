import Phaser from 'phaser';

export default class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  create() {
    const { width, height } = this.scale;

    this.add.text(width / 2, height / 2 - 30, 'MAGNA VS DANTE', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '64px',
      fontStyle: 'bold',
      color: '#ffffff'
    }).setOrigin(0.5);

    this.add.text(width / 2, height / 2 + 40, 'Fase 1 OK: Phaser funcionando', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '28px',
      color: '#8fd3ff'
    }).setOrigin(0.5);
  }
}
