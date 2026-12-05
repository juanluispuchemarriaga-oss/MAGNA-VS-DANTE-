export const State = {
  IDLE: 'idle',
  WALK: 'walk',
  RUN: 'run',
  DASH: 'dash',
  BACKDASH: 'backdash',
  JUMP: 'jump',
  FALL: 'fall',
  LAND: 'land',
  ATTACK: 'attack',
  BLOCK: 'block',
  HITSTUN: 'hitstun',
  BLOCKSTUN: 'blockstun',
  KNOCKDOWN: 'knockdown',
  GETUP: 'getup',
  WIN: 'win',
  LOSE: 'lose'
};

// Estados en los que el luchador puede empezar una acción nueva.
export const ACTIONABLE = new Set([
  State.IDLE, State.WALK, State.RUN, State.BLOCK
]);

// Estados en los que se puede mover horizontalmente.
export const MOVABLE = new Set([
  State.IDLE, State.WALK, State.RUN, State.JUMP, State.FALL
]);

// Estados en el aire.
export const AIRBORNE = new Set([State.JUMP, State.FALL]);

// Estados en los que el golpe es inevitable (sin defensa).
export const VULNERABLE = new Set([
  State.IDLE, State.WALK, State.RUN, State.JUMP, State.FALL, State.LAND,
  State.ATTACK, State.HITSTUN, State.BLOCKSTUN
]);

export class StateMachine {
  constructor(initial = State.IDLE) {
    this.state = initial;
    this.timer = 0;
    this.duration = 0;
    this.onEnd = null;
  }

  // Cambia de estado. duration en ms (0 = sin límite). onEnd se llama al expirar.
  set(state, duration = 0, onEnd = null) {
    this.state = state;
    this.timer = 0;
    this.duration = duration;
    this.onEnd = onEnd;
  }

  is(...states) {
    return states.includes(this.state);
  }

  update(dt) {
    this.timer += dt;
    if (this.duration > 0 && this.timer >= this.duration) {
      const cb = this.onEnd;
      this.duration = 0;
      this.onEnd = null;
      if (cb) cb();
    }
  }
}
