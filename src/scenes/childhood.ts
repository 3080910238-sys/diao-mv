import type { Frame } from '../engine/frame';
import { clamp, ease, lerp, rand, rgba, smoothstep, TAU, envelope, prog } from '../engine/util';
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
  dunes,
  eagle,
  inkBlob,
  inkSplatter,
  brushStroke,
  flame,
  ripples,
  cloudBand,
  fillAll,
  feather,
  rays,
  inkMountains,
  windLines,
  tracked,
} from '../art/common';
import { guoJing, motherAndChild, horseAndRider, farBirds } from '../art/figures';

// ---------------------------------------------------------------------------
// P1: daylight desert, child on the dune
// ---------------------------------------------------------------------------
function desertDay(ctx: CanvasRenderingContext2D, t: number, alpha: number): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  fullGradient(ctx, [
    [0, '#173f68'],
    [0.3, '#3f7ca7'],
    [0.55, '#9bc1d2'],
    [0.7, '#f1cf9e'],
    [0.76, '#d9aa70'],
    [1, '#9b6e43'],
  ]);
  // sun
  const sunX = 520;
  const sunY = 330;
  glow(ctx, sunX, sunY, 420, '#ffe2a6', 0.55);
  ctx.fillStyle = 'rgba(255,244,214,0.94)';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 72, 0, TAU);
  ctx.fill();
  // halo rings (旷野之晕)
  const haloP = smoothstep(26.0, 27.0, t) * (1 - smoothstep(28.0, 28.3, t));
  if (haloP > 0.01) {
    ctx.save();
    ctx.globalAlpha *= haloP;
    for (let k = 0; k < 4; k++) {
      const rr = 140 + k * 72 + Math.sin(t * 1.1 + k) * 10;
      ctx.strokeStyle = rgba('#fff1ce', 0.32 - k * 0.065);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(sunX, sunY, rr * 1.26, rr, -0.18, 0, TAU);
      ctx.stroke();
    }
    ctx.restore();
  }
  // high clouds
  cloudBand(ctx, 780, 250, 620, 100, '#f4ead6', 0.24, 3);
  cloudBand(ctx, 1280, 370, 520, 86, '#f4ead6', 0.18, 9);
  cloudBand(ctx, 130, 480, 410, 72, '#f4ead6', 0.16, 13);
  // far mountains
  inkMountains(ctx, {
    baseY: 660,
    x0: -40,
    x1: 1960,
    layers: [
      { height: 190, color: 'rgba(104,125,134,0.52)', roughness: 0.8, peaks: 5, seed: 31 },
      { height: 105, color: 'rgba(131,114,92,0.5)', roughness: 0.7, peaks: 4, seed: 43 },
    ],
  });
  // far birds
  farBirds(ctx, t, 1380, 330, 1.1, 5, 'rgba(40,60,78,0.42)');
  // dunes
  dunes(ctx, [
    {
      y: 706,
      amp: 36,
      freq: 0.0023,
      phase: 0.8,
      color: linear(ctx, 0, 640, 0, 860, [
        [0, '#e2bc83'],
        [1, '#c4935d'],
      ]),
    },
    {
      y: 768,
      amp: 46,
      freq: 0.0029,
      phase: 2.3,
      color: linear(ctx, 0, 700, 0, 940, [
        [0, '#d1a26a'],
        [1, '#af7d4c'],
      ]),
    },
    {
      y: 856,
      amp: 58,
      freq: 0.002,
      phase: 0.2,
      color: linear(ctx, 0, 800, 0, 1080, [
        [0, '#b78453'],
        [0.5, '#8f623e'],
        [1, '#553922'],
      ]),
    },
    {
      y: 976,
      amp: 50,
      freq: 0.0026,
      phase: 1.5,
      color: linear(ctx, 0, 930, 0, 1080, [
        [0, '#765033'],
        [1, '#332217'],
      ]),
    },
  ]);
  // sunlit sand highlights
  ctx.save();
  ctx.strokeStyle = 'rgba(255,224,176,0.3)';
  ctx.lineWidth = 2.4;
  ctx.globalAlpha *= smoothstep(25.0, 26.0, t);
  for (let k = 0; k < 3; k++) {
    ctx.beginPath();
    for (let x = 0; x <= 1920; x += 26) {
      const y = 856 + Math.sin(x * 0.002 + 0.2) * 58 + Math.sin(x * 0.0054 + 0.36) * 16 + Math.sin(x * 0.0009 + 0.12) * 29 - 52 - k * 9;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();

  // wind-blown sand
  ctx.save();
  for (let i = 0; i < 16; i++) {
    const y = 780 + rand(3, i) * 250;
    const len = 120 + rand(4, i) * 280;
    const x = ((t * (120 + rand(5, i) * 190) + rand(6, i) * 2000) % 2300) - 250;
    ctx.strokeStyle = rgba('#ffe6bd', 0.12 + rand(7, i) * 0.16);
    ctx.lineWidth = 1.6 + rand(8, i) * 1.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + len * 0.5, y - 14, x + len, y - 4);
    ctx.stroke();
  }
  ctx.restore();

  // child silhouette on the dune, looking toward the horizon
  const zoom = lerp(1.07, 1.0, smoothstep(24.6, 28.2, t));
  ctx.save();
  ctx.translate(1108, 822);
  ctx.scale(zoom, zoom);
  ctx.translate(-1108, -822);
  // long shadow
  ctx.fillStyle = 'rgba(38,24,14,0.34)';
  ctx.beginPath();
  ctx.moveTo(1060, 828);
  ctx.lineTo(1180, 838);
  ctx.lineTo(900, 972);
  ctx.lineTo(790, 968);
  ctx.closePath();
  ctx.fill();
  guoJing(ctx, 1118, 842, 0.82, {
    color: '#4a3b31',
    color2: '#1c1512',
    rim: '#ffe2aa',
    rimAlpha: 0.8,
    cloak: false,
    t,
    phase: 1.3,
  });
  // small wooden staff planted in sand
  ctx.strokeStyle = '#3a2717';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(1236, 846);
  ctx.lineTo(1224, 694);
  ctx.stroke();
  ctx.restore();

  // soft warm grade
  ctx.fillStyle = radial(ctx, sunX, sunY, 60, sunX, sunY, 1300, [
    [0, 'rgba(255,226,168,0.26)'],
    [0.45, 'rgba(255,214,150,0.06)'],
    [1, 'rgba(0,0,0,0)'],
  ]);
  ctx.fillRect(0, 0, 1920, 1080);
  ctx.restore();
}

// ---------------------------------------------------------------------------
// P2: feast and blades — childhood impressions of the adult world
// ---------------------------------------------------------------------------
function campFeastHalf(ctx: CanvasRenderingContext2D, t: number, alpha: number): void {
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, 980, 1080);
  ctx.clip();
  ctx.globalAlpha = alpha;
  fullGradient(ctx, [
    [0, '#1c0c08'],
    [0.4, '#482012'],
    [0.72, '#8a441f'],
    [1, '#36170d'],
  ]);
  // warm haze
  glow(ctx, 690, 650, 600, '#ffb055', 0.44);
  // yurt
  ctx.save();
  ctx.translate(380, 760);
  ctx.fillStyle = '#1d100c';
  ctx.beginPath();
  ctx.moveTo(-260, 0);
  ctx.quadraticCurveTo(-262, -250, -40, -300);
  ctx.quadraticCurveTo(30, -318, 120, -290);
  ctx.quadraticCurveTo(252, -226, 264, 0);
  ctx.closePath();
  ctx.fill();
  // glowing door
  const door = ctx.createLinearGradient(0, -210, 0, 0);
  door.addColorStop(0, '#ffd485');
  door.addColorStop(0.45, '#e58b38');
  door.addColorStop(1, '#7d3415');
  ctx.fillStyle = door;
  ctx.beginPath();
  ctx.moveTo(-46, 0);
  ctx.lineTo(-34, -188);
  ctx.quadraticCurveTo(12, -222, 58, -184);
  ctx.lineTo(70, 0);
  ctx.closePath();
  ctx.fill();
  // lattice lines
  ctx.strokeStyle = 'rgba(20,10,6,0.7)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(6, -204);
  ctx.lineTo(2, -8);
  ctx.moveTo(-32, -112);
  ctx.lineTo(64, -108);
  ctx.stroke();
  // roof rim
  ctx.strokeStyle = 'rgba(244,194,110,0.34)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-238, -34);
  ctx.quadraticCurveTo(-224, -254, -22, -298);
  ctx.quadraticCurveTo(140, -300, 242, -44);
  ctx.stroke();
  // ribs
  ctx.strokeStyle = 'rgba(12,6,4,0.34)';
  ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(8 + i * 20, -300);
    ctx.quadraticCurveTo(i * 96, -170, i * 128, 0);
    ctx.stroke();
  }
  ctx.restore();

  // hanging lanterns
  for (let i = 0; i < 4; i++) {
    const lx = 110 + i * 230;
    const ly = 160 + (i % 2) * 46 + Math.sin(t * 1.4 + i) * 5;
    ctx.strokeStyle = '#1a0c07';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(lx, -10);
    ctx.lineTo(lx, ly - 24);
    ctx.stroke();
    glow(ctx, lx, ly, 110, '#ffae54', 0.4);
    ctx.fillStyle = '#f0a54d';
    ctx.beginPath();
    ctx.ellipse(lx, ly, 23, 32, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,239,194,0.72)';
    ctx.beginPath();
    ctx.ellipse(lx - 4, ly - 3, 9, 17, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#7d2f1d';
    ctx.fillRect(lx - 13, ly - 34, 26, 6);
    ctx.fillRect(lx - 13, ly + 28, 26, 6);
  }

  // low table with bowls and cups
  ctx.fillStyle = '#2a120a';
  ctx.beginPath();
  ctx.roundRect(388, 760, 540, 36, 12);
  ctx.fill();
  ctx.fillStyle = '#5e2a14';
  ctx.fillRect(430, 796, 22, 84);
  ctx.fillRect(850, 796, 22, 84);
  for (let i = 0; i < 5; i++) {
    const px = 448 + i * 98;
    const py = 756;
    glow(ctx, px, py, 52, '#ffbf6e', 0.2);
    ctx.fillStyle = i % 2 ? '#e7c58e' : '#b64c2f';
    ctx.beginPath();
    ctx.ellipse(px, py, 34, 13, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#f5e3c0';
    ctx.beginPath();
    ctx.ellipse(px, py - 4, 26, 7, 0, 0, TAU);
    ctx.fill();
  }
  // steam
  ctx.strokeStyle = 'rgba(255,229,194,0.18)';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const sx = 520 + i * 130;
    ctx.beginPath();
    ctx.moveTo(sx, 742);
    ctx.bezierCurveTo(sx - 30, 690 + Math.sin(t * 1.5 + i) * 14, sx + 34, 650, sx + Math.sin(t + i) * 12, 600);
    ctx.stroke();
  }

  // feasters as silhouettes (seated, legs folded)
  const feasters: Array<[number, number, number, number]> = [
    [150, 860, 1.18, 0],
    [330, 886, 1.08, 1],
    [590, 908, 1.0, 2],
    [780, 902, 1.1, 3],
    [918, 878, 1.0, 4],
  ];
  feasters.forEach(([fx, fy, fs, idx], k) => {
    ctx.save();
    ctx.translate(fx, fy);
    ctx.scale(fs, fs);
    // robe mound
    ctx.fillStyle = '#160b08';
    ctx.beginPath();
    ctx.moveTo(-108, 0);
    ctx.bezierCurveTo(-102, -70, -62, -142, -22, -154);
    ctx.bezierCurveTo(14, -164, 48, -136, 64, -90);
    ctx.bezierCurveTo(84, -48, 112, -20, 118, 0);
    ctx.closePath();
    ctx.fill();
    // head with fur hat
    ctx.beginPath();
    ctx.ellipse(0, -176, 34, 38, 0.02, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, -200, 38, 18, 0, 0, TAU);
    ctx.fill();
    // raised arm with cup (alternating, clinking rhythm)
    const raise = 0.5 + 0.5 * Math.sin(t * 4.2 + idx * 1.7);
    const dir = k % 2 === 0 ? 1 : -1;
    const shoulderX = dir * 46;
    const shoulderY = -112;
    const handX = shoulderX + dir * (78 + raise * 24);
    const handY = -156 - raise * 62;
    ctx.strokeStyle = '#160b08';
    ctx.lineWidth = 28;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(shoulderX, shoulderY);
    ctx.quadraticCurveTo(shoulderX + dir * 72, shoulderY - 6, handX, handY);
    ctx.stroke();
    // cup
    glow(ctx, handX, handY - 14, 46, '#ffd07f', 0.4);
    ctx.fillStyle = '#e2b26e';
    ctx.beginPath();
    ctx.moveTo(handX - 17, handY - 34);
    ctx.lineTo(handX + 17, handY - 34);
    ctx.lineTo(handX + 10, handY);
    ctx.lineTo(handX - 10, handY);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,240,200,0.65)';
    ctx.fillRect(handX - 17, handY - 34, 34, 5);
    // rim light
    ctx.strokeStyle = 'rgba(255,176,92,0.55)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, -176, 35, -2.6, -0.5);
    ctx.stroke();
    ctx.restore();
  });

  // campfire sparks
  for (let i = 0; i < 30; i++) {
    const ph = (t * (0.25 + rand(21, i) * 0.3) + rand(22, i)) % 1;
    const px = 700 + Math.sin(i * 3.1 + t) * 70 * ph + (rand(23, i) - 0.5) * 150 * ph;
    const py = 760 - ph * 360;
    ctx.fillStyle = rgba(i % 3 ? '#ffc05e' : '#ff7b3a', (1 - ph) * 0.7);
    ctx.beginPath();
    ctx.arc(px, py, 2 + rand(24, i) * 3.4, 0, TAU);
    ctx.fill();
  }

  // warm vignette within half
  ctx.fillStyle = linear(ctx, 900, 0, 1000, 0, [
    [0, 'rgba(10,5,3,0)'],
    [1, 'rgba(10,5,3,0.55)'],
  ]);
  ctx.fillRect(880, 0, 100, 1080);
  ctx.restore();
}

function bladeNightHalf(ctx: CanvasRenderingContext2D, t: number, alpha: number): void {
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(950, 0, 970, 1080);
  ctx.clip();
  ctx.globalAlpha = alpha;
  fullGradient(ctx, [
    [0, '#040914'],
    [0.45, '#0c2037'],
    [0.78, '#25415a'],
    [1, '#0a121c'],
  ]);
  // moon
  glow(ctx, 1600, 210, 280, '#bcd9ef', 0.35);
  ctx.fillStyle = 'rgba(229,239,247,0.86)';
  ctx.beginPath();
  ctx.arc(1600, 210, 44, 0, TAU);
  ctx.fill();
  cloudBand(ctx, 1220, 250, 420, 72, '#8eafca', 0.16, 5);
  // far mountains / watchtower
  inkMountains(ctx, {
    baseY: 720,
    x0: 940,
    x1: 1960,
    layers: [
      { height: 270, color: '#0c1b2c', alpha: 0.8, roughness: 0.75, peaks: 4, seed: 51 },
      { height: 165, color: '#102538', roughness: 0.65, peaks: 3, seed: 67 },
    ],
  });
  // ground
  ctx.fillStyle = linear(ctx, 0, 760, 0, 1080, [
    [0, '#162938'],
    [0.5, '#0b1724'],
    [1, '#05090f'],
  ]);
  ctx.beginPath();
  ctx.moveTo(940, 790);
  ctx.quadraticCurveTo(1260, 742, 1540, 792);
  ctx.quadraticCurveTo(1750, 760, 1940, 800);
  ctx.lineTo(1940, 1080);
  ctx.lineTo(940, 1080);
  ctx.closePath();
  ctx.fill();
  // riders in silhouette, galloping
  ctx.save();
  ctx.globalAlpha *= 0.92;
  horseAndRider(ctx, 1360, 880, 1.06, t + 0.4, {
    color: '#0d1d2e',
    rim: '#bfe4ff',
    bundle: false,
    phase: 0.6,
  });
  ctx.globalAlpha = alpha * 0.7;
  horseAndRider(ctx, 1740, 812, 0.66, t + 1.3, {
    color: '#102337',
    rim: '#c6e7ff',
    bundle: false,
    phase: 2.2,
    flip: true,
  });
  ctx.restore();
  // dust kicked up
  for (let i = 0; i < 12; i++) {
    const px = 1210 + rand(31, i) * 620 - ((t * 40 + rand(32, i) * 100) % 100) * 0.8;
    const py = 900 + rand(33, i) * 70;
    glow(ctx, px, py, 80, '#a9c1d4', 0.09);
  }

  // flying blade slashes
  const slashTimes = [28.15, 28.62, 29.12, 29.48, 29.86];
  slashTimes.forEach((st, k) => {
    const age = t - st;
    if (age < 0 || age > 0.72) return;
    const p = ease.outCubic(clamp(age / 0.42));
    const fade = 1 - smoothstep(0.42, 0.72, age);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = fade;
    const sx = 1420 + (k % 2 ? 200 : -40);
    const sy = 410 + (k % 3) * 68;
    const ex = sx + (k % 2 ? -260 : 330) + k * 40;
    const ey = sy + 280 - (k % 2) * 90;
    const cx = sx + (ex - sx) * p;
    const cy = sy + (ey - sy) * p;
    // glow
    const g = ctx.createLinearGradient(sx, sy, ex, ey);
    g.addColorStop(0, 'rgba(214,240,255,0)');
    g.addColorStop(0.4, 'rgba(226,245,255,0.9)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.strokeStyle = g;
    ctx.lineCap = 'round';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(lerp(sx, cx, 0.45), lerp(sy, cy, 0.45));
    ctx.quadraticCurveTo(cx + 60, cy - 50, cx, cy);
    ctx.stroke();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
    ctx.restore();
  });
  // cold rim vignette on seam
  ctx.fillStyle = linear(ctx, 960, 0, 1080, 0, [
    [0, 'rgba(3,6,12,0.65)'],
    [1, 'rgba(3,6,12,0)'],
  ]);
  ctx.fillRect(950, 0, 140, 1080);
  ctx.restore();
}

function feastAndBlades(ctx: CanvasRenderingContext2D, t: number, alpha: number): void {
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  fillAll(ctx, '#08090d');
  campFeastHalf(ctx, t, 1);
  bladeNightHalf(ctx, t, 1);
  // calligraphic seam between the two worlds
  const seam = 955;
  brushStroke(ctx, seam, -20, seam + 8, 1100, 30, '#07090d', 0.92, 11, 12);
  // thin warm/cold edge lights
  const gl = ctx.createLinearGradient(seam - 28, 0, seam + 8, 0);
  gl.addColorStop(0, 'rgba(255,170,80,0)');
  gl.addColorStop(1, 'rgba(255,196,110,0.5)');
  ctx.fillStyle = gl;
  ctx.fillRect(seam - 28, 0, 36, 1080);
  const gr = ctx.createLinearGradient(seam + 8, 0, seam + 42, 0);
  gr.addColorStop(0, 'rgba(170,215,255,0.45)');
  gr.addColorStop(1, 'rgba(170,215,255,0)');
  ctx.fillStyle = gr;
  ctx.fillRect(seam + 8, 0, 34, 1080);
  // drifting sparks across the seam
  dots(ctx, t, 71, 36, { x0: 650, x1: 1300, y0: 360, y1: 900, color: '#f0c17a', alpha: 0.4, minR: 0.8, maxR: 3, driftX: 14, driftY: -18, twinkle: 0.8 });
  ctx.restore();
}

// ---------------------------------------------------------------------------
// P3: pool of reflections
// ---------------------------------------------------------------------------
function ripplePool(ctx: CanvasRenderingContext2D, t: number, alpha: number): void {
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  fullGradient(ctx, [
    [0, '#7d532f'],
    [0.36, '#b68552'],
    [0.7, '#cfa06a'],
    [1, '#6a472b'],
  ]);
  // warm low sky glow behind
  glow(ctx, 1220, 300, 560, '#ffd296', 0.42);
  // rock / sand bank shapes
  ctx.fillStyle = '#52351f';
  ctx.beginPath();
  ctx.ellipse(360, 810, 390, 96, -0.14, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#6d4a2d';
  ctx.beginPath();
  ctx.ellipse(1590, 820, 390, 100, 0.1, 0, TAU);
  ctx.fill();

  // pool body
  const cx = 960;
  const cy = 675;
  const rx = 520;
  const ry = 168;
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, -0.03, 0, TAU);
  ctx.closePath();
  ctx.clip();
  // sky reflection
  ctx.fillStyle = linear(ctx, 0, cy - ry, 0, cy + ry, [
    [0, '#0a2c58'],
    [0.42, '#1d5e94'],
    [0.72, '#6ca4c8'],
    [1, '#e1b47b'],
  ]);
  ctx.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
  // reflected clouds / sun glints
  glow(ctx, cx + 180, cy - 28, 240, '#ffe4ae', 0.5);
  ctx.fillStyle = 'rgba(255,233,190,0.32)';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.ellipse(cx - 240 + i * 190 + Math.sin(t * 0.8 + i) * 22, cy - 70 + i * 24, 132, 22, -0.06, 0, TAU);
    ctx.fill();
  }
  // reflected eagle (tiny white bird silhouette)
  ctx.save();
  ctx.translate(cx + 72, cy - 32 + Math.sin(t * 1.2) * 5);
  ctx.scale(1, 0.55);
  ctx.globalAlpha *= 0.72;
  eagle(ctx, 0, 0, 150, { flap: t * 2.2, rot: -0.04, glowAlpha: 0.45 });
  ctx.restore();
  // ripples
  ripples(ctx, cx + 26, cy + 20, rx * 0.86, t, '#e7f0f4', 0.55, 6, 0.34, 0.26);
  ripples(ctx, cx - 190, cy + 50, rx * 0.36, t + 1.4, '#dfe9ee', 0.4, 4, 0.5, 0.24);
  // dark edge inside pool
  ctx.strokeStyle = 'rgba(12,16,24,0.55)';
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx - 6, ry - 4, -0.03, 0, TAU);
  ctx.stroke();
  ctx.restore();
  // pool rim
  ctx.strokeStyle = 'rgba(245,214,162,0.38)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(cx, cy - 2, rx + 8, ry + 7, -0.03, 0, Math.PI * 2);
  ctx.stroke();

  // child crouching at the pool edge, left
  guoJing(ctx, 548, 808, 0.6, {
    color: '#403127',
    color2: '#1a130f',
    rim: '#ffd79b',
    rimAlpha: 0.6,
    cloak: false,
    t,
    phase: 0.5,
    pose: 'kneel',
  });
  // a dropped pebble ripple source at centre
  const hit = 30.05;
  if (t > hit - 0.2) {
    const dropP = clamp((t - (hit - 0.2)) / 0.2);
    if (t < hit) {
      // falling droplet
      const dy = lerp(cy - 260, cy, dropP);
      ctx.fillStyle = '#d9eef8';
      ctx.beginPath();
      ctx.ellipse(cx - 10, dy, 5, 9, 0, 0, TAU);
      ctx.fill();
    }
  }
  // sand foreground ripples
  ctx.strokeStyle = 'rgba(255,224,176,0.16)';
  ctx.lineWidth = 2;
  for (let k = 0; k < 5; k++) {
    ctx.beginPath();
    ctx.ellipse(960, 880 + k * 28, 700 - k * 80, 26, 0, 0.08 * Math.PI, 0.92 * Math.PI);
    ctx.stroke();
  }
  // vignette
  ctx.fillStyle = radial(ctx, 960, 650, 240, 960, 600, 1200, [
    [0, 'rgba(0,0,0,0)'],
    [0.7, 'rgba(20,10,5,0.18)'],
    [1, 'rgba(8,5,3,0.7)'],
  ]);
  ctx.fillRect(0, 0, 1920, 1080);
  ctx.restore();
}

// ---------------------------------------------------------------------------
// P4: mother's embrace, night camp
// ---------------------------------------------------------------------------
function motherNight(ctx: CanvasRenderingContext2D, t: number, alpha: number): void {
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  fullGradient(ctx, [
    [0, '#020711'],
    [0.34, '#071a32'],
    [0.64, '#12283c'],
    [0.82, '#38281d'],
    [1, '#140c08'],
  ]);
  stars(ctx, t, 17, 150, 480, 0.8);
  // crescent moon
  glow(ctx, 1620, 175, 200, '#bcd8f0', 0.26);
  ctx.fillStyle = 'rgba(235,241,240,0.86)';
  ctx.beginPath();
  ctx.arc(1620, 175, 36, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(6,18,36,0.92)';
  ctx.beginPath();
  ctx.arc(1636, 164, 33, 0, TAU);
  ctx.fill();
  // distant yurts
  const yurts: Array<[number, number, number]> = [
    [1500, 750, 0.62],
    [1760, 720, 0.46],
  ];
  for (const [yx, yy, ys] of yurts) {
    ctx.save();
    ctx.translate(yx, yy);
    ctx.scale(ys, ys);
    ctx.fillStyle = '#091420';
    ctx.beginPath();
    ctx.moveTo(-230, 0);
    ctx.quadraticCurveTo(-220, -180, 0, -236);
    ctx.quadraticCurveTo(220, -180, 230, 0);
    ctx.closePath();
    ctx.fill();
    glow(ctx, 0, -20, 150, '#ffb359', 0.3);
    ctx.fillStyle = 'rgba(240,168,84,0.85)';
    ctx.beginPath();
    ctx.moveTo(-32, 0);
    ctx.lineTo(-22, -110);
    ctx.quadraticCurveTo(0, -128, 24, -108);
    ctx.lineTo(34, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // dunes
  dunes(ctx, [
    { y: 808, amp: 28, freq: 0.0021, phase: 0.3, color: '#151a20' },
    { y: 894, amp: 44, freq: 0.0026, phase: 1.4, color: '#0d1014' },
  ]);
  // campfire (left)
  const fireX = 372;
  const fireY = 858;
  glow(ctx, fireX, fireY - 40, 660, '#ff9e42', 0.42);
  glow(ctx, fireX, fireY - 20, 300, '#ffd17d', 0.5);
  // fire logs
  ctx.strokeStyle = '#170d08';
  ctx.lineWidth = 16;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(fireX - 70, fireY + 16);
  ctx.lineTo(fireX + 62, fireY - 6);
  ctx.moveTo(fireX - 52, fireY - 10);
  ctx.lineTo(fireX + 64, fireY + 16);
  ctx.stroke();
  flame(ctx, fireX, fireY - 4, 58, t, 3, ['#ffe4a8', '#ff8c3a']);
  flame(ctx, fireX - 34, fireY - 2, 32, t + 1.1, 5, ['#ffe4a8', '#ff7a2d']);
  flame(ctx, fireX + 34, fireY - 1, 38, t + 2.2, 8, ['#ffe4a8', '#ff8a36']);

  // sparks
  for (let i = 0; i < 26; i++) {
    const ph = (t * (0.16 + rand(41, i) * 0.22) + rand(42, i)) % 1;
    const px = fireX + Math.sin(i * 4.2 + t * 0.8) * 90 * ph + (rand(43, i) - 0.5) * 180 * ph;
    const py = fireY - 40 - ph * 420;
    ctx.fillStyle = rgba(i % 3 ? '#ffc263' : '#ff7c35', (1 - ph) * 0.8);
    ctx.beginPath();
    ctx.arc(px, py, 1.6 + rand(44, i) * 2.6, 0, TAU);
    ctx.fill();
  }

  // mother and child, large
  const hug = lerp(0.26, 1.0, smoothstep(33.75, 34.95, t));
  const zoom = 1 + 0.055 * smoothstep(31.8, 35.7, t);
  ctx.save();
  ctx.translate(1010, 690);
  ctx.scale(zoom, zoom);
  ctx.translate(-1010, -690);
  // warm edge from fire
  motherAndChild(ctx, 1040, 934, 2.24, {
    hug,
    color: '#4b3528',
    color2: '#140d0b',
    rim: '#ffd08a',
    rimAlpha: 0.86,
    t,
  });
  ctx.restore();

  // sigh: a pale breath curling away from the mother
  const sighA = smoothstep(32.0, 32.7, t) * (1 - smoothstep(34.0, 34.6, t));
  if (sighA > 0.01) {
    const p = clamp((t - 31.95) / 2.5);
    ctx.save();
    ctx.globalAlpha = sighA * 0.8;
    ctx.strokeStyle = 'rgba(232,214,184,0.4)';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    for (let k = 0; k < 3; k++) {
      const x0 = 938 - p * (170 + k * 28);
      const y0 = 438 - p * (130 + k * 24) - k * 20;
      ctx.beginPath();
      ctx.moveTo(1000, 466 + k * 8);
      ctx.bezierCurveTo(944, 446 - k * 10, x0 + 70, y0 + 20, x0, y0 + Math.sin(t * 2.2 + k) * 16);
      ctx.stroke();
      ctx.lineWidth *= 0.68;
    }
    ctx.restore();
  }
  // warm dust motes
  dots(ctx, t, 54, 34, { x0: 250, x1: 1250, y0: 300, y1: 860, color: '#ffd28c', alpha: 0.4, minR: 0.8, maxR: 2.8, driftX: 8, driftY: -12, twinkle: 0.8 });
  // vignette
  ctx.fillStyle = radial(ctx, 1020, 620, 300, 1020, 600, 1250, [
    [0, 'rgba(0,0,0,0)'],
    [0.7, 'rgba(2,4,8,0.3)'],
    [1, 'rgba(2,4,8,0.78)'],
  ]);
  ctx.fillRect(0, 0, 1920, 1080);
  ctx.restore();
}

// ---------------------------------------------------------------------------
// P5: looking up — deep blue sky, white eagle
// ---------------------------------------------------------------------------
function skyAndEagle(ctx: CanvasRenderingContext2D, t: number, alpha: number): void {
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  fullGradient(ctx, [
    [0, '#020c20'],
    [0.24, '#06234c'],
    [0.5, '#0c3d76'],
    [0.72, '#1d5e9a'],
    [0.88, '#6aa1c8'],
    [1, '#a9c5d2'],
  ]);
  // gentle bright aura — the sky feels huge
  glow(ctx, 1020, 420, 700, '#8fc4ee', 0.26);
  glow(ctx, 420, 220, 420, '#3f7cc0', 0.3);
  stars(ctx, t, 23, 110, 520, 0.6);
  // clouds sweeping slowly
  cloudBand(ctx, 260, 560, 660, 90, '#b9d9ee', 0.1, 4);
  cloudBand(ctx, 1100, 690, 720, 104, '#b9d9ee', 0.12, 8);
  cloudBand(ctx, 680, 250, 520, 70, '#b9d9ee', 0.06, 12);

  // eagle path: glides in from the right, arrives at center as the line is sung
  const ep = ease.inOutSine(clamp((t - 35.6) / 4.0));
  const ex = lerp(1580, 1010, ep) + Math.sin(t * 0.55) * 18;
  const ey = lerp(430, 338, ep) + Math.sin(t * 0.9 + 0.7) * 16;
  const rot = lerp(0.14, -0.05, ep) + Math.sin(t * 0.7) * 0.02;
  const span = lerp(250, 325, ep);

  // feather trail behind the eagle
  const trailA = smoothstep(36.1, 37.2, t);
  if (trailA > 0.01) {
    ctx.save();
    ctx.globalAlpha *= trailA * 0.55;
    for (let i = 0; i < 8; i++) {
      const p = i / 7;
      const fx = ex + 90 + p * 380 + Math.sin(t * 0.8 + i) * 18;
      const fy = ey + 46 + p * 96 + Math.sin(t * 1.1 + i * 1.5) * 24;
      feather(ctx, fx, fy, 24 + (i % 3) * 8, 0.5 + p * 0.7 + Math.sin(t + i) * 0.2, '#f8f2e6', 0.7 * (1 - p * 0.75));
    }
    ctx.restore();
  }
  // soft halo behind eagle
  glow(ctx, ex + 24, ey + 8, 300, '#f3e7ca', 0.22);
  eagle(ctx, ex, ey, span, {
    flap: t * 1.9,
    rot,
    color: '#fbf7ee',
    glow: '#e8f4ff',
    glowAlpha: 0.55,
    alpha: clamp((t - 35.55) / 0.7, 0, 1) * lerp(0.86, 1, ep),
  });
  // sparkle feathers near the wing tip
  for (let i = 0; i < 6; i++) {
    const ph = (t * 0.32 + i * 0.17) % 1;
    const px = ex - 90 - ph * 190 + Math.sin(i * 3 + t) * 22;
    const py = ey + 44 + ph * 150 + Math.cos(i * 2 + t) * 18;
    ctx.fillStyle = rgba('#fff6e4', (1 - ph) * 0.7);
    ctx.beginPath();
    ctx.arc(px, py, 1.6 + (i % 3), 0, TAU);
    ctx.fill();
  }

  // small pair of far birds
  farBirds(ctx, t, 360, 430, 0.8, 4, 'rgba(230,241,250,0.5)');

  // dune horizon + mother and child looking up (small)
  ctx.fillStyle = '#071019';
  ctx.beginPath();
  ctx.moveTo(0, 1016);
  for (let x = 0; x <= 1920; x += 24) {
    ctx.lineTo(x, 1016 - 34 * Math.sin(x * 0.0018 + 0.7) - 12 * Math.sin(x * 0.005 + 2));
  }
  ctx.lineTo(1920, 1080);
  ctx.lineTo(0, 1080);
  ctx.closePath();
  ctx.fill();
  motherAndChild(ctx, 386, 1002, 0.78, {
    hug: 1,
    color: '#0a1119',
    color2: '#05080d',
    rim: '#a7c8e4',
    rimAlpha: 0.5,
    t,
  });
  // rim of horizon light
  ctx.strokeStyle = 'rgba(208,228,244,0.2)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let x = 0; x <= 1920; x += 24) {
    const y = 1016 - 34 * Math.sin(x * 0.0018 + 0.7) - 12 * Math.sin(x * 0.005 + 2);
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // deep blue vignette
  ctx.fillStyle = radial(ctx, 980, 520, 320, 980, 520, 1250, [
    [0, 'rgba(0,0,0,0)'],
    [0.72, 'rgba(1,6,16,0.22)'],
    [1, 'rgba(1,4,10,0.7)'],
  ]);
  ctx.fillRect(0, 0, 1920, 1080);
  ctx.restore();
}

export function drawChildhood(f: Frame, t: number): void {
  const ctx = f.ctx;
  fillAll(ctx, '#04070d');

  // Crossfade windows
  const p1 = 1 - smoothstep(27.78, 28.16, t);
  const p2 = smoothstep(27.78, 28.16, t) * (1 - smoothstep(29.84, 30.18, t));
  const p3 = smoothstep(29.84, 30.18, t) * (1 - smoothstep(31.64, 32.0, t));
  const p4 = smoothstep(31.64, 32.0, t) * (1 - smoothstep(35.64, 36.02, t));
  const p5 = smoothstep(35.64, 36.02, t);

  if (p1 > 0.001) {
    ctx.save();
    ctx.globalAlpha = p1;
    // camera push during first phrase
    const z = lerp(1.0, 1.035, smoothstep(24.7, 27.9, t));
    ctx.translate(960, 520);
    ctx.scale(z, z);
    ctx.translate(-960, -520);
    desertDay(ctx, t, 1);
    ctx.restore();
  }
  if (p2 > 0.001) feastAndBlades(ctx, t, p2);
  if (p3 > 0.001) ripplePool(ctx, t, p3);
  if (p4 > 0.001) motherNight(ctx, t, p4);
  if (p5 > 0.001) skyAndEagle(ctx, t, p5);
}
