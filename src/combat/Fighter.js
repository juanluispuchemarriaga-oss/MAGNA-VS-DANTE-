import { StateMachine, State, ACTIONABLE, MOVABLE, AIRBORNE } from './stateMachine.js';
import Rig from '../animation/Rig.js';
import AnimController from '../animation/AnimController.js';
import { getCharacter } from '../characters/registry.js';

const GRAVITY = 1900;
const MAX_RUN_SPEED_MULT = 1;

export default class Fighter {
  constructor(scene, config, x, groundY, facing) {
    this.scene = scene;
    this.config = config;
    this.stats = config.stats;
    this.id = config.id;
    this.groundY = groundY;

    this.x = x;
    this.y = groundY;
    this.vx = 0;
    this.vy = 0;
    this.facing = facing;

    this.health = this.stats.maxHealth;
    this.mana = this.stats.maxMana;
    this.infiniteMana = false;

    this.fsm = new StateMachine(State.IDLE);

    // Intención de control (la rellena el jugador o la IA).
    this.input = { move: 0, run: false, block: false };

    this.invulnerable = 0;
    this.attack = null;
    this.attackHit = false;
    this.comboHits = 0;
    this.comboTimer = 0;
    this.cooldowns = {};
    this.hasAirJumped = false;
    this.wantsBlock = false;

    const def = getCharacter(config.id);
    if (def.skeleton) {
      this.rig = new Rig(scene, def.skeleton, def.skeleton.scale);
      this.rig.setDepth(10);
      this.anim = new AnimController(this.rig, def.anims);
      this.sprite = this.rig.container;
    } else {
      this.rig = null;
      this.anim = null;
      this.sprite = scene.add.image(x, groundY, config.textureKey)
        .setOrigin(0.5, 1)
        .setScale(0.5)
        .setDepth(10);
    }
    this.shadow = scene.add.ellipse(x, groundY, 110, 20, 0x000000, 0.4).setDepth(5);
    this.syncSprite();
  }

  get state() { return this.fsm.state; }
  get onGround() { return this.y >= this.groundY && this.vy >= 0; }
  get airborne() { return AIRBORNE.has(this.fsm.state); }
  get actionable() { return ACTIONABLE.has(this.fsm.state); }
  get blocking() { return this.fsm.state === State.BLOCK; }
  get dead() { return this.health <= 0; }

  // ---- Maná ----
  hasMana(cost) { return this.infiniteMana || this.mana >= cost; }
  spendMana(cost) {
    if (!this.infiniteMana) this.mana = Math.max(0, this.mana - cost);
  }

  // ---- Cooldowns ----
  cooldownLeft(id) { return Math.max(0, (this.cooldowns[id] || 0)); }
  setCooldown(id, ms) { this.cooldowns[id] = ms; }

  // ---- Acciones ----
  faceTo(other) {
    this.facing = other.x >= this.x ? 1 : -1;
  }

  jump() {
    if (!this.actionable && !(this.airborne && !this.hasAirJumped)) return false;
    if (this.airborne) {
      this.hasAirJumped = true;
      this.vy = -this.stats.jumpForce * 0.85;
    } else {
      this.vy = -this.stats.jumpForce;
    }
    this.fsm.set(State.JUMP);
    return true;
  }

  dash(dir) {
    if (!this.actionable) return false;
    if (this.cooldownLeft('dash') > 0) return false;
    const forward = dir === this.facing;
    this.vx = dir * (forward ? 620 : 520);
    this.setCooldown('dash', 600);
    if (!forward) this.invulnerable = Math.max(this.invulnerable, 180);
    this.fsm.set(forward ? State.DASH : State.BACKDASH, forward ? 220 : 240, () => {
      this.vx = 0;
      this.fsm.set(State.IDLE);
    });
    return true;
  }

  startBlock() {
    if (this.actionable && !this.blocking) this.fsm.set(State.BLOCK);
  }

  stopBlock() {
    if (this.blocking) this.fsm.set(State.IDLE);
  }

  // Inicia un ataque definido por datos. Ver CombatSystem.
  startAttack(attack) {
    if (!this.actionable && !(attack.cancelFromAttack && this.state === State.ATTACK)) return false;
    this.attack = attack;
    this.attackHit = false;
    this.vx = 0;
    this.fsm.set(State.ATTACK, attack.startup + attack.active + attack.recovery, () => {
      this.attack = null;
      this.fsm.set(State.IDLE);
    });
    return true;
  }

  // Fase actual del ataque: 'startup' | 'active' | 'recovery' | null
  attackPhase() {
    if (this.state !== State.ATTACK || !this.attack) return null;
    const t = this.fsm.timer;
    const a = this.attack;
    if (t < a.startup) return 'startup';
    if (t < a.startup + a.active) return 'active';
    return 'recovery';
  }

  win() { this.fsm.set(State.WIN); this.vx = 0; }
  lose() { this.fsm.set(State.LOSE); this.vx = 0; }

  // ---- Actualización ----
  update(dt, bounds) {
    const sec = dt / 1000;
    this.fsm.update(dt);

    if (this.invulnerable > 0) this.invulnerable -= dt;
    Object.keys(this.cooldowns).forEach((k) => {
      if (this.cooldowns[k] > 0) this.cooldowns[k] -= dt;
    });
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.comboHits = 0;
    }
    if (this.state !== State.WIN && this.state !== State.LOSE && !this.dead) {
      this.mana = Math.min(this.stats.maxMana, this.mana + this.stats.manaRegen * sec);
    }

    this.applyInput();

    // Física
    if (this.y < this.groundY || this.vy < 0) {
      this.vy += GRAVITY * sec;
    }
    this.x += this.vx * sec;
    this.y += this.vy * sec;

    if (this.y >= this.groundY) {
      this.y = this.groundY;
      if (this.vy > 0) {
        this.vy = 0;
        this.hasAirJumped = false;
        if (this.airborne) {
          this.vx = 0;
          this.fsm.set(State.LAND, 120, () => this.fsm.set(State.IDLE));
        }
      }
    } else if (this.state === State.JUMP && this.vy > 0) {
      this.fsm.set(State.FALL);
    }

    this.x = Math.max(bounds.left, Math.min(bounds.right, this.x));

    // Fricción en el suelo cuando no hay control.
    if (this.onGround && !MOVABLE.has(this.state) && this.state !== State.DASH && this.state !== State.BACKDASH) {
      this.vx *= Math.pow(0.0008, sec);
      if (Math.abs(this.vx) < 5) this.vx = 0;
    }

    if (this.anim) this.anim.update(this, dt);
    this.syncSprite();
  }

  applyInput() {
    const s = this.state;
    if (this.input.block && this.actionable) this.startBlock();
    else if (!this.input.block && this.blocking) this.stopBlock();

    if (!MOVABLE.has(s)) return;
    const move = this.input.move;

    if (s === State.JUMP || s === State.FALL) {
      if (move !== 0) this.vx = move * this.stats.walkSpeed * 1.1;
      return;
    }
    if (move === 0) {
      this.vx = 0;
      if (s !== State.IDLE) this.fsm.set(State.IDLE);
      return;
    }
    const speed = this.input.run
      ? this.stats.runSpeed * MAX_RUN_SPEED_MULT
      : this.stats.walkSpeed;
    this.vx = move * speed;
    const next = this.input.run ? State.RUN : State.WALK;
    if (s !== next) this.fsm.set(next);
  }

  syncSprite() {
    this.sprite.setPosition(this.x, this.y);
    if (this.rig) this.rig.setFlipX(this.facing === -1);
    else this.sprite.setFlipX(this.facing === -1);
    const air = Math.max(0, this.groundY - this.y);
    this.shadow.setPosition(this.x, this.groundY + 2);
    this.shadow.setScale(Math.max(0.4, 1 - air / 500), 1);
  }

  destroy() {
    if (this.rig) this.rig.destroy();
    else this.sprite.destroy();
    this.shadow.destroy();
  }
        }
