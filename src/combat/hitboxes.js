const BODY_HALF_WIDTH = 45;
const BODY_HEIGHT = 300;

// Rectángulo { x1, y1, x2, y2 } donde se recibe daño.
export function getHurtbox(f) {
  return {
    x1: f.x - BODY_HALF_WIDTH,
    x2: f.x + BODY_HALF_WIDTH,
    y1: f.y - BODY_HEIGHT,
    y2: f.y
  };
}

// Rectángulo del ataque activo. Usa los campos del ataque:
// reach (distancia desde el centro), width, height, yOffset (altura sobre el suelo).
export function getAttackBox(f) {
  const a = f.attack;
  if (!a) return null;
  const near = BODY_HALF_WIDTH - 10;
  const far = near + a.reach;
  const x1 = f.facing === 1 ? f.x + near : f.x - far;
  const x2 = f.facing === 1 ? f.x + far : f.x - near;
  const yBottom = f.y - (a.yOffset || 60);
  return { x1, x2, y1: yBottom - a.height, y2: yBottom };
}

export function overlaps(a, b) {
  return a.x1 < b.x2 && a.x2 > b.x1 && a.y1 < b.y2 && a.y2 > b.y1;
}

// Punto central de la zona de contacto, para posicionar efectos.
export function contactPoint(attackBox, hurtbox) {
  const x1 = Math.max(attackBox.x1, hurtbox.x1);
  const x2 = Math.min(attackBox.x2, hurtbox.x2);
  const y1 = Math.max(attackBox.y1, hurtbox.y1);
  const y2 = Math.min(attackBox.y2, hurtbox.y2);
  return { x: (x1 + x2) / 2, y: (y1 + y2) / 2 };
}

// Evita que los luchadores se atraviesen en el suelo.
export function separate(a, b, minDistance = 80) {
  if (a.y < a.groundY - 40 || b.y < b.groundY - 40) return;
  const dx = b.x - a.x;
  const overlap = minDistance - Math.abs(dx);
  if (overlap <= 0) return;
  const dir = dx >= 0 ? 1 : -1;
  a.x -= (dir * overlap) / 2;
  b.x += (dir * overlap) / 2;
}
