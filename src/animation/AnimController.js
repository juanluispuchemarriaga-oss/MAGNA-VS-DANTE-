import { State } from '../combat/stateMachine.js';

// Elige la pose del rig según el estado del luchador.
export default class AnimController {
  constructor(rig, data) {
    this.rig = rig;
    this.states = data.states;
    this.attacks = data.attacks;
    this.key = null;
    this.frameIndex = 0;
    this.frameTime = 0;
    this.phase = null;
    this.lightVariant = 0;
    this.lastAttack = null;
    this.flashTimer = 0;
  }

  // Llamar cada fotograma con el luchador y dt en ms.
  update(f, dt) {
    const r = this.rig;
    if (this.flashTimer > 0) {
      this.flashTimer -= dt;
      if (this.flashTimer <= 0) r.clearFlash();
    }

    if (f.state === State.ATTACK && f.attack) {
      this.updateAttack(f);
    } else {
      this.lastAttack = null;
      this.updateState(f, dt);
    }
    r.update(dt);
  }

  stateKey(f) {
    switch (f.state) {
      case State.IDLE: return 'idle';
      case State.WALK: return 'walk';
      case State.RUN: return 'run';
      case State.DASH: return 'dash';
      case State.BACKDASH: return 'backdash';
      case State.JUMP: return 'jump';
      case State.FALL: return 'fall';
      case State.LAND: return 'land';
      case State.BLOCK: return 'block';
      case State.BLOCKSTUN: return 'blockstun';
      case State.HITSTUN: return 'hitstun';
      case State.KNOCKDOWN: return 'knockdown';
      case State.GETUP: return 'getup';
      case State.WIN: return 'win';
      case State.LOSE: return 'lose';
      default: return 'idle';
    }
  }

  updateState(f, dt) {
    const key = this.stateKey(f);
    const anim = this.states[key] || this.states.idle;
    if (key !== this.key) {
      this.key = key;
      this.frameIndex = 0;
      this.frameTime = 0;
      this.phase = null;
      this.apply(anim.frames[0]);
      return;
    }
    if (anim.frames.length > 1) {
      this.frameTime += dt;
      const cur = anim.frames[this.frameIndex];
      if (this.frameTime >= cur.ms) {
        this.frameTime = 0;
        this.frameIndex = (this.frameIndex + 1) % anim.frames.length;
        this.apply(anim.frames[this.frameIndex]);
      }
    }
  }

  updateAttack(f) {
    const atk = f.attack;
    const phase = f.attackPhase() || 'recovery';
    const id = `${atk.id}@${f.fsm.timer < 1 ? 'new' : ''}`;
    if (this.lastAttack !== atk || (phase === 'startup' && this.phase === null)) {
      if (this.lastAttack !== atk) {
        if (atk.id === 'light') this.lightVariant = (this.lightVariant + 1) % 2;
        this.lastAttack = atk;
        this.phase = null;
      }
    }
    if (phase === this.phase) return;
    this.phase = phase;
    this.key = `attack:${atk.id}`;

    const set = this.attacks[atk.id];
    const variants = Array.isArray(set) ? set : null;
    const data = variants
      ? variants[atk.id === 'light' ? this.lightVariant % variants.length : 0]
      : set;
    const pose = data ? data[phase] : null;
    if (pose) {
      const { tau, ...rest } = pose;
      this.rig.setPose(rest, tau || 60);
    }
    void id;
  }

  apply(frame) {
    this.rig.setPose(frame.pose, frame.tau);
  }

  // Destello blanco breve al recibir un golpe.
  hitFlash(ms = 90) {
    this.rig.flash(0xffffff);
    this.flashTimer = ms;
  }
        }
