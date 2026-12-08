const INK = '#14101a';

function poly(ctx, pts, fill, line = true) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (line) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
}

function ell(ctx, x, y, rx, ry, fill, line = true) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (line) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.stroke();
  }
}

function line(ctx, x1, y1, x2, y2, w = 3, color = INK) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineWidth = w;
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function limb(ctx, pts, w, color) {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  [[w + 6, INK], [w, color]].forEach(([lw, col]) => {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.lineWidth = lw;
    ctx.strokeStyle = col;
    ctx.stroke();
  });
}

// Oscurece la pieza (para brazo y pierna del lado lejano).
function shade(ctx, w, h, a) {
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';
  ctx.fillStyle = `rgba(5,5,20,${a})`;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

function furClump(ctx, cx, cy, rx, ry, rot, n, fill) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 2;
    const k = i % 2 === 0 ? 1.18 + ((i * 7) % 5) * 0.05 : 0.8;
    const x = Math.cos(a) * rx * k;
    const y = Math.sin(a) * ry * k;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();
}

// ---- Cabeza 110x150. Articulación (cuello) en (55,132). ----
function drawHead(ctx) {
  poly(ctx, [[44, 108], [66, 108], [68, 150], [42, 150]], '#c48e6a');
  ell(ctx, 25, 82, 6, 11, '#c48e6a');
  ell(ctx, 85, 82, 6, 11, '#c48e6a');
  poly(ctx, [[30, 36], [80, 36], [86, 78], [72, 112], [55, 122], [38, 112], [24, 78]], '#d6a07a');
  poly(ctx, [[27, 58], [28, 34], [55, 28], [82, 34], [83, 58], [75, 46], [55, 40], [35, 46]], '#1c1820');
  for (let i = 0; i < 7; i++) line(ctx, 36 + i * 6.3, 40, 36 + i * 6.3, 54, 2, 'rgba(20,16,26,0.75)');
  [42, 68].forEach((ex) => {
    ell(ctx, ex, 80, 9, 4.5, '#f2ece4', false);
    ell(ctx, ex + 1, 81, 3.6, 3.6, '#1c1820', false);
    line(ctx, ex - 11, 75, ex + 11, 76, 3.5);
    line(ctx, ex - 9, 87, ex + 9, 87, 1.5, 'rgba(20,16,26,0.45)');
    line(ctx, ex - 12, 68, ex + 10, 69, 3);
  });
  line(ctx, 55, 84, 52, 100, 2);
  line(ctx, 52, 100, 59, 101, 2);
  poly(ctx, [[44, 108], [66, 108], [62, 124], [48, 124]], '#1c1820', false);
  ctx.beginPath();
  ctx.moveTo(44, 104);
  ctx.quadraticCurveTo(56, 109, 68, 102);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = INK;
  ctx.stroke();
  poly(ctx, [[28, 30], [82, 30], [84, 16], [26, 16]], '#c9a24a');
  for (let i = 0; i < 9; i++) {
    const x = 26 + i * 6.5;
    poly(ctx, [[x, 16], [x + 3.2, 1 + (i % 2) * 5], [x + 6.5, 16]], '#d8b24f');
  }
  [38, 55, 72].forEach((x) => ell(ctx, x, 23, 3.5, 3.5, '#b8392f', false));
}

// ---- Pelaje 240x100. Centrado. ----
function drawFur(ctx) {
  furClump(ctx, 72, 54, 62, 32, -0.3, 11, '#aeb4c8');
  furClump(ctx, 72, 48, 58, 29, -0.3, 11, '#f4f4fa');
  furClump(ctx, 168, 54, 62, 32, 0.3, 11, '#aeb4c8');
  furClump(ctx, 168, 48, 58, 29, 0.3, 11, '#f4f4fa');
  furClump(ctx, 120, 58, 40, 24, 0, 9, '#e6e8f2');
}

// ---- Torso 140x200. Articulación (cintura) en (70,165). ----
function drawTorso(ctx) {
  poly(ctx, [[18, 176], [122, 176], [130, 198], [10, 198]], '#5a3d2c');
  poly(ctx, [[24, 14], [116, 14], [124, 100], [116, 176], [24, 176], [16, 100]], '#6b4a35');
  [50, 70, 90].forEach((x) => line(ctx, x, 28, x, 148, 2, 'rgba(20,16,26,0.45)'));
  poly(ctx, [[26, 16], [48, 16], [122, 120], [100, 134]], '#3a2a22');
  poly(ctx, [[16, 150], [124, 150], [124, 176], [16, 176]], '#2b1f1a');
  poly(ctx, [[52, 154], [80, 154], [80, 172], [52, 172]], '#9aa3b5');
  poly(ctx, [[58, 158], [74, 158], [74, 168], [58, 168]], '#2b1f1a', false);
  poly(ctx, [[92, 160], [112, 160], [112, 174], [92, 174]], '#9aa3b5');
  poly(ctx, [[48, 0], [92, 0], [100, 24], [40, 24]], '#17141a');
}

// ---- Capa 220x400. Articulación (hombros) en (110,8). ----
function drawCape(ctx) {
  const pts = [
    [70, 0], [150, 0], [172, 60], [200, 250], [214, 380], [196, 392], [184, 372],
    [164, 396], [144, 376], [124, 398], [104, 376], [84, 396], [64, 376], [40, 394],
    [28, 362], [18, 250], [48, 60]
  ];
  poly(ctx, pts, '#1e2646');
  poly(ctx, [[84, 10], [136, 10], [150, 70], [160, 330], [60, 330], [70, 70]], '#121730', false);
  [[60, 40, 40, 360], [90, 30, 84, 372], [130, 30, 136, 372], [160, 40, 182, 360]]
    .forEach(([a, b, c, d]) => line(ctx, a, b, c, d, 2, '#2f3a68'));
       }
// ---- Brazo superior 44x110. Articulación (hombro) en (22,16). ----
function drawUpperArm(ctx) {
  limb(ctx, [[22, 18], [22, 90]], 30, '#6b4a35');
  line(ctx, 10, 60, 34, 60, 5, '#8a6246');
}

// ---- Antebrazo + mano 44x110. Articulación (codo) en (22,14). ----
function drawForearm(ctx) {
  limb(ctx, [[22, 16], [22, 70]], 28, '#6b4a35');
  line(ctx, 10, 48, 34, 48, 5, '#8a6246');
  poly(ctx, [[8, 66], [36, 66], [36, 80], [8, 80]], '#2b1f1a');
  ell(ctx, 22, 90, 14, 14, '#d6a07a');
  line(ctx, 14, 88, 30, 88, 2);
}

// ---- Muslo 56x130. Articulación (cadera) en (28,14). ----
function drawThigh(ctx) {
  poly(ctx, [[8, 8], [48, 8], [52, 70], [50, 120], [6, 120], [4, 70]], '#2b2220');
  poly(ctx, [[4, 100], [52, 100], [52, 124], [4, 124]], '#8a6246');
}

// ---- Pierna inferior + bota 64x130. Articulación (rodilla) en (30,10). ----
function drawShin(ctx) {
  poly(ctx, [[10, 6], [50, 6], [48, 90], [12, 90]], '#6b4a35');
  poly(ctx, [[8, 84], [52, 84], [60, 106], [64, 124], [2, 124], [6, 104]], '#6b4a35');
  line(ctx, 14, 98, 50, 98, 3, '#3a281c');
}

export const MAGNA_PARTS = {
  head: { w: 110, h: 150, draw: drawHead },
  fur: { w: 240, h: 100, draw: drawFur },
  torso: { w: 140, h: 200, draw: drawTorso },
  cape: { w: 220, h: 400, draw: drawCape },
  upperArm: { w: 44, h: 110, draw: drawUpperArm },
  forearm: { w: 44, h: 110, draw: drawForearm },
  thigh: { w: 56, h: 130, draw: drawThigh },
  shin: { w: 64, h: 130, draw: drawShin },
  upperArmFar: { w: 44, h: 110, draw: drawUpperArm, shade: 0.35 },
  forearmFar: { w: 44, h: 110, draw: drawForearm, shade: 0.35 },
  thighFar: { w: 56, h: 130, draw: drawThigh, shade: 0.35 },
  shinFar: { w: 64, h: 130, draw: drawShin, shade: 0.35 }
};

// Crea una textura por pieza: 'magna-<nombre>'.
export function buildMagnaParts(scene) {
  Object.entries(MAGNA_PARTS).forEach(([name, p]) => {
    const key = `magna-${name}`;
    if (scene.textures.exists(key)) return;
    const tex = scene.textures.createCanvas(key, p.w, p.h);
    const ctx = tex.getContext();
    p.draw(ctx);
    if (p.shade) shade(ctx, p.w, p.h, p.shade);
    tex.refresh();
  });
    }
