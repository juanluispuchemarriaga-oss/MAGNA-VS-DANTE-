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

function drawLegs(ctx) {
  const leg = [[160, 360], [200, 360], [206, 470], [212, 580], [166, 580], [162, 470]];
  const boot = [[158, 540], [214, 540], [216, 590], [226, 618], [138, 618], [148, 594]];
  [false, true].forEach((m) => {
    const f = (p) => (m ? mirror(p) : p);
    poly(ctx, f(leg), '#2a2f55');
    poly(ctx, f(boot), '#14141c');
    const a = f([[166, 548], [210, 548]]);
    line(ctx, a[0][0], a[0][1], a[1][0], a[1][1], 2, '#c8ccd8');
    const b = f([[170, 560], [170, 596]]);
    line(ctx, b[0][0], b[0][1], b[1][0], b[1][1], 2, '#c8ccd8');
  });
  line(ctx, 180, 400, 214, 420, 2, 'rgba(10,10,30,0.5)');
  line(ctx, 186, 430, 160, 446, 2, 'rgba(10,10,30,0.5)');
}

function drawTorso(ctx) {
  poly(ctx, [[150, 220], [250, 220], [256, 330], [144, 330]], '#2a2f55');
  poly(ctx, [[178, 214], [222, 214], [206, 290], [194, 290]], '#6a6e82');
  poly(ctx, [[176, 214], [200, 232], [200, 296], [190, 296]], '#2a2f55');
  line(ctx, 190, 240, 190, 300, 2, '#9aa0b8');
  poly(ctx, [[146, 318], [254, 318], [258, 346], [142, 346]], '#d8dce6');
  poly(ctx, [[142, 344], [258, 344], [258, 360], [142, 360]], '#14141c');
  poly(ctx, [[188, 346], [212, 346], [212, 358], [188, 358]], '#9aa3b5');
  ctx.strokeStyle = '#a0a6b8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(142, 352);
  ctx.quadraticCurveTo(128, 400, 140, 450);
  ctx.stroke();
  poly(ctx, [[252, 350], [276, 350], [278, 400], [254, 400]], '#14141c');
}

function drawArms(ctx) {
  limb(ctx, [[140, 236], [120, 300], [166, 338]], 26, '#5a6384');
  limb(ctx, [[260, 236], [280, 300], [234, 338]], 26, '#5a6384');
  poly(ctx, [[104, 256], [132, 246], [140, 290], [112, 298]], '#7a82a2');
  poly(ctx, mirror([[104, 256], [132, 246], [140, 290], [112, 298]]), '#7a82a2');
  ell(ctx, 170, 340, 16, 13, '#14141c');
  ell(ctx, 230, 340, 16, 13, '#14141c');
  ell(ctx, 170, 340, 6, 5, '#d6a07a', false);
  ell(ctx, 230, 340, 6, 5, '#d6a07a', false);
}

function drawCape(ctx) {
  const gold = '#d8b24f';
  const left = [[160, 196], [110, 204], [84, 240], [88, 280], [150, 268], [168, 230]];
  poly(ctx, left, '#17171f');
  poly(ctx, mirror(left), '#17171f');
  ctx.strokeStyle = gold;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(88, 280);
  ctx.lineTo(150, 268);
  ctx.moveTo(312, 280);
  ctx.lineTo(250, 268);
  ctx.stroke();
  poly(ctx, [[164, 200], [236, 200], [232, 232], [168, 232]], '#17171f');
  poly(ctx, [[168, 204], [232, 204], [226, 218], [174, 218]], '#17171f', false);
  poly(ctx, [[172, 232], [160, 214], [180, 200]], '#17171f', false);
  poly(ctx, [[228, 232], [240, 214], [220, 200]], '#17171f', false);
  poly(ctx, [[130, 234], [176, 244], [182, 270], [136, 270]], '#17171f', false);
  poly(ctx, [[270, 234], [224, 244], [218, 270], [264, 270]], '#17171f', false);
  ctx.strokeStyle = gold;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(160, 198);
  ctx.lineTo(176, 240);
  ctx.moveTo(240, 198);
  ctx.lineTo(224, 240);
  ctx.stroke();
  // emblema del toro negro
  poly(ctx, [[214, 236], [236, 236], [232, 256], [225, 262], [218, 256]], '#2a2218');
  line(ctx, 212, 234, 206, 228, 3, gold);
  line(ctx, 238, 234, 244, 228, 3, gold);
  line(ctx, 220, 244, 230, 244, 2, gold);
}

function drawHead(ctx) {
  ell(ctx, 166, 124, 6, 11, '#c48e6a');
  ell(ctx, 234, 124, 6, 11, '#c48e6a');
  poly(ctx, [[172, 84], [228, 84], [234, 128], [220, 170], [200, 180], [180, 170], [166, 128]], '#d6a07a');
  // cuello
  poly(ctx, [[188, 172], [212, 172], [214, 210], [186, 210]], '#c48e6a');
  // coleta negra
  poly(ctx, [[160, 130], [148, 150], [156, 190], [168, 160]], '#14101a');
  // cresta negra
  poly(ctx, [[186, 70], [192, 24], [204, 6], [212, 30], [214, 70]], '#14101a');
  // pelo morado
  const hair = [[168, 100], [166, 70], [176, 48], [188, 56], [196, 40], [208, 54], [220, 44], [230, 62], [234, 100], [224, 82], [200, 74], [176, 82]];
  poly(ctx, hair, '#a4a3d4');
  poly(ctx, [[172, 78], [180, 60], [190, 70]], '#bdbce6', false);
  // gafas
  poly(ctx, [[168, 112], [198, 110], [196, 128], [172, 130]], '#2e3a96');
  poly(ctx, [[204, 110], [234, 112], [228, 130], [204, 128]], '#2e3a96');
  line(ctx, 198, 114, 204, 114, 3);
  line(ctx, 172, 118, 190, 116, 2, 'rgba(255,255,255,0.55)');
  line(ctx, 208, 116, 226, 118, 2, 'rgba(255,255,255,0.55)');
  // cejas
  line(ctx, 168, 104, 196, 106, 3);
  line(ctx, 204, 106, 232, 104, 3);
  // sonrisa amplia con dientes
  ctx.beginPath();
  ctx.moveTo(176, 148);
  ctx.quadraticCurveTo(200, 172, 224, 148);
  ctx.quadraticCurveTo(200, 154, 176, 148);
  ctx.closePath();
  ctx.fillStyle = '#f6f6f6';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  for (let i = 1; i < 6; i++) line(ctx, 176 + i * 8, 151, 176 + i * 8, 159, 1.5, '#9a9aa6');
  line(ctx, 200, 130, 198, 142, 2);
}

function drawFigure(ctx) {
  drawLegs(ctx);
  drawTorso(ctx);
  drawArms(ctx);
  drawCape(ctx);
  drawHead(ctx);
}

export function drawDante(scene) {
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
    g.addColorStop(0, '#4a3a7a');
    g.addColorStop(1, '#0e0a1c');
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
