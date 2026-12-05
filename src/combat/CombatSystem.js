import { State } from './stateMachine.js';
import { getHurtbox, getAttackBox, overlaps, contactPoint, separate } from './hitboxes.js';

// Ataques básicos comunes. Las habilidades de cada personaje seguirán este mismo formato.
export const BASIC_ATTACKS = {
  light: {
    id: 'light', name: 'Ataque ligero',
    damage: 35, startup: 80, active: 70, recovery: 130,
    reach: 80, height: 80, yOffset: 110,
    hitstun: 260, blockstun: 180, knockback: 140, hitstop: 50,
    lunge: 140, manaGain: 3, cancelFromAttack: true,
    chain: ['light', 'heavy']
  },
  heavy: {
    id: 'heavy', name: 'Ataque pesado',
    damage: 90, startup: 260, active: 100, recovery: 320,
    reach: 115, height: 110, yOffset: 100,
    hitstun: 400, blockstun: 280, knockback: 380, hitstop: 100,
    knockdown: true, launch: 300, lunge: 200, manaGain: 6,
    cancelFromAttack: true, chain: []
  }
};

const COMBO_WINDOW = 900;

export default class CombatSystem {
  constructor(scene, p1, p2, opts = {}) {
    this.scene = scene;
    this.fighters = [p1, p2];
    this.bounds = opts.bounds || { left: 90, right: 1190 };
    this.timeLeft = opts.time === undefined ? 99000 : opts.time;
    this.noKO = !!opts.noKO;
    this.over = false;
    this.winner = null;
    this.elapsed = 0;
    this.hitstop = 0;

    this.fighters.forEach((f) => {
      f.record = { damage: 0, hits: 0, maxCombo: 0, blocked: 0 };
      f.chainCount = 0;
    });
  }

  opponent(f) {
    return f === this.fighters[0] ? this.fighters[1] : this.fighters[0];
  }

  update(dt) {
    if (this.hitstop > 0) {
      this.hitstop -= dt;
      return;
    }
    const [a, b] = this.fighters;

    this.fighters.forEach((f) => {
      const stand = f.state === State.IDLE || f.state === State.WALK ||
        f.state === State.RUN || f.state === State.BLOCK;
      if (f.onGround && stand) f.faceTo(this.opponent(f));
      f.update(dt, this.bounds);
    });

    separate(a, b);
    this.fighters.forEach((f) => {
      f.x = Math.max(this.bounds.left, Math.min(this.bounds.right, f.x));
      f.syncSprite();
    });

    if (this.over) return;
    this.resolveHits(a, b);
    this.resolveHits(b, a);

    this.elapsed += dt;
    if (Number.isFinite(this.timeLeft)) {
      this.timeLeft -= dt;
      if (this.timeLeft <= 0) {
        this.timeLeft = 0;
        this.timeUp();
      }
    }
  }

  // Intenta iniciar un ataque. key: 'light' | 'heavy' | objeto de ataque.
  tryAttack(f, key) {
    if (this.over) return false;
    const atk = typeof key === 'string' ? BASIC_ATTACKS[key] : key;
    if (!atk) return false;

    const fromAttack = f.state === State.ATTACK;
    if (fromAttack) {
      const cur = f.attack;
      const ok = cur && f.attackHit && f.attackPhase() !== 'startup' &&
        cur.chain && cur.chain.includes(atk.id) && f.chainCount < 3;
      if (!ok) return false;
    } else if (!f.actionable) {
      return false;
    }

    if (f.cooldownLeft(atk.id) > 0) return false;
    const cost = atk.mana || 0;
    if (!f.hasMana(cost)) {
      this.scene.events.emit('no-mana', { fighter: f });
      return false;
    }

    if (!fromAttack) {
      f.faceTo(this.opponent(f));
      f.chainCount = 0;
    }
    if (!f.startAttack(atk)) return false;

    f.chainCount += 1;
    f.spendMana(cost);
    if (atk.cooldown) f.setCooldown(atk.id, atk.cooldown);
    if (atk.lunge) f.vx = f.facing * atk.lunge;
    this.scene.events.emit('attack-start', { fighter: f, attack: atk });
    return true;
  }

  resolveHits(att, def) {
    if (att.attackPhase() !== 'active' || att.attackHit) return;
    const box = getAttackBox(att);
    const hurt = getHurtbox(def);
    if (!box || !overlaps(box, hurt)) return;
    if (def.invulnerable > 0) return;
    this.applyHit(att, def, contactPoint(box, hurt));
  }

  applyHit(att, def, point) {
    const atk = att.attack;
    const dir = att.facing;
    att.attackHit = true;
    this.hitstop = atk.hitstop || 60;

    const front = (att.x - def.x) * def.facing > 0;
    const blocked = def.blocking && front && !atk.guardBreak;

    if (blocked) {
      const chip = Math.round(atk.damage * 0.1);
      def.health = Math.max(1, def.health - chip);
      def.fsm.set(State.BLOCKSTUN, atk.blockstun || 200, () => {
        def.fsm.set(def.input.block ? State.BLOCK : State.IDLE);
      });
      def.vx = dir * (atk.knockback || 100) * 0.6;
      att.vx = -dir * 60;
      def.record.blocked += 1;
      this.scene.events.emit('combat-hit', {
        attacker: att, defender: def, attack: atk,
        damage: chip, blocked: true, point, combo: att.comboHits
      });
      return;
    }

    // Combo: se encadena mientras la ventana siga abierta.
    att.comboHits = att.comboTimer > 0 ? att.comboHits + 1 : 1;
    att.comboTimer = COMBO_WINDOW + (atk.hitstun || 300);

    const scale = Math.max(0.4, 1 - 0.1 * (att.comboHits - 1));
    const dmg = Math.round(atk.damage * scale);
    def.health = Math.max(this.noKO ? 1 : 0, def.health - dmg);

    att.record.damage += dmg;
    att.record.hits += 1;
    att.record.maxCombo = Math.max(att.record.maxCombo, att.comboHits);
    att.mana = Math.min(att.stats.maxMana, att.mana + (atk.manaGain ?? 4));

    def.attack = null;
    def.attackHit = false;

    const breaksGuard = atk.guardBreak && def.blocking;
    const knockdown = atk.knockdown || def.dead || !def.onGround;
    def.vx = dir * (atk.knockback || 120);

    if (knockdown) {
      def.vy = -(atk.launch || 320);
      def.invulnerable = 1300;
      def.fsm.set(State.KNOCKDOWN, 900, () => {
        def.fsm.set(State.GETUP, 400, () => def.fsm.set(State.IDLE));
      });
    } else {
      const stun = breaksGuard ? 800 : (atk.hitstun || 260);
      def.fsm.set(State.HITSTUN, stun, () => def.fsm.set(State.IDLE));
    }

    this.scene.events.emit('combat-hit', {
      attacker: att, defender: def, attack: atk,
      damage: dmg, blocked: false, guardBreak: !!breaksGuard,
      knockdown, point, combo: att.comboHits
    });

    if (def.dead && !this.noKO) this.finish(att);
  }

  timeUp() {
    const [a, b] = this.fighters;
    const ra = a.health / a.stats.maxHealth;
    const rb = b.health / b.stats.maxHealth;
    if (Math.abs(ra - rb) < 0.0001) this.finish(null);
    else this.finish(ra > rb ? a : b);
  }

  finish(winner) {
    if (this.over) return;
    this.over = true;
    this.winner = winner;
    this.fighters.forEach((f) => {
      if (winner && f === winner) f.win();
      else if (winner) f.lose();
    });
    this.scene.events.emit('combat-end', {
      winner,
      elapsed: this.elapsed,
      records: this.fighters.map((f) => ({ id: f.id, ...f.record }))
    });
  }
      }
