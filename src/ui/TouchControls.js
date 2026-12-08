import Phaser from 'phaser';
import { getLayout } from './controlsLayout.js';

const JOY_R = 85;
const KNOB_R = 38;
const DEAD_ZONE = 0.28;
const RUN_ZONE = 0.85;
const DOUBLE_TAP_MS = 260;
const FOLLOW_SLACK = 1.15;

export default class TouchControls {
  constructor(scene, player, combat, opts = {}) {
    this.scene = scene;
    this.player = player;
    this.combat = combat;
    this.enabled = true;
    this.layout = getLayout();
    this.joyPointer = null;
    this.moveAxis = 0;
    this.running = false;
    this.upPressed = false;
    this.upLatched = false;
    this.lastDirTap = { dir: 0, time: 0 };
    this.prevDir = 0;
    this.holdButtons = {};
    this.buttons = {};
    this.joyCenter = { x: this.layout.joy.x, y: this.layout.joy.y };
    this.extraActions = opts.extraActions || {};

    this.buildJoystick();
    this.buildButtons();

    scene.input.on('pointermove', this.onMove, this);
    scene.input.on('pointerup', this.onUp, this);
    scene.input.on('pointerupoutside', this.onUp, this);
    scene.events.once('shutdown', () => this.destroy());
  }

  buildJoystick() {
    const s = this.scene;
    const j = this.layout.joy;
    const r = JOY_R * j.scale;
    this.joyR = r;
    this.joyBase = s.add.circle(j.x, j.y, r, 0x0a0d1c, 0.35)
      .setStrokeStyle(3, 0x7fb4ff, 0.5).setDepth(200);
    this.joyKnob = s.add.circle(j.x, j.y, KNOB_R * j.scale, 0x7fb4ff, 0.5)
      .setStrokeStyle(3, 0xffffff, 0.7).setDepth(201);

    // Zona táctil: toda la mitad izquierda de la pantalla.
    this.joyZone = s.add.zone(0, 80, 640, 640).setOrigin(0, 0)
      .setDepth(199).setInteractive();
    this.joyZone.on('pointerdown', (p) => {
      if (this.joyPointer) return;
      this.joyPointer = p;
      this.joyCenter = { x: p.x, y: p.y };
      this.joyBase.setPosition(p.x, p.y).setAlpha(1);
      this.joyKnob.setPosition(p.x, p.y).setAlpha(1);
      this.onMove(p);
    });
  }

  onMove(p) {
    if (!this.joyPointer || p.id !== this.joyPointer.id) return;
    const c = this.joyCenter;
    let dx = p.x - c.x;
    let dy = p.y - c.y;
    const len = Math.hypot(dx, dy);
    const R = this.joyR;

    // El centro sigue al dedo si se aleja demasiado.
    if (len > R * FOLLOW_SLACK) {
      const k = (len - R * FOLLOW_SLACK) / len;
      c.x += dx * k;
      c.y += dy * k;
      dx = p.x - c.x;
      dy = p.y - c.y;
      this.joyBase.setPosition(c.x, c.y);
    }
    const l2 = Math.hypot(dx, dy);
    if (l2 > R) {
      dx = (dx / l2) * R;
      dy = (dy / l2) * R;
    }
    this.joyKnob.setPosition(c.x + dx, c.y + dy);

    const nx = dx / R;
    const ny = dy / R;
    this.moveAxis = Math.abs(nx) < DEAD_ZONE ? 0 : Math.sign(nx);
    this.running = Math.abs(nx) >= RUN_ZONE;
    this.upPressed = ny < -0.6;
  }

  onUp(p) {
    if (!this.joyPointer || p.id !== this.joyPointer.id) return;
    this.joyPointer = null;
    this.moveAxis = 0;
    this.running = false;
    this.upPressed = false;
    const j = this.layout.joy;
    this.joyCenter = { x: j.x, y: j.y };
    this.joyBase.setPosition(j.x, j.y).setAlpha(0.6);
    this.joyKnob.setPosition(j.x, j.y).setAlpha(0.6);
  }

  // Botón circular con animación de pulsación.
  addButton(name, label, color, onDown, onUp) {
    const s = this.scene;
    const spec = this.layout[name];
    const r = Math.round(54 * spec.scale);
    const c = s.add.container(spec.x, spec.y).setDepth(200);
    const bg = s.add.circle(0, 0, r, 0x0a0d1c, 0.55).setStrokeStyle(4, color, 0.9);
    const txt = s.add.text(0, 0, label, {
      fontFamily: 'Arial Black, Arial, sans-serif',
      fontSize: `${Math.round(r * 0.55)}px`,
      color: '#ffffff', stroke: '#000000', strokeThickness: 4
    }).setOrigin(0.5);
    c.add([bg, txt]);
    c.setSize(r * 2, r * 2).setInteractive();

    const btn = { c, bg, r, color, pointer: null };
    c.on('pointerdown', (p) => {
      if (!this.enabled || btn.pointer) return;
      btn.pointer = p;
      c.setScale(0.9);
      bg.setFillStyle(color, 0.45);
      if (onDown) onDown();
    });
    const release = (p) => {
      if (!btn.pointer || (p && p.id !== btn.pointer.id)) return;
      btn.pointer = null;
      c.setScale(1);
      bg.setFillStyle(0x0a0d1c, 0.55);
      if (onUp) onUp();
    };
    c.on('pointerup', release);
    c.on('pointerout', release);
    s.input.on('pointerup', release);
    this.buttons[name] = btn;
    return btn;
  }

  buildButtons() {
    const p = this.player;
    const cs = this.combat;
    this.addButton('light', 'L', 0x7fb4ff, () => cs.tryAttack(p, 'light'));
    this.addButton('heavy', 'H', 0xffa94a, () => cs.tryAttack(p, 'heavy'));
    this.addButton('jump', 'SAL', 0x6fe39a, () => p.jump());
    this.addButton('dash', 'DSH', 0xffd34a, () => this.doDash());
    this.addButton('block', 'BLQ', 0xb48cff,
      () => { this.holdButtons.block = true; },
      () => { this.holdButtons.block = false; });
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
      const j = this.layout.joy;
      this.joyBase.setPosition(j.x, j.y);
      this.joyKnob.setPosition(j.x, j.y);
    }
  }

  destroy() {
    this.scene.input.off('pointermove', this.onMove, this);
    this.scene.input.off('pointerup', this.onUp, this);
    this.scene.input.off('pointerupoutside', this.onUp, this);
  }
      }
