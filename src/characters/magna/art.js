import config from './config.js';

const W = 400;
const H = 640;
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

function mirror(pts) {
  return pts.map(([x, y]) => [W - x, y]);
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

function line(ctx, x1, y1, x2, y2, w = 3, color = INK) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineWidth = w;
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function fur(ctx, cx, cy, rx, ry, rot, n, fill) {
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

function drawCape(ctx) {
  poly(ctx, [[140, 190], [260, 190], [272, 570], [128, 570]], '#121730', false);
  const left = [
    [135, 172], [92, 225], [58, 400], [34, 560], [30, 612], [52, 598], [66, 616],
    [88, 600], [106, 618], [126, 596], [142, 560], [148, 330]
  ];
  poly(ctx, left, '#1e2646');
  poly(ctx, mirror(left), '#1e2646');
  [[75, 260, 52, 560], [105, 250, 90, 570], [325, 260, 348, 560], [295, 250, 310, 570]]
    .forEach(([a, b, c, d]) => line(ctx, a, b, c, d, 2, '#2f3a68'));
}

function drawLegs(ctx) {
  const thigh = [[148, 350], [200, 350], [204, 440], [214, 500], [146, 500], [140, 430]];
  const wrap = [[146, 496], [214, 496], [212, 530], [148, 530]];
  const calf = [[154, 530], [206, 530], [204, 590], [156, 590]];
  const boot = [[150, 586], [210, 586], [218, 606], [224, 622], [130, 622], [136, 604]];
  [false, true].forEach((m) => {
    const f = (p) => (m ? mirror(p) : p);
    poly(ctx, f(thigh), '#2b2220');
    poly(ctx, f(calf), '#6b4a35');
    poly(ctx, f(wrap), '#8a6246');
    poly(ctx, f(boot), '#6b4a35');
    const s = f([[160, 600], [208, 600]]);
    line(ctx, s[0][0], s[0][1], s[1][0], s[1][1], 3, '#3a281c');
  });
}

function drawTorso(ctx) {
  poly(ctx, [[140, 200], [260, 200], [268, 300], [258, 352], [142, 352], [132, 300]], '#6b4a35');
  [170, 200, 230].forEach((x) => line(ctx, x, 215, x, 330, 2, 'rgba(20,16,26,0.45)'));
  poly(ctx, [[150, 205], [172, 205], [262, 300], [240, 312]], '#3a2a22');
  poly(ctx, [[138, 334], [262, 334], [262, 358], [138, 358]], '#2b1f1a');
  poly(ctx, [[188, 336], [214, 336], [214, 354], [188, 354]], '#9aa3b5');
  poly(ctx, [[206, 358], [228, 358], [228, 374], [206, 374]], '#9aa3b5');
  poly(ctx, [[178, 165], [222, 165], [232, 208], [168, 208]], '#17141a');
}

function drawArms(ctx) {
  limb(ctx, [[148, 218], [106, 288], [158, 344]], 32, '#6b4a35');
  ell(ctx, 164, 348, 15, 13, '#17141a');
  line(ctx, 118, 296, 140, 318, 6, '#8a6246');
  limb(ctx, [[252, 218], [312, 280], [296, 196]], 32, '#6b4a35');
  line(ctx, 300, 214, 322, 236, 6, '#8a6246');
  ell(ctx, 296, 182, 14, 16, '#d6a07a');
  line(ctx, 290, 172, 296, 164, 3);
}

function drawFur(ctx) {
  fur(ctx, 140, 196, 72, 40, -0.35, 11, '#aeb4c8');
  fur(ctx, 140, 188, 68, 36, -0.35, 11, '#f4f4fa');
  fur(ctx, 262, 196, 72, 40, 0.35, 11, '#aeb4c8');
  fur(ctx, 262, 188, 68, 36, 0.35, 11, '#f4f4fa');
}

function drawHead(ctx) {
  ell(ctx, 164, 128, 7, 12, '#c48e6a');
  ell(ctx, 236, 128, 7, 12, '#c48e6a');
  poly(ctx, [[170, 82], [230, 82], [236, 130], [222, 165], [200, 176], [178, 165], [164, 130]], '#d6a07a');
  poly(ctx, [[166, 90], [168, 64], [200, 58], [232, 64], [234, 90], [226, 80], [200, 74], [174, 80]], '#1c1820');
  for (let i = 0; i < 7; i++) line(ctx, 178 + i * 7.5, 82, 178 + i * 7.5, 96, 2, 'rgba(20,16,26,0.7)');
  [186, 214].forEach((ex) => {
    ell(ctx, ex, 120, 9, 4.5, '#f2ece4', false);
    ell(ctx, ex, 121, 3.6, 3.6, '#1c1820', false);
    line(ctx, ex - 11, 115, ex + 11, 116, 3.5);
    line(ctx, ex - 9, 127, ex + 9, 127, 1.5, 'rgba(20,16,26,0.45)');
    line(ctx, ex - 12, 108, ex + 10, 109, 3);
  });
  line(ctx, 200, 124, 197, 140, 2);
  line(ctx, 197, 140, 204, 141, 2);
  line(ctx, 188, 148, 212, 147, 3, '#1c1820');
  ctx.beginPath();
  ctx.moveTo(190, 154);
  ctx.quadraticCurveTo(202, 158, 213, 151);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = INK;
  ctx.stroke();
  poly(ctx, [[190, 160], [210, 160], [206, 177], [194, 177]], '#1c1820', false);
  poly(ctx, [[167, 66], [233, 66], [237, 46], [163, 46]], '#c9a24a');
  for (let i = 0; i < 9; i++) {
    const x = 165 + i * 8.75;
    poly(ctx, [[x, 46], [x + 4.4, 8 + (i % 2) * 6], [x + 8.75, 46]], '#d8b24f');
  }
  [176, 200, 224].forEach((x) => ell(ctx, x, 56, 4, 4, '#b8392f', false));
}

function drawFigure(ctx) {
  drawCape(ctx);
  drawLegs(ctx);
  drawTorso(ctx);
  drawArms(ctx);
  drawFur(ctx);
  drawHead(ctx);
}

export function drawMagna(scene) {
  if (!scene.textures.exists(config.textureKey)) {
    const tex = scene.textures.createCanvas(config.textureKey, W, H);
    drawFigure(tex.getContext());
    tex.refresh();
  }
  if (!scene.textures.exists(config.portraitKey)) {
    const size = 256;
    const tex = scene.textures.createCanvas(config.portraitKey, size, size);
    const ctx = tex.getContext();
    const g = ctx.createRadialGradient(128, 110, 10, 128, 128, 180);
    g.addColorStop(0, '#2d3a66');
    g.addColorStop(1, '#0b0e1c');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    const s = 1.55;
    ctx.save();
    ctx.translate(128 - 200 * s, 118 - 105 * s);
    ctx.scale(s, s);
    drawFigure(ctx);
    ctx.restore();
    tex.refresh();
  }
       }
