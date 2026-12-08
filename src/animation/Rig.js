const D2R = Math.PI / 180;
const ROOT_DEFAULT = { x: 0, y: 0, rot: 0, sx: 1, sy: 1 };

// Esqueleto 2D por huesos. Un solo hueso raíz (hip); el resto cuelga de él.
// Pose: { x, y, rot, sx, sy, <hueso>: grados }. Lo que falta vuelve a reposo.
export default class Rig {
  constructor(scene, skeleton, scale = 0.5) {
    this.scene = scene;
    this.baseScale = scale;
    this.flip = false;
    this.container = scene.add.container(0, 0);
    this.cur = { ...ROOT_DEFAULT };
    this.tgt = { ...ROOT_DEFAULT };
    this.tau = 60;

    const byName = {};
    this.bones = skeleton.bones.map((def) => {
      const img = scene.add.image(0, 0, def.key).setOrigin(def.ox, def.oy);
      img.z = def.z || 0;
      this.container.add(img);
      this.cur[def.name] = 0;
      this.tgt[def.name] = 0;
      const bone = { def, img, parent: null, wx: 0, wy: 0, wr: 0 };
      byName[def.name] = bone;
      return bone;
    });
    this.bones.forEach((b) => {
      b.parent = b.def.parent ? byName[b.def.parent] : null;
    });
    this.container.sort('z');
    this.applyTransforms();
  }

  // Cambia la pose objetivo. tau = suavizado en ms (menor = más brusco).
  setPose(pose, tau = 60) {
    this.tau = tau;
    Object.keys(this.tgt).forEach((k) => {
      this.tgt[k] = pose[k] !== undefined ? pose[k] : (ROOT_DEFAULT[k] ?? 0);
    });
  }

  snap() {
    Object.keys(this.tgt).forEach((k) => { this.cur[k] = this.tgt[k]; });
    this.applyTransforms();
  }

  update(dt) {
    const k = 1 - Math.exp(-dt / Math.max(1, this.tau));
    Object.keys(this.tgt).forEach((key) => {
      this.cur[key] += (this.tgt[key] - this.cur[key]) * k;
    });
    this.applyTransforms();
  }

  applyTransforms() {
    const c = this.cur;
    this.bones.forEach((b) => {
      const d = b.def;
      const p = b.parent;
      if (!p) {
        b.wx = d.x + c.x;
        b.wy = d.y + c.y;
        b.wr = (c.rot + (c[d.name] || 0)) * D2R;
      } else {
        const cos = Math.cos(p.wr);
        const sin = Math.sin(p.wr);
        b.wx = p.wx + d.x * cos - d.y * sin;
        b.wy = p.wy + d.x * sin + d.y * cos;
        b.wr = p.wr + (c[d.name] || 0) * D2R;
      }
      b.img.setPosition(b.wx, b.wy);
      b.img.setRotation(b.wr);
    });
    this.container.setScale(
      this.baseScale * (this.flip ? -1 : 1) * c.sx,
      this.baseScale * c.sy
    );
  }

  // Posición mundial de un hueso (para anclar efectos, p. ej. la mano).
  getBonePoint(name, lx = 0, ly = 0) {
    const b = this.bones.find((bn) => bn.def.name === name);
    if (!b) return { x: this.container.x, y: this.container.y };
    const cos = Math.cos(b.wr);
    const sin = Math.sin(b.wr);
    const px = b.wx + lx * cos - ly * sin;
    const py = b.wy + lx * sin + ly * cos;
    const s = this.baseScale * this.container.scaleY;
    const sign = this.flip ? -1 : 1;
    return {
      x: this.container.x + px * s * sign,
      y: this.container.y + py * s
    };
  }

  flash(color = 0xffffff) {
    this.bones.forEach((b) => b.img.setTintFill(color));
  }

  clearFlash() {
    this.bones.forEach((b) => b.img.clearTint());
  }

  setPosition(x, y) { this.container.setPosition(x, y); return this; }
  setFlipX(value) { this.flip = !!value; return this; }
  setDepth(d) { this.container.setDepth(d); return this; }
  destroy() { this.container.destroy(); }
  }
