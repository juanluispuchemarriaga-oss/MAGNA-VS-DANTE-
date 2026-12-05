import Phaser from 'phaser';

const JOY_X = 170;
const JOY_Y = 570;
const JOY_R = 85;
const KNOB_R = 38;
const DEAD_ZONE = 0.28;
const RUN_ZONE = 0.85;
const DOUBLE_TAP_MS = 260;

export default class TouchControls {
  constructor(scene, player, combat) {
    this.scene = scene;
    this.player = player;
    this.combat = combat;
    this.enabled = true;
    this.joyPointer = null;
    this.moveAxis = 0;
    this.lastDirTap = { dir: 0, time: 0 };
    this.prevDir = 0;
    this.holdButtons = {};
    this.buttons = [];

    this.buildJoystick();
    this.buildButtons();

    scene.input.on('pointermove', this.onMove, this);
    scene.input.on('pointerup', this.onUp, this);
    scene.input.on('pointerupoutside', this.onUp, this);
    scene.events.once('shutdown', () => this.destroy());
  }

  buildJoystick() {
    const s = this.scene;
    this.joyBase = s.add.circle(JOY_X, JOY_Y, JOY_R, 0x0a0d1c, 0.45)
      .setStrokeStyle(3, 0x7fb4ff, 0.7).setDepth(200);
    this.joyKnob = s.add.circle(JOY_X, JOY_Y, KNOB_R, 0x7fb4ff, 0.6)
      .setStrokeStyle(3, 0xffffff, 0.8).setDepth(201);

    // Zona táctil amplia para el joystick (mitad izquierda inferior).
    this.joyZone = s.add.zone(210, 520, 420, 400).setDepth(199).setInteractive();
    this.joyZone.on('pointerdown', (p) => {
      if (this.joyPointer) return;
      this.joyPointer = p;
      this.onMove(p);
    });
  }

  onMove(p) {
    if (!this.joyPointer || p.id !== this.joyPointer.id) return;
    let dx = p.x - JOY_X;
    let dy = p.y - JOY_Y;
    const len = Math.hypot(dx, dy);
    if (len > JOY_R) {
      dx = (dx / len) * JOY_R;
      dy = (dy / len) * JOY_R;
    }
    this.joyKnob.setPosition(JOY_X + dx, JOY_Y + dy);
    const nx = dx / JOY_R;
    const ny = dy / JOY_R;
    this.moveAxis = Math.abs(nx) < DEAD_ZONE ? 0 : Math.sign(nx);
    this.running = Math.abs(nx) >= RUN_ZONE;
    this.upPressed = ny < -0.6;
    this.downPressed = ny > 0.6;
  }

  onUp(p) {
    if (!this.joyPointer || p.id !== this.joyPointer.id) return;
    this.joyPointer = null;
    this.moveAxis = 0;
    this.running = false;
    this.upPressed = false;
    this.downPressed = false;
    this.joyKnob.setPosition(JOY_X, JOY_Y);
  }

  // Botón circular con animación de pulsación.
  addButton(x, y, r, label, color, onDown, onUp, hold = false) {
    const s = this.scene;
    const c = s.add.container(x, y).setDepth(200);
    const bg = s.add.circle(0, 0, r, 0x0a0d1c, 0.55).setStrokeStyle(4, color, 0.9);
    const txt = s.add.text(0, 0, label, {
      fontFamily: 'Arial Black, Arial, sans-serif',
      fontSize: `${Math.round(r * 0.55)}px`,
      color: '#ffffff', stroke: '#000000', strokeThickness: 4
    }).setOrigin(0.5);
    c.add([bg, txt]);
    c.setSize(r * 2, r * 2).setInteractive();

    const btn = { c, bg, r, color, pointer: null, hold, down: false };
    c.on('pointerdown', (p) => {
      if (!this.enabled || btn.pointer) return;
      btn.pointer = p;
      btn.down = true;
      c.setScale(0.9);
      bg.setFillStyle(color, 0.45);
      if (onDown) onDown();
    });
    const release = (p) => {
      if (!btn.pointer || (p && p.id !== btn.pointer.id)) return;
      btn.pointer = null;
      btn.down = false;
      c.setScale(1);
      bg.setFillStyle(0x0a0d1c, 0.55);
      if (onUp) onUp();
    };
    c.on('pointerup', release);
    c.on('pointerout', release);
    s.input.on('pointerup', release);
    this.buttons.push(btn);
    return btn;
  }

  buildButtons() {
    const p = this.player;
    const cs = this.combat;

    this.addButton(1130, 590, 62, 'L', 0x7fb4ff, () => cs.tryAttack(p, 'light'));
    this.addButton(1010, 640, 54, 'H', 0xffa94a, () => cs.tryAttack(p, 'heavy'));
    this.addButton(1150, 470, 50, 'SAL', 0x6fe39a, () => p.jump());
    this.addButton(890, 590, 48, 'DSH', 0xffd34a, () => this.doDash());
    this.blockBtn = this.addButton(340, 650, 48, 'BLQ', 0xb48cff,
      () => { this.holdButtons.block = true; },
      () => { this.holdButtons.block = false; }, true);
  }

  doDash() {
    const p = this.player;
    const dir = this.moveAxis !== 0 ? this.moveAxis : -p.facing;
    p.dash(dir);
  }
  update() {
    const p = this.player;
    if (!this.enabled) {
      p.input.move = 0;
      p.input.run = false;
      p.input.block = false;
      return;
    }

    // Doble toque en una dirección para dash.
    const dir = this.moveAxis;
    if (dir !== 0 && this.prevDir === 0) {
      const now = this.scene.time.now;
      if (this.lastDirTap.dir === dir && now - this.lastDirTap.time < DOUBLE_TAP_MS) {
        p.dash(dir);
        this.lastDirTap = { dir: 0, time: 0 };
      } else {
        this.lastDirTap = { dir, time: now };
      }
    }
    this.prevDir = dir;

    p.input.move = dir;
    p.input.run = !!this.running;
    p.input.block = !!this.holdButtons.block;

    // Joystick hacia arriba = salto.
    if (this.upPressed && !this.upLatched) {
      p.jump();
      this.upLatched = true;
    } else if (!this.upPressed) {
      this.upLatched = false;
    }
  }

  setEnabled(value) {
    this.enabled = value;
    if (!value) {
      this.joyPointer = null;
      this.moveAxis = 0;
      this.running = false;
      this.holdButtons.block = false;
      this.joyKnob.setPosition(JOY_X, JOY_Y);
    }
  }

  destroy() {
    this.scene.input.off('pointermove', this.onMove, this);
    this.scene.input.off('pointerup', this.onUp, this);
    this.scene.input.off('pointerupoutside', this.onUp, this);
  }
        }
