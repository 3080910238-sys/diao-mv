import type { Frame } from '../engine/frame';
import { clamp, ease, lerp, rand, rgba, smoothstep, TAU, envelope } from '../engine/util';
import {
  C,
  FONT,
  font,
  fullGradient,
  linear,
  radial,
  glow,
  stars,
  dots,
  inkBlob,
  inkSplatter,
  brushStroke,
  flame,
  cloudBand,
  fillAll,
  rays,
  tracked,
  sealStamp,
  halo,
  crowd,
  bottomShade,
  sideShade,
  roof,
  verticalText,
  windLines,
  gust,
  inkMountains,
  petals,
} from '../art/common';
import { guoJing, yangKang } from '../art/figures';

function skyAndWall(ctx: CanvasRenderingContext2D, t: number): void {
  fullGradient(ctx, [
    [0, '#081624'],
    [0.3, '#15324c'],
    [0.56, '#3e607a'],
    [0.72, '#9aa5a2'],
    [0.82, '#d8c3a2'],
    [1, '#1a1a1e'],
  ]);
  glow(ctx, 1620, 610, 480, '#ffe1ad', 0.34);
  // racing clouds
  cloudBand(ctx, 100 + Math.sin(t * 0.3) * 40, 250, 720, 96, '#d4dfe6', 0.2, 4);
  cloudBand(ctx, 900, 200, 660, 90, '#d4dfe6', 0.16, 9);
  cloudBand(ctx, 1460, 340, 520, 80, '#d4dfe6', 0.14, 13);
  // far ridges
  inkMountains(ctx, {
    baseY: 792,
    layers: [
      { height: 440, color: 'rgba(29,52,73,0.62)', roughness: 0.85, peaks: 6, seed: 31 },
      { height: 280, color: 'rgba(22,40,56,0.78)', roughness: 0.72, peaks: 5, seed: 43 },
    ],
  });
  cloudBand(ctx, 60, 700, 800, 110, '#d9d5c8', 0.26, 4);
  cloudBand(ctx, 880, 716, 980, 120, '#d9d5c8', 0.22, 8);
  // distant city wall / horizon
  ctx.fillStyle = 'rgba(14,24,33,0.86)';
  ctx.fillRect(0, 796, 1920, 90);
  for (let i = 0; i < 26; i++) {
    ctx.fillStyle = 'rgba(14,24,33,0.86)';
    ctx.fillRect(i * 76 + 10, 778, 40, 24);
  }
  // battlement top where Guo Jing stands
  ctx.fillStyle = linear(ctx, 0, 880, 0, 1080, [
    [0, '#394651'],
    [0.24, '#26333d'],
    [1, '#0b1117'],
  ]);
  ctx.fillRect(0, 892, 1920, 200);
  // crenels
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = '#2d3b45';
    ctx.beginPath();
    ctx.roundRect(i * 128 - 10, 844, 74, 64, 4);
    ctx.fill();
    ctx.fillStyle = 'rgba(223,236,245,0.18)';
    ctx.fillRect(i * 128 - 10, 844, 74, 6);
  }
  // top light line
  ctx.fillStyle = 'rgba(238,215,176,0.28)';
  ctx.fillRect(0, 932, 1920, 4);
  // brick lines
  ctx.strokeStyle = 'rgba(8,12,16,0.34)';
  ctx.lineWidth = 3;
  for (let r = 0; r < 3; r++) {
    ctx.beginPath();
    ctx.moveTo(0, 966 + r * 40);
    ctx.lineTo(1920, 966 + r * 40);
    ctx.stroke();
  }
}

function tornBanner(ctx: CanvasRenderingContext2D, x: number, y: number, h: number, color: string, text: string, blow: number, t: number, idx: number): void {
  ctx.save();
  ctx.translate(x + blow * 180, y - blow * 40);
  ctx.rotate(Math.sin(t * 6 + idx) * 0.04 + blow * 0.9);
  ctx.globalAlpha *= 1 - smoothstep(0.45, 0.92, blow);
  // pole
  ctx.strokeStyle = '#1c1410';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -h);
  ctx.stroke();
  ctx.fillStyle = 'rgba(226,186,112,0.7)';
  ctx.beginPath();
  ctx.moveTo(0, -h - 16);
  ctx.lineTo(-9, -h + 4);
  ctx.lineTo(9, -h + 4);
  ctx.closePath();
  ctx.fill();
  // flag
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(4, -h + 18);
  ctx.quadraticCurveTo(66, -h + 8 + Math.sin(t * 5 + idx) * 10, 122, -h + 26);
  ctx.lineTo(116, -h + 160);
  ctx.quadraticCurveTo(62, -h + 144, 4, -h + 166);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(245,211,146,0.56)';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.font = font(46, 700, FONT.serif);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const chars = Array.from(text);
  chars.forEach((ch, i) => {
    ctx.fillStyle = '#f7e1b2';
    ctx.fillText(ch, 56, -h + 72 + i * 46);
  });
  ctx.restore();
}

function trickster(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, idx: number, t: number, blow: number): void {
  if (blow >= 0.99) return;
  const delay = idx * 0.12;
  const b = smoothstep(0, 1, clamp((blow - delay) / 0.7));
  ctx.save();
  ctx.translate(x + b * 360, y - b * 40 + Math.sin(t * 9 + idx) * 6 * b);
  ctx.rotate(b * (0.5 + idx * 0.2));
  ctx.scale(s * (1 - b * 0.2), s * (1 - b * 0.15));
  ctx.globalAlpha *= 1 - smoothstep(0.65, 1, b);
  const palettes = [
    { main: '#7c2b5d', accent: '#e56db0', trim: '#f6d08c' },
    { main: '#1e5c5e', accent: '#7de0cf', trim: '#f3d183' },
    { main: '#7a3d16', accent: '#ffb24e', trim: '#f9e0a8' },
  ];
  const pal = palettes[idx % 3];
  // acrobatic stance: flowing robe, one arm up, one out
  const lean = Math.sin(t * 3.3 + idx * 1.8) * 0.06;
  ctx.rotate(lean);
  const g = ctx.createLinearGradient(-70, -260, 70, 20);
  g.addColorStop(0, pal.accent);
  g.addColorStop(0.35, pal.main);
  g.addColorStop(1, '#130b12');
  // flaring robe
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-52, -184);
  ctx.bezierCurveTo(-94, -118, -112, -44, -124 + Math.sin(t * 4 + idx) * 12, 2);
  ctx.quadraticCurveTo(-56, 18, -14, -6);
  ctx.quadraticCurveTo(26, 18, 76, -2);
  ctx.bezierCurveTo(66, -64, 52, -126, 42, -184);
  ctx.closePath();
  ctx.fill();
  // shoulders
  ctx.beginPath();
  ctx.moveTo(-48, -244);
  ctx.quadraticCurveTo(0, -264, 46, -242);
  ctx.quadraticCurveTo(50, -208, 40, -178);
  ctx.lineTo(-44, -178);
  ctx.quadraticCurveTo(-56, -210, -48, -244);
  ctx.closePath();
  ctx.fill();
  // wide sleeves / arms
  ctx.strokeStyle = pal.main;
  ctx.lineWidth = 34;
  ctx.lineCap = 'round';
  const wave = Math.sin(t * 4.2 + idx * 1.3);
  ctx.beginPath();
  ctx.moveTo(-36, -230);
  ctx.quadraticCurveTo(-86, -216, -100, -262 - wave * 24);
  ctx.moveTo(36, -230);
  ctx.quadraticCurveTo(82, -190, 108 + wave * 16, -216 - wave * 18);
  ctx.stroke();
  // hands
  ctx.fillStyle = '#d4a67d';
  ctx.beginPath();
  ctx.ellipse(-102, -266 - wave * 24, 13, 12, 0, 0, TAU);
  ctx.ellipse(110 + wave * 16, -220 - wave * 18, 13, 12, 0, 0, TAU);
  ctx.fill();
  // head, theatrical hat with horns
  ctx.fillStyle = '#b78b67';
  ctx.beginPath();
  ctx.ellipse(0, -280, 29, 33, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#141018';
  ctx.beginPath();
  ctx.ellipse(0, -294, 31, 22, 0, Math.PI, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-22, -306);
  ctx.quadraticCurveTo(-54, -352, -82, -332);
  ctx.quadraticCurveTo(-48, -324, -32, -292);
  ctx.moveTo(22, -306);
  ctx.quadraticCurveTo(54, -352, 82, -332);
  ctx.quadraticCurveTo(48, -324, 32, -292);
  ctx.fill();
  // mask-like white face paint / grin
  ctx.fillStyle = 'rgba(247,238,223,0.84)';
  ctx.beginPath();
  ctx.ellipse(0, -272, 16, 20, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#a42c29';
  ctx.beginPath();
  ctx.arc(-7, -278, 4.2, 0, TAU);
  ctx.arc(7, -278, 4.2, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#7f2a26';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -266, 8, 0.2, Math.PI - 0.2);
  ctx.stroke();
  // trim
  ctx.strokeStyle = rgba(pal.trim, 0.72);
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-48, -244);
  ctx.quadraticCurveTo(0, -264, 46, -242);
  ctx.moveTo(-12, -180);
  ctx.quadraticCurveTo(-26, -92, -48 - b * 40, -18);
  ctx.stroke();

  // --- spinning tricks (props) ---
  const spinA = t * 2.6 + idx;
  if (idx === 0) {
    // juggling fire torches
    for (let k = 0; k < 3; k++) {
      const ang = spinA + (k / 3) * TAU;
      const px = 8 + Math.cos(ang) * 96;
      const py = -356 + Math.sin(ang) * 66;
      glow(ctx, px, py, 74, '#ffb454', 0.46 * (1 - b));
      ctx.fillStyle = '#5b3a22';
      ctx.fillRect(px - 3, py + 12, 6, 36);
      flame(ctx, px, py + 12, 19, t * 1.6 + k * 1.1, 4 + k, ['#ffe5a8', '#ff8e3a'], 1 - b * 0.4);
    }
  } else if (idx === 1) {
    // floating paper talismans orbiting
    for (let k = 0; k < 7; k++) {
      const ang = spinA * 0.7 + (k / 7) * TAU;
      const rad = 150 + (k % 3) * 32;
      const px = Math.cos(ang) * rad * 1.15;
      const py = -220 + Math.sin(ang) * rad * 0.62;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(ang * 1.3);
      ctx.globalAlpha *= 0.92 * (1 - b * 0.7);
      ctx.fillStyle = '#f5dd8f';
      ctx.fillRect(-12, -34, 24, 68);
      ctx.strokeStyle = '#a52d27';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-6, -24);
      ctx.lineTo(6, -12);
      ctx.lineTo(-5, 0);
      ctx.lineTo(6, 12);
      ctx.lineTo(-4, 24);
      ctx.stroke();
      ctx.restore();
    }
  } else {
    // spinning ribbons / plates
    for (let k = 0; k < 3; k++) {
      const ang = spinA * 1.2 + k * 2.1;
      ctx.strokeStyle = rgba(k % 2 ? '#ff9bd0' : '#ffe3a0', 0.74 * (1 - b));
      ctx.lineWidth = 16 - k * 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.ellipse(0, -300, 130 + k * 42, 46 + k * 20, ang, 0, Math.PI * 1.35);
      ctx.stroke();
    }
    // ribbons trailing from sleeve
    for (let k = 0; k < 2; k++) {
      ctx.strokeStyle = rgba(k ? '#f16da8' : '#7fe3d4', 0.78 * (1 - b));
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      const rw = Math.sin(t * 5 + k * 2 + idx) * 26;
      ctx.beginPath();
      ctx.moveTo(104, -212);
      ctx.bezierCurveTo(170, -240 + rw, 154, -154 - rw, 224, -188 + rw);
      ctx.stroke();
    }
  }

  // wind beginning to peel them: dark ink being torn from their edges
  if (b > 0.05) {
    ctx.fillStyle = `rgba(10,13,17,${0.5 * b})`;
    for (let k = 0; k < 5; k++) {
      const px = -80 + k * 38 + b * 90;
      const py = -180 + Math.sin(k * 2.3 + idx) * 90 + b * 120;
      ctx.beginPath();
      ctx.ellipse(px, py, 22 + k * 5, 9, 0.5, 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();
}

function hourglass(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, t: number, drain: number, alpha = 1): void {
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.rotate(Math.sin(t * 1.1) * 0.025);
  ctx.globalAlpha *= alpha;
  glow(ctx, 0, 0, 260, '#ffd689', 0.28);
  // frame top/bottom
  ctx.fillStyle = '#7b4f22';
  ctx.beginPath();
  ctx.roundRect(-134, -220, 268, 34, 12);
  ctx.roundRect(-134, 186, 268, 34, 12);
  ctx.fill();
  ctx.fillStyle = '#e1b463';
  ctx.beginPath();
  ctx.roundRect(-140, -220, 280, 11, 6);
  ctx.roundRect(-140, 186, 280, 11, 6);
  ctx.fill();
  // pillars
  for (const px of [-116, 116]) {
    ctx.fillStyle = '#9a6b2f';
    ctx.fillRect(px - 8, -196, 16, 386);
    ctx.fillStyle = 'rgba(255,227,160,0.5)';
    ctx.fillRect(px - 8, -196, 5, 386);
  }
  // glass bulbs
  ctx.fillStyle = 'rgba(188,220,232,0.12)';
  ctx.strokeStyle = 'rgba(213,235,244,0.62)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-86, -184);
  ctx.quadraticCurveTo(-86, -66, -16, -6);
  ctx.quadraticCurveTo(-86, 56, -86, 168);
  ctx.lineTo(86, 168);
  ctx.quadraticCurveTo(86, 56, 16, -6);
  ctx.quadraticCurveTo(86, -66, 86, -184);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // sand top: drains from -170 to -20
  const topLevel = lerp(-164, -22, clamp(drain));
  const topW = lerp(66, 4, clamp(drain));
  ctx.fillStyle = '#f0c162';
  ctx.beginPath();
  ctx.moveTo(-topW, topLevel);
  ctx.quadraticCurveTo(0, topLevel + 9, topW, topLevel);
  ctx.lineTo(12, -22);
  ctx.lineTo(-12, -22);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,239,190,0.52)';
  ctx.beginPath();
  ctx.ellipse(0, topLevel + 2, Math.max(2, topW * 0.7), 5, 0, 0, TAU);
  ctx.fill();
  // falling stream
  if (drain > 0.03 && drain < 0.995) {
    ctx.strokeStyle = 'rgba(247,208,128,0.9)';
    ctx.lineWidth = 4;
    ctx.setLineDash([8, 8]);
    ctx.lineDashOffset = -t * 80;
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(0, 158);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // sand bottom pile
  const bottomH = lerp(4, 124, ease.inOutCubic(clamp(drain)));
  ctx.fillStyle = '#dfa94e';
  ctx.beginPath();
  ctx.moveTo(-76, 168);
  ctx.quadraticCurveTo(-34, 168 - bottomH * 0.3, -20, 168 - bottomH * 0.62);
  ctx.quadraticCurveTo(0, 168 - bottomH * 1.02, 20, 168 - bottomH * 0.62);
  ctx.quadraticCurveTo(34, 168 - bottomH * 0.3, 76, 168);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,234,178,0.45)';
  ctx.beginPath();
  ctx.ellipse(-22, 168 - bottomH * 0.48, 18, 6, -0.4, 0, TAU);
  ctx.fill();
  // tiny label
  ctx.fillStyle = 'rgba(244,214,156,0.5)';
  ctx.font = font(22, 600, FONT.serif);
  ctx.textAlign = 'center';
  ctx.fillText('幾分鐘', 0, -236);
  ctx.restore();
}

export function drawWind(f: Frame, t: number): void {
  const ctx = f.ctx;
  fillAll(ctx, '#08131e');
  skyAndWall(ctx, t);

  // wind intensity ramps up through the scene
  const wind = smoothstep(154.8, 158.0, t) * 0.6 + smoothstep(158.4, 160.8, t) * 0.6;
  // big background gusts
  for (let i = 0; i < 7; i++) {
    const ph = (t * (0.34 + rand(3, i) * 0.26) + rand(4, i)) % 1;
    const y = 200 + rand(5, i) * 620;
    const x = -500 + ph * 2600;
    gust(ctx, x, y, 360 + rand(6, i) * 360, 10 + rand(7, i) * 12, '#e6eff5', 0.14 + wind * 0.14, 10 + i);
  }

  // Guo Jing stands rooted on the wall, left, facing right; cloak streaming back-left
  const gx = 560;
  const gy = 952;
  ctx.save();
  glow(ctx, gx, gy - 220, 310, '#ffe0a8', 0.16);
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.beginPath();
  ctx.ellipse(gx + 14, gy - 2, 152, 24, 0, 0, TAU);
  ctx.fill();
  guoJing(ctx, gx, gy, 1.56, {
    color: '#2e4257',
    color2: '#0d1620',
    rim: '#ffe1ab',
    rimAlpha: 0.82,
    cloak: true,
    flip: true,
    t,
    phase: 0.4,
  });
  // wind-buffeted dust around his feet
  for (let i = 0; i < 7; i++) {
    const ph = (t * (0.5 + rand(21, i) * 0.3) + rand(22, i)) % 1;
    glow(ctx, gx + 40 + ph * 260, gy - 10 - ph * 32, 44, '#d8d2c2', (1 - ph) * 0.2);
  }
  ctx.restore();

  // ---------------- Part A: 旁门左道 / 奇淫巧技 (154.788 → 158.625) ----------------
  const outA = 1 - smoothstep(158.28, 158.68, t);
  if (outA > 0.001) {
    ctx.save();
    ctx.globalAlpha = outA;
    // ornate sideshow title plaque? no extra text, keep imagery
    // trickster trio
    const blowA = smoothstep(156.15, 158.0, t);
    trickster(ctx, 1010, 910, 1.16, 0, t, clamp(blowA * 1.05));
    trickster(ctx, 1228, 930, 1.24, 1, t, clamp(blowA * 1.05 - 0.04));
    trickster(ctx, 1442, 916, 1.12, 2, t, clamp(blowA * 1.05 - 0.08));
    // hourglass — time burns away
    const drain = clamp((t - 155.05) / 2.7);
    const hgA = smoothstep(154.8, 155.15, t) * (1 - smoothstep(158.1, 158.65, t));
    hourglass(ctx, 1712, 396, 0.94, t, drain, hgA);
    // blown-off cards, charms, sparks and ribbons
    for (let i = 0; i < 30; i++) {
      const ph = (t * (0.4 + rand(31, i) * 0.3) + rand(32, i)) % 1;
      const px = 900 + ph * 1200 + rand(33, i) * 180;
      const py = 420 + rand(34, i) * 420 - ph * 120 + Math.sin(t * 4 + i) * 40;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(t * 4 + i);
      ctx.globalAlpha = (1 - ph) * 0.72 * (0.4 + wind * 0.6);
      ctx.fillStyle = i % 4 === 0 ? '#f2d88e' : i % 4 === 1 ? '#e66ea4' : i % 4 === 2 ? '#7de0cf' : '#ffb459';
      ctx.fillRect(-11, -5, 22, 10);
      ctx.restore();
    }
    // dust and small fire embers fading
    dots(ctx, t, 51, 30, { x0: 900, x1: 1800, y0: 360, y1: 880, color: '#ffda96', alpha: 0.3, minR: 0.8, maxR: 2.6, driftX: 160, driftY: -20, twinkle: 0.7 });
    ctx.restore();
  }

  // ---------------- Part B: 名门世子 / 宗派后人 (158.625 → 161.962) ----------------
  const inB = smoothstep(158.3, 158.72, t);
  if (inB > 0.001) {
    ctx.save();
    ctx.globalAlpha = inB;
    // a haughty row of gilded scions, each blown away one after another
    const scions: Array<{ x: number; s: number; color: string; color2: string; banner: string; flag: string; flip: boolean; ph: number }> = [
      { x: 1004, s: 1.08, color: '#d9a23f', color2: '#764315', banner: '名門', flag: '#8e211b', flip: false, ph: 0 },
      { x: 1182, s: 1.14, color: '#c96a3a', color2: '#5e2414', banner: '世子', flag: '#2f5566', flip: false, ph: 1 },
      { x: 1362, s: 1.1, color: '#b7a46a', color2: '#5c4a2a', banner: '宗派', flag: '#4e3c6e', flip: false, ph: 2 },
      { x: 1542, s: 1.02, color: '#d0b16a', color2: '#65441c', banner: '後人', flag: '#1f5c4c', flip: false, ph: 3 },
    ];
    scions.forEach((sc, i) => {
      const b = smoothstep(159.28 + i * 0.19, 160.62 + i * 0.15, t);
      tornBanner(ctx, sc.x - 72, 930, 330, sc.flag, sc.banner, b, t, i);
      if (b < 0.995) {
        ctx.save();
        ctx.translate(sc.x + b * 420, 940 - b * 56 + Math.sin(t * 10 + i) * 8 * b);
        ctx.rotate(b * (0.35 + i * 0.1));
        ctx.globalAlpha *= inB * (1 - smoothstep(0.62, 0.98, b));
        // haughty aura before the gust
        glow(ctx, 0, -190, 200, sc.color, 0.2 * (1 - b));
        yangKang(ctx, 0, 0, sc.s, {
          color: sc.color,
          color2: sc.color2,
          rim: '#fff2cf',
          rimAlpha: 0.82,
          fan: i % 2 === 0,
          crown: true,
          t,
          phase: sc.ph,
          flip: false,
        });
        ctx.restore();
      }
      // wind peels golden flakes off each figure and carries them off
      for (let k = 0; k < 14; k++) {
        const ph = (t * (0.55 + rand(61 + i, k) * 0.4) + rand(62 + i, k)) % 1;
        const px = sc.x + 120 + ph * 720 + Math.sin(t * 5 + k) * 40;
        const py = 440 + rand(63 + i, k) * 380 - ph * 160 + Math.cos(t * 3 + k) * 36;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(t * 5 + k);
        ctx.globalAlpha = (1 - ph) * 0.8 * b;
        ctx.fillStyle = k % 2 ? '#f4cc7c' : sc.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, 15, 6, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
    });
    // ripped cloth / gold dust sweeping across
    for (let i = 0; i < 26; i++) {
      const ph = (t * (0.34 + rand(71, i) * 0.3) + rand(72, i)) % 1;
      const px = 760 + ph * 1300;
      const py = 250 + rand(73, i) * 620 + Math.sin(t * 5 + i) * 30;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(t * 3 + i);
      ctx.globalAlpha = (1 - ph) * 0.6 * inB;
      ctx.fillStyle = i % 3 === 0 ? '#e6c37a' : i % 3 === 1 ? '#9e2a20' : '#d6d0bf';
      ctx.fillRect(-14, -5, 28, 10);
      ctx.restore();
    }
    ctx.restore();
  }

  // heavy wind lines flying across everything
  windLines(ctx, t, 91, 16 + Math.round(wind * 14), { color: '#eff5f8', alpha: 0.2 + wind * 0.2, speed: 820 + wind * 620, width: 2.4 + wind * 1.8, y0: 140, y1: 980, dir: 1 });
  // flying petals / debris
  for (let i = 0; i < 34; i++) {
    const ph = (t * (0.34 + rand(81, i) * 0.3) + rand(82, i)) % 1;
    const px = -160 + ph * 2280;
    const py = 100 + rand(83, i) * 860 + Math.sin(t * 2.6 + i) * 46;
    const size = 7 + rand(84, i) * 12;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(t * 3.2 + i);
    ctx.scale(1, 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i)));
    ctx.globalAlpha = 0.52 + rand(85, i) * 0.34;
    ctx.fillStyle = i % 4 === 0 ? '#f2cc7e' : i % 4 === 1 ? '#d5d0c2' : i % 4 === 2 ? '#e3a15e' : '#b9c5cf';
    ctx.beginPath();
    ctx.ellipse(0, 0, size * 1.3, size * 0.55, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  // strong pale gust approaching the cut into Hook 2
  const white = smoothstep(160.85, 161.96, t);
  if (white > 0.001) {
    ctx.fillStyle = `rgba(244,238,222,${white * 0.6})`;
    ctx.fillRect(0, 0, 1920, 1080);
  }
  // vignette
  ctx.fillStyle = radial(ctx, 960, 530, 400, 960, 530, 1300, [
    [0, 'rgba(0,0,0,0)'],
    [0.72, 'rgba(4,8,12,0.16)'],
    [1, 'rgba(4,8,12,0.74)'],
  ]);
  ctx.fillRect(0, 0, 1920, 1080);
}
