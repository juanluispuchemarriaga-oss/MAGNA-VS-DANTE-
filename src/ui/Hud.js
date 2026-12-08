import Phaser from 'phaser';

const BAR_W = 460;
const HP_H = 26;
const MP_H = 12;

export default class Hud {
  constructor(scene, fighters) {
    this.scene = scene;
    this.fighters = fighters;
    const { width } = scene.scale;
    this.items = fighters.map((f, i) => this.buildSide(f, i === 0, width));

    this.timerText = scene.add.text(width / 2, 34, '99', {
      fontFamily: 'Arial Black, Arial, sans-serif', fontSize: '46px',
      color: '#ffffff', stroke: '#000000', strokeThickness: 6
    }).setOrigin(0.5).setDepth(100).setScrollFactor(0);

    scene.events.on('no-mana', this.onNoMana, this);
    scene.events.once('shutdown', () => scene.events.off('no-mana', this.onNoMana, this));
  }

  buildSide(f, left, width) {
    const cfg = f.config;
    const s = this.scene;
    const portraitX = left ? width / 2 - 80 : width / 2 + 80;
    const barX = left ? 40 : width - 40 - BAR_W;

    s.add.circle(portraitX, 56, 42, 0x0a0d1c).setDepth(98);
    s.add.image(portraitX, 56, cfg.portraitKey).setDisplaySize(76, 76).setDepth(99);
    const ring = s.add.graphics().setDepth(100);
    ring.lineStyle(4, cfg.colors.primary, 1);
    ring.strokeCircle(portraitX, 56, 42);

    // Nombre en el extremo de la barra que queda junto al retrato.
    s.add.text(left ? barX + BAR_W : barX, 6, cfg.name, {
      fontFamily: 'Arial Black, Arial, sans-serif', fontSize: '22px',
      color: '#ffffff', stroke: '#000000', strokeThickness: 4
    }).setOrigin(left ? 1 : 0, 0).setDepth(100);

    const gfx = s.add.graphics().setDepth(99);
    return { f, left, gfx, barX, hpShown: 1, flash: 0, ring };
  }

  onNoMana({ fighter }) {
    const it = this.items.find((i) => i.f === fighter);
    if (it) it.flash = 400;
  }

  update(dt, timeLeft) {
    this.items.forEach((it) => this.drawSide(it, dt));
    if (Number.isFinite(timeLeft)) {
      this.timerText.setText(String(Math.ceil(timeLeft / 1000)));
    } else {
      this.timerText.setText('∞');
    }
  }

  drawSide(it, dt) {
    const { f, left, gfx, barX } = it;
    const hp = Phaser.Math.Clamp(f.health / f.stats.maxHealth, 0, 1);
    const mp = Phaser.Math.Clamp(f.mana / f.stats.maxMana, 0, 1);
    it.hpShown += (hp - it.hpShown) * Math.min(1, dt / 250);
    if (it.flash > 0) it.flash -= dt;

    const y1 = 34;
    const y2 = 66;
    // Las barras se anclan al lado del retrato (el interior) y se vacían hacia el borde.
    const fillFrom = (frac) => (left ? barX + BAR_W - BAR_W * frac : barX);

    gfx.clear();
    // Vida
    gfx.fillStyle(0x0a0d1c, 0.85);
    gfx.fillRect(barX - 3, y1 - 3, BAR_W + 6, HP_H + 6);
    gfx.fillStyle(0xffffff, 0.55);
    gfx.fillRect(fillFrom(it.hpShown), y1, BAR_W * it.hpShown, HP_H);
    const low = hp < 0.25;
    gfx.fillStyle(low ? 0xff4a5e : 0x6fe39a, 1);
    gfx.fillRect(fillFrom(hp), y1, BAR_W * hp, HP_H);

    // Maná
    gfx.fillStyle(0x0a0d1c, 0.85);
    gfx.fillRect(barX - 3, y2 - 3, BAR_W + 6, MP_H + 6);
    const noMana = it.flash > 0 && Math.floor(it.flash / 80) % 2 === 0;
    gfx.fillStyle(noMana ? 0xff4a5e : (f.infiniteMana ? 0xffd34a : 0x4aa8ff), 1);
    const mpFrac = f.infiniteMana ? 1 : mp;
    gfx.fillRect(fillFrom(mpFrac), y2, BAR_W * mpFrac, MP_H);
  }
}
