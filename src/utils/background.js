import Phaser from 'phaser';

const KEY = 'bg-night';

export function ensureBackgroundTextures(scene) {
  if (!scene.textures.exists(KEY)) {
    const W = 1280;
    const H = 720;
    const tex = scene.textures.createCanvas(KEY, W, H);
    const ctx = tex.getContext();

    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#05060f');
    sky.addColorStop(0.55, '#141a38');
    sky.addColorStop(1, '#2a1f3d');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // estrellas
    for (let i = 0; i < 90; i++) {
      const x = (i * 197) % W;
      const y = (i * 83) % 380;
      ctx.fillStyle = `rgba(255,255,255,${0.25 + ((i * 13) % 7) / 12})`;
      ctx.fillRect(x, y, i % 5 === 0 ? 2 : 1, i % 5 === 0 ? 2 : 1);
    }

    // luna con halo
    const moon = ctx.createRadialGradient(930, 150, 10, 930, 150, 190);
    moon.addColorStop(0, 'rgba(210,225,255,0.95)');
    moon.addColorStop(0.15, 'rgba(180,200,255,0.5)');
    moon.addColorStop(1, 'rgba(120,140,255,0)');
    ctx.fillStyle = moon;
    ctx.fillRect(740, 0, 400, 340);
    ctx.beginPath();
    ctx.arc(930, 150, 42, 0, Math.PI * 2);
    ctx.fillStyle = '#e6eeff';
    ctx.fill();

    // montañas lejanas y cercanas
    const ridge = (base, amp, step, color) => {
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W + step; x += step) {
        const y = base - Math.abs(Math.sin(x * 0.012 + base)) * amp - ((x * 7) % 23);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
    };
    ridge(470, 120, 40, '#171c3a');
    ridge(540, 90, 32, '#10142c');

    // suelo
    const ground = ctx.createLinearGradient(0, 600, 0, H);
    ground.addColorStop(0, '#1a1426');
    ground.addColorStop(1, '#07060c');
    ctx.fillStyle = ground;
    ctx.fillRect(0, 600, W, H - 600);
    ctx.strokeStyle = 'rgba(160,170,255,0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 601);
    ctx.lineTo(W, 601);
    ctx.stroke();

    // viñeta
    const vig = ctx.createRadialGradient(W / 2, H / 2, 260, W / 2, H / 2, 780);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.65)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);

    tex.refresh();
  }

  if (!scene.textures.exists('particle-dot')) {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0xffffff, 1);
    g.fillCircle(8, 8, 8);
    g.generateTexture('particle-dot', 16, 16);
    g.destroy();
  }
}

export function addBackground(scene) {
  ensureBackgroundTextures(scene);
  const { width, height } = scene.scale;
  const bg = scene.add.image(width / 2, height / 2, KEY);
  bg.setDepth(-10);

  const quality = scene.registry.get('particleQuality') || 'high';
  const count = quality === 'low' ? 0 : quality === 'medium' ? 14 : 28;
  if (count > 0) {
    scene.add.particles(0, 0, 'particle-dot', {
      x: { min: 0, max: width },
      y: { min: 300, max: height },
      lifespan: { min: 4000, max: 7000 },
      speedY: { min: -26, max: -8 },
      speedX: { min: -8, max: 8 },
      scale: { start: 0.35, end: 0 },
      alpha: { start: 0.7, end: 0 },
      tint: [0x9fb4ff, 0xc9a6ff, 0xffffff],
      frequency: 4000 / count,
      blendMode: 'ADD'
    }).setDepth(-5);
  }
  return bg;
  }
