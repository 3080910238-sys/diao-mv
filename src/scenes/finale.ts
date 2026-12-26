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
  cloudBand,
  fillAll,
  rays,
  tracked,
  sealStamp,
  halo,
  crowd,
  sideShade,
  bottomShade,
  topShade,
  dunes,
  snow,
  petals,
  windLines,
  eagle,
  feather,
  ripples,
  inkMountains,
  roof,
  flame,
} from '../art/common';
import { guoJing, huangRong, farBirds } from '../art/figures';
import { peachTree } from './cityGate';
import { dawnBattlefield, wallWalk, enemyHost } from './battleShared';

// ===========================================================================
// 1. Arrow flight (193.894 → ~200.1)
// ===========================================================================
function drawArrowUp(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, rot: number, alpha: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(s, s);
  ctx.globalAlpha *= alpha;
  // shaft
  ctx.strokeStyle = '#fff8e8';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 80);
  ctx.lineTo(0, -100);
  ctx.stroke();
  // arrowhead
  ctx.fillStyle = '#fffdf4';
  ctx.beginPath();
  ctx.moveTo(0, -138);
  ctx.lineTo(-13, -96);
  ctx.lineTo(0, -103);
  ctx.lineTo(13, -96);
  ctx.closePath();
  ctx.fill();
  // fletching (red + white)
  ctx.strokeStyle = '#d64535';
  ctx.lineWidth = 5;
  for (let i = 0; i < 3; i++) {
    const fy = 54 - i * 15;
    ctx.beginPath();
    ctx.moveTo(0, fy);
    ctx.lineTo(-18, fy - 12);
    ctx.moveTo(0, fy);
    ctx.lineTo(18, fy - 12);
    ctx.stroke();
  }
  ctx.restore();
}

function arrowFlight(ctx: CanvasRenderingContext2D, t: number): void {
  const a = t - 193.894;
  fullGradient(ctx, [
    [0, '#031029'],
    [0.28, '#082955'],
    [0.56, '#104a82'],
    [0.78, '#2e74a8'],
    [0.92, '#7da9c5'],
    [1, '#c1ced0'],
  ]);
  // opening flash and growing light at the apex of the sky
  const openA = 1 - smoothstep(193.894, 194.6, t);
  if (openA > 0.001) {
    ctx.fillStyle = `rgba(255,244,214,${openA * 0.9})`;
    ctx.fillRect(0, 0, 1920, 1080);
  }
  const ascend = smoothstep(193.894, 197.0, t);
  glow(ctx, 960, lerp(620, 250, ascend), 700, '#bfe0fb', 0.26);
  glow(ctx, 960, 260, 420, '#ffe5b0', 0.22 + 0.2 * smoothstep(195.0, 196.8, t));
  rays(ctx, 960, 250, 1100, 20, '#cfe6ff', 0.12, t * 0.05, 0.06, 7, 0.36);
  stars(ctx, t, 11, 130, 600, 0.5);

  // clouds sliding downward to suggest the upward flight
  const scroll = a * 70;
  cloudBand(ctx, 80, ((360 + scroll) % 1100) - 120, 760, 100, '#c2dcef', 0.2, 4);
  cloudBand(ctx, 980, ((640 + scroll * 0.7) % 1100) - 120, 760, 110, '#c2dcef', 0.2, 9);
  cloudBand(ctx, 360, ((880 + scroll * 1.15) % 1100) - 120, 620, 90, '#c2dcef', 0.16, 13);
  cloudBand(ctx, 1400, ((220 + scroll * 0.5) % 1100) - 120, 480, 80, '#c2dcef', 0.14, 17);

  // far sea of clouds at bottom
  for (let i = 0; i < 4; i++) {
    cloudBand(ctx, -100 + i * 520, 950 + (i % 2) * 30 - ascend * 60, 700, 120, '#d9e6ef', 0.24, 21 + i);
  }

  // golden fragments of the shattered glyph carried up and away
  for (let i = 0; i < 36; i++) {
    const ph = (a * (0.16 + rand(21, i) * 0.22) + rand(22, i)) % 1;
    const px = lerp(1100, 1700, rand(23, i)) + Math.sin(t * 1.2 + i) * 32 - ph * 80;
    const py = 900 - ph * 860 + rand(24, i) * 200;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(t * 1.8 + i);
    ctx.globalAlpha = (1 - ph) * 0.74;
    ctx.fillStyle = i % 3 === 0 ? '#ffe7ad' : i % 3 === 1 ? '#d8a348' : '#fff3cd';
    ctx.fillRect(-14 - (i % 3) * 4, -5, 28 + (i % 4) * 6, 9 + (i % 2) * 3);
    ctx.restore();
  }

  // arrow trajectory: from the wall up toward the apex of heaven
  const u = clamp(a / 2.85);
  const ue = ease.outCubic(u);
  const ax = 905 + Math.sin(u * Math.PI * 0.95) * 120;
  const ay = lerp(920, 238, ue);
  const arrowFade = 1 - smoothstep(2.55, 2.95, a);
  if (arrowFade > 0.001) {
    // tapered light trail
    const tailLen = 330 + 180 * (1 - u);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let k = 0; k < 4; k++) {
      const w = 26 - k * 5;
      ctx.strokeStyle = `rgba(255,245,220,${(0.34 - k * 0.06) * arrowFade})`;
      ctx.lineWidth = w;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ax - 80 * (1 - u), ay + tailLen);
      ctx.quadraticCurveTo(ax + 22, ay + tailLen * 0.5, ax, ay + 50);
      ctx.stroke();
    }
    ctx.strokeStyle = `rgba(255,253,242,${0.9 * arrowFade})`;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(ax - 4, ay + tailLen * 0.72);
    ctx.quadraticCurveTo(ax + 6, ay + tailLen * 0.35, ax, ay + 40);
    ctx.stroke();
    ctx.restore();
    // arrow itself
    glow(ctx, ax, ay, 150, '#ffe9bd', 0.34 * arrowFade);
    drawArrowUp(ctx, ax, ay, 1.25 - ascend * 0.22, -0.05 + Math.sin(u * Math.PI) * 0.16, arrowFade);
    // speed sparks
    for (let i = 0; i < 12; i++) {
      const ph = (a * 0.7 + i * 0.1) % 1;
      const px = ax + (rand(31, i) - 0.5) * 70;
      const py = ay + 100 + ph * 320;
      ctx.fillStyle = rgba('#fff0cf', (1 - ph) * 0.55 * arrowFade);
      ctx.beginPath();
      ctx.arc(px, py, 1.6 + rand(32, i) * 2.8, 0, TAU);
      ctx.fill();
    }
  }
  // burst where the arrow disappears into light
  const burst = clamp((a - 2.55) / 1.1);
  if (burst > 0 && burst < 1) {
    const bx = ax + 0;
    const by = 238;
    glow(ctx, bx, by, 120 + burst * 420, '#ffe9b8', (1 - burst) * 0.66);
    for (let i = 0; i < 24; i++) {
      const ang = (i / 24) * TAU + rand(41, i);
      const dist = 60 + ease.outCubic(burst) * (220 + rand(42, i) * 190);
      ctx.fillStyle = rgba(i % 2 ? '#fff3d4' : '#ffd689', (1 - burst) * 0.76);
      ctx.beginPath();
      ctx.arc(bx + Math.cos(ang) * dist, by + Math.sin(ang) * dist, 2.4 + rand(43, i) * 3.4, 0, TAU);
      ctx.fill();
    }
  }

  // white eagle enters from the upper right and flies alongside the light
  const ep = ease.inOutSine(clamp((a - 1.05) / 3.4));
  const ex = lerp(1560, 1010, ep) + Math.sin(t * 0.55) * 20;
  const ey = lerp(340, 312, ep) + Math.sin(t * 0.9) * 14;
  const eagleA = smoothstep(1.05, 1.7, a);
  glow(ctx, ex + 20, ey + 8, 300, '#fff0d4', 0.26 * eagleA);
  eagle(ctx, ex, ey, lerp(250, 300, ep), {
    flap: t * 1.7,
    rot: lerp(0.2, -0.06, ep),
    color: '#fffdf6',
    glow: '#edf6ff',
    glowAlpha: 0.5,
    alpha: eagleA,
  });
  // feather trail from the eagle
  for (let i = 0; i < 8; i++) {
    const p = i / 8;
    const fx = ex + 120 + p * 300 + Math.sin(t * 0.8 + i) * 22;
    const fy = ey + 52 + p * 90 + Math.sin(t * 1.1 + i * 1.4) * 22;
    feather(ctx, fx, fy, 24 + (i % 3) * 8, 0.6 + p * 0.4 + Math.sin(t + i) * 0.16, '#fbf7ee', 0.5 * eagleA * (1 - p * 0.8));
  }
  // tiny far birds
  farBirds(ctx, t, 440, 430, 0.8, 4, 'rgba(224,239,250,0.42)');
  // floating specks
  dots(ctx, t, 53, 46, { x0: 80, x1: 1860, y0: 80, y1: 920, color: '#eaf4ff', alpha: 0.36, minR: 0.7, maxR: 2.6, driftX: -10, driftY: -16, twinkle: 0.8 });
  // vignette
  ctx.fillStyle = radial(ctx, 960, 520, 420, 960, 520, 1320, [
    [0, 'rgba(0,0,0,0)'],
    [0.75, 'rgba(2,8,18,0.14)'],
    [1, 'rgba(2,8,18,0.76)'],
  ]);
  ctx.fillRect(0, 0, 1920, 1080);
}

// ===========================================================================
// 2. Peach Blossom Island — Huang Rong catches the feather
// ===========================================================================
function islandAfter(ctx: CanvasRenderingContext2D, t: number): void {
  fullGradient(ctx, [
    [0, '#15313e'],
    [0.26, '#2c5962'],
    [0.52, '#7da6a2'],
    [0.72, '#d9ccb5'],
    [0.83, '#ecc8ac'],
    [1, '#142b31'],
  ]);
  const zoom = 1 + 0.05 * smoothstep(199.0, 205.2, t);
  ctx.save();
  ctx.translate(960, 560);
  ctx.scale(zoom, zoom);
  ctx.translate(-960, -560);

  glow(ctx, 500, 380, 680, '#ffe1b5', 0.44);
  rays(ctx, 500, 380, 1000, 15, '#ffead0', 0.11, t * 0.035, 0.05, 3, 0.3);
  ctx.fillStyle = 'rgba(253,237,212,0.9)';
  ctx.beginPath();
  ctx.arc(500, 380, 68, 0, TAU);
  ctx.fill();
  cloudBand(ctx, 80, 270, 640, 88, '#f3e3d1', 0.24, 4);
  cloudBand(ctx, 900, 310, 720, 94, '#f3e3d1', 0.18, 9);
  inkMountains(ctx, {
    baseY: 760,
    x0: -40,
    x1: 1960,
    layers: [
      { height: 400, color: 'rgba(52,94,100,0.38)', roughness: 0.7, peaks: 6, seed: 61 },
      { height: 250, color: 'rgba(39,78,86,0.5)', roughness: 0.62, peaks: 5, seed: 73 },
    ],
  });
  cloudBand(ctx, -40, 650, 900, 110, '#e9e7d8', 0.36, 4);
  cloudBand(ctx, 900, 690, 1040, 120, '#e9e7d8', 0.32, 8);
  // water
  ctx.fillStyle = linear(ctx, 0, 752, 0, 1080, [
    [0, '#93b7b2'],
    [0.3, '#5a8a8d'],
    [0.68, '#2b505a'],
    [1, '#0e232c'],
  ]);
  ctx.fillRect(0, 752, 1920, 340);
  for (let i = 0; i < 10; i++) {
    const yy = 782 + i * 28;
    const ww = Math.max(18, 92 - i * 7);
    ctx.fillStyle = `rgba(255,228,188,${0.34 - i * 0.028})`;
    ctx.beginPath();
    ctx.ellipse(500 + Math.sin(t * 1.1 + i * 1.5) * 12, yy, ww, 7, 0, 0, TAU);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(244,236,214,0.24)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 20; i++) {
    const wy = 786 + (i % 9) * 30;
    const wx = ((i * 127 + Math.sin(t * 0.5 + i) * 36) % 1920 + 1920) % 1920;
    const len = 64 + (i % 4) * 36;
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.quadraticCurveTo(wx + len * 0.5, wy - 4, wx + len, wy);
    ctx.stroke();
  }
  // island shore
  ctx.fillStyle = linear(ctx, 0, 856, 0, 1080, [
    [0, '#314a43'],
    [0.3, '#253a36'],
    [1, '#0b1517'],
  ]);
  ctx.beginPath();
  ctx.moveTo(620, 1032);
  ctx.quadraticCurveTo(900, 902, 1200, 912);
  ctx.quadraticCurveTo(1560, 920, 1920, 858);
  ctx.lineTo(1920, 1080);
  ctx.lineTo(500, 1080);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(201,206,156,0.4)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(620, 1032);
  ctx.quadraticCurveTo(900, 902, 1200, 912);
  ctx.stroke();

  // peach trees
  peachTree(ctx, 1550, 936, 1.36, t, 21, 1);
  peachTree(ctx, 1900, 920, 1.06, t, 37, 0.9, true);
  // a branch entering from the left top for framing
  peachTree(ctx, 80, 620, 0.8, t + 2, 47, 0.72);

  // Huang Rong under the blossoms
  const hx = 1218;
  const hy = 928;
  const hs = 1.46;
  glow(ctx, hx - 10, hy - 260, 280, '#fff0d4', 0.14);
  huangRong(ctx, hx, hy, hs, {
    t,
    phase: 0.4,
    color: '#d3e5db',
    color2: '#7ea89f',
    rim: '#fff0cf',
    rimAlpha: 0.92,
    branch: false,
    hairFlow: 1.15,
  });

  // white eagle glides away above the trees after dropping a feather
  const ep = ease.inOutSine(clamp((t - 199.2) / 4.2));
  const ex = lerp(640, 930, ep) + Math.sin(t * 0.6) * 18;
  const ey = lerp(250, 250, ep) + Math.sin(t * 0.95) * 12;
  glow(ctx, ex + 20, ey + 8, 280, '#fff1d7', 0.26);
  eagle(ctx, ex, ey, 212, {
    flap: t * 1.6,
    rot: -0.05,
    color: '#fffdf6',
    glow: '#fff2d6',
    glowAlpha: 0.5,
    alpha: 1 - smoothstep(203.4, 204.8, t) * 0.3,
  });

  // feather drifting down into her hand
  const start = 200.15;
  const land = 202.35;
  const fp = clamp((t - start) / (land - start));
  const handX = hx - 63 * hs;
  const handY = hy - 154 * hs;
  const fx = lerp(ex + 20, handX, ease.inOutSine(fp)) + Math.sin(fp * Math.PI * 2.4 + t * 1.3) * 70 * (1 - fp);
  const fy = lerp(300, handY, ease.inOutCubic(fp)) + Math.sin(fp * Math.PI) * 24;
  const fA = smoothstep(199.9, 200.4, t);
  if (fA > 0.001) {
    if (fp < 1) {
      glow(ctx, fx, fy, 86, '#fff2d6', 0.46);
      feather(ctx, fx, fy, 56, 0.65 + Math.sin(t * 2.2) * 0.34, '#fffcf4', 0.98 * fA);
    } else {
      // resting in her palm: a bright white feather against the celadon sleeve
      glow(ctx, handX, handY - 6, 110, '#ffe3ab', 0.44 + 0.08 * Math.sin(t * 2.2));
      glow(ctx, handX, handY - 6, 48, '#fff3d2', 0.6);
      // palm highlight
      ctx.fillStyle = '#f0d2b5';
      ctx.beginPath();
      ctx.ellipse(handX - 2, handY + 6, 23, 16, -0.2, 0, TAU);
      ctx.fill();
      feather(ctx, handX - 4, handY - 14, 66, 0.42 + Math.sin(t * 1.6) * 0.035, '#fffdf7', 1);
      // tiny sparkles rising
      for (let i = 0; i < 12; i++) {
        const ph = (t * 0.36 + i * 0.1) % 1;
        const px = handX + Math.sin(i * 2.6 + t) * (18 + ph * 66);
        const py = handY - 24 - ph * 170;
        ctx.fillStyle = rgba('#ffe5b2', (1 - ph) * 0.66);
        ctx.beginPath();
        ctx.arc(px, py, 1.6 + (i % 3) * 1.3, 0, TAU);
        ctx.fill();
      }
    }
  }
  // petals
  petals(ctx, t, 31, 74, { x0: -80, x1: 2000, y0: -80, y1: 1080, color: '#fce3dc', color2: '#f2aaa5', alpha: 0.86, fall: 46, wind: 42, size: 12 });
  petals(ctx, t, 47, 22, { x0: 920, x1: 1920, y0: 240, y1: 900, color: '#f9d2cb', color2: '#ee9f9f', alpha: 0.9, fall: 34, wind: -26, size: 10 });
  farBirds(ctx, t, 700, 310, 0.8, 5, 'rgba(43,79,86,0.4)');
  dots(ctx, t, 53, 40, { x0: 60, x1: 1860, y0: 180, y1: 940, color: '#ffe9cf', alpha: 0.32, minR: 0.8, maxR: 2.4, driftX: 8, driftY: -8, twinkle: 0.8 });
  ctx.restore();

  const mist = ctx.createLinearGradient(0, 600, 0, 1080);
  mist.addColorStop(0, 'rgba(20,46,48,0)');
  mist.addColorStop(0.55, 'rgba(20,46,48,0.18)');
  mist.addColorStop(1, 'rgba(10,24,27,0.74)');
  ctx.fillStyle = mist;
  ctx.fillRect(0, 560, 1920, 520);
  ctx.fillStyle = radial(ctx, 1040, 540, 420, 1040, 540, 1300, [
    [0, 'rgba(0,0,0,0)'],
    [0.72, 'rgba(10,24,28,0.08)'],
    [1, 'rgba(8,20,24,0.58)'],
  ]);
  ctx.fillRect(0, 0, 1920, 1080);
}

// ===========================================================================
// 3. Back on the wall — bow lowered, the war is not over, he is still there
// ===========================================================================
function wallAfter(ctx: CanvasRenderingContext2D, t: number): void {
  dawnBattlefield(ctx, t, {
    warm: 0.96,
    crimson: 0,
    hostAlpha: 0.42,
    eagleAlpha: 0.9,
    eagleX: lerp(1320, 1090, smoothstep(204.4, 209.2, t)),
    eagleY: 220 + Math.sin(t * 0.6) * 12,
    eagleS: 206,
  });
  // morning haze over the distant army
  cloudBand(ctx, 60, 742, 900, 86, '#f3ddc2', 0.4, 4);
  cloudBand(ctx, 1000, 750, 900, 90, '#f3ddc2', 0.34, 9);
  wallWalk(ctx, t, { warm: 1 });

  // crowd, quiet now, watching the sky
  crowd(ctx, { x0: -20, x1: 800, yBase: 1096, count: 14, seed: 251, color: '#0c131c', alpha: 0.86, minH: 186, maxH: 248, t, bob: 2, arms: 0.16, hats: 0.28, rim: '#ffe2ad', rimAlpha: 0.3 });
  crowd(ctx, { x0: 1540, x1: 1940, yBase: 1096, count: 7, seed: 257, color: '#0c131c', alpha: 0.82, minH: 180, maxH: 240, t, bob: 2, arms: 0.14, hats: 0.26, rim: '#ffe2ad', rimAlpha: 0.28 });

  // Guo Jing: bow lowered at his side, calm eyes on the dawn
  const gx = 1120;
  const gy = 986;
  ctx.save();
  glow(ctx, gx, gy - 260, 380, '#ffe3ad', 0.22);
  // warm sunrise rim
  const g = ctx.createLinearGradient(gx - 360, 0, gx + 120, 0);
  g.addColorStop(0, 'rgba(255,217,154,0)');
  g.addColorStop(0.7, 'rgba(255,217,154,0.16)');
  g.addColorStop(1, 'rgba(255,217,154,0)');
  ctx.fillStyle = g;
  ctx.fillRect(gx - 380, 300, 520, 700);
  guoJing(ctx, gx, gy, 1.62, {
    color: '#2e4157',
    color2: '#0d1722',
    rim: '#ffe7b7',
    rimAlpha: 0.9,
    cloak: true,
    bow: true,
    t,
    phase: 0.7,
  });
  // small warm heart light, steady
  glow(ctx, gx - 16 * 1.62, gy - 150 * 1.62, 64, '#ffb85a', 0.46);
  glow(ctx, gx - 16 * 1.62, gy - 150 * 1.62, 24, '#ffefc2', 0.86);
  ctx.restore();

  // petals carried on the morning wind, snow giving way to spring
  petals(ctx, t, 67, 30, { x0: 700, x1: 2000, y0: -40, y1: 1000, color: '#fbe1d9', color2: '#f2aaa4', alpha: 0.7, fall: 36, wind: 78, size: 11 });
  snow(ctx, t, 69, 26, { alpha: 0.35, speed: 40, wind: 42, size: 1.8 });
  // golden motes rising from the wall
  for (let i = 0; i < 26; i++) {
    const ph = (t * (0.16 + rand(71, i) * 0.14) + rand(72, i)) % 1;
    const px = 60 + rand(73, i) * 1800 + Math.sin(t + i) * 24;
    const py = 920 - ph * 540;
    ctx.fillStyle = rgba('#ffe6b0', (1 - ph) * 0.48);
    ctx.beginPath();
    ctx.arc(px, py, 1.6 + rand(74, i) * 2.8, 0, TAU);
    ctx.fill();
  }
  // airy light
  rays(ctx, 620, 800, 1400, 16, '#ffe4b2', 0.1, t * 0.04, 0.05, 9, 0.32);
  ctx.fillStyle = radial(ctx, 980, 530, 440, 980, 530, 1320, [
    [0, 'rgba(0,0,0,0)'],
    [0.75, 'rgba(8,12,20,0.08)'],
    [1, 'rgba(8,12,20,0.66)'],
  ]);
  ctx.fillRect(0, 0, 1920, 1080);
}

// ===========================================================================
// 4. Title — the deep blue sky and 雕
// ===========================================================================
function skyTitle(ctx: CanvasRenderingContext2D, t: number): void {
  fullGradient(ctx, [
    [0, '#03102a'],
    [0.26, '#082b5b'],
    [0.54, '#0f4c89'],
    [0.78, '#3f82b4'],
    [0.92, '#a5c8dc'],
    [1, '#d2d8ce'],
  ]);
  // soft sun glow low left
  glow(ctx, 520, 820, 780, '#ffe2b4', 0.34);
  rays(ctx, 520, 840, 1400, 18, '#ffe6bb', 0.1, t * 0.035, 0.05, 7, 0.34);
  glow(ctx, 1120, 420, 720, '#87bfe9', 0.22);
  stars(ctx, t, 91, 130, 560, 0.5);
  // clouds & a sea of clouds below
  cloudBand(ctx, 160, 310, 720, 90, '#cde2f2', 0.2, 4);
  cloudBand(ctx, 1020, 360, 760, 100, '#cde2f2', 0.18, 9);
  cloudBand(ctx, 420, 610, 820, 100, '#e2edf5', 0.2, 12);
  for (let i = 0; i < 5; i++) {
    cloudBand(ctx, -140 + i * 470, 960 + (i % 2) * 36, 760, 130, '#e8f0f4', 0.3, 21 + i);
  }
  // white eagle soaring large and free across the sky
  const ep = ease.inOutSine(clamp((t - 208.4) / 4.5));
  const ex = lerp(1520, 1190, ep) + Math.sin(t * 0.5) * 24;
  const ey = 380 + Math.sin(t * 0.8) * 14 - ep * 20;
  glow(ctx, ex + 22, ey + 10, 360, '#fff1d6', 0.28);
  // feather trail
  for (let i = 0; i < 9; i++) {
    const p = i / 9;
    const fx = ex + 150 + p * 420 + Math.sin(t * 0.7 + i) * 24;
    const fy = ey + 70 + p * 130 + Math.sin(t * 1.0 + i * 1.4) * 24;
    feather(ctx, fx, fy, 30 + (i % 3) * 9, 0.6 + p * 0.4 + Math.sin(t + i) * 0.16, '#fbf8f0', 0.5 * (1 - p * 0.8));
  }
  eagle(ctx, ex, ey, 310, {
    flap: t * 1.6,
    rot: -0.05 + Math.sin(t * 0.6) * 0.02,
    color: '#fffdf6',
    glow: '#eef6ff',
    glowAlpha: 0.55,
  });
  farBirds(ctx, t, 420, 360, 0.9, 5, 'rgba(230,243,252,0.5)');

  // title text fades out just before the DOM outro overlay takes over
  const ta = smoothstep(208.5, 209.5, t) * (1 - smoothstep(212.1, 212.85, t));
  if (ta > 0.001) {
    ctx.save();
    ctx.globalAlpha = ta;
    const rv = ease.outCubic(clamp((t - 208.5) / 0.9));
    const tcx = 880;
    const tcy = 468;
    // soft dark wash + thin golden enso rings behind the glyph (no blotchy dots)
    ctx.fillStyle = radial(ctx, tcx, tcy, 40, tcx, tcy, 520, [
      [0, `rgba(3,14,34,${0.5 * rv})`],
      [0.55, `rgba(3,14,34,${0.26 * rv})`],
      [1, 'rgba(3,14,34,0)'],
    ]);
    ctx.fillRect(tcx - 560, tcy - 420, 1120, 840);
    ctx.save();
    ctx.translate(tcx, tcy);
    ctx.rotate(t * 0.03);
    for (const [r, al, lw] of [[318, 0.34, 2.4], [344, 0.18, 1.6], [386, 0.1, 1.4]] as Array<[number, number, number]>) {
      ctx.strokeStyle = rgba(C.goldBright, al * rv);
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.arc(0, 0, r, -0.35, TAU - 0.62);
      ctx.stroke();
    }
    ctx.strokeStyle = rgba(C.goldPale, 0.2 * rv);
    ctx.lineWidth = 2;
    for (let i = 0; i < 28; i++) {
      const ang = (i / 28) * TAU;
      const r0 = 352;
      const r1 = r0 + (i % 4 === 0 ? 16 : 8);
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * r0, Math.sin(ang) * r0);
      ctx.lineTo(Math.cos(ang) * r1, Math.sin(ang) * r1);
      ctx.stroke();
    }
    ctx.restore();
    // glyph with layered shadow & foil gradient
    ctx.save();
    ctx.translate(tcx + Math.sin(t * 0.5) * 3, tcy + Math.sin(t * 0.7) * 4);
    const sc = lerp(1.14, 1, rv);
    ctx.scale(sc, sc);
    ctx.globalAlpha *= clamp(rv * 1.25);
    ctx.font = font(370, 400, FONT.brush);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    glow(ctx, 0, 8, 330, '#ffe2a6', 0.26);
    ctx.fillStyle = 'rgba(1,6,14,0.62)';
    ctx.fillText('雕', 13, 20);
    ctx.fillStyle = 'rgba(140,48,28,0.34)';
    ctx.fillText('雕', 7, 10);
    ctx.fillStyle = linear(ctx, -140, -200, 150, 210, [
      [0, '#fffaf0'],
      [0.4, '#f5e7ca'],
      [0.76, '#d8b478'],
      [1, '#b98649'],
    ]);
    ctx.fillText('雕', 0, 0);
    ctx.strokeStyle = 'rgba(255,248,228,0.3)';
    ctx.lineWidth = 2;
    ctx.strokeText('雕', 0, 0);
    ctx.restore();
    // gilded rule with a small diamond + subtitle
    const sa = smoothstep(209.1, 209.9, t);
    ctx.globalAlpha = ta * sa;
    ctx.fillStyle = 'rgba(244,222,176,0.82)';
    ctx.fillRect(tcx - 200, 712, 172, 1.8);
    ctx.fillRect(tcx + 28, 712, 172, 1.8);
    ctx.save();
    ctx.translate(tcx, 713);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = rgba(C.goldBright, 0.9);
    ctx.fillRect(-5, -5, 10, 10);
    ctx.restore();
    ctx.font = font(32, 600, FONT.serif);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    tracked(ctx, '便只對蒼穹出弓', tcx, 762, 18, { align: 'center', fill: '#f6e3bd' });
    ctx.font = font(15, 500, FONT.sans);
    tracked(ctx, '词曲唱视：卦者灵风　编曲：Mr Nine　混：神兔小P', tcx, 822, 3, { align: 'center', fill: 'rgba(232,222,202,0.68)' });
    sealStamp(ctx, tcx + 380, 690, 58, '初版', { rot: 0.04, alpha: 0.9, color: '#af362a', seed: 8, fontScale: 0.55 });
    ctx.restore();
  }

  // light dust / petals drifting across the sky
  petals(ctx, t, 79, 26, { x0: 100, x1: 1900, y0: 300, y1: 1000, color: '#fbe4dc', color2: '#f5b8b1', alpha: 0.5, fall: 34, wind: 54, size: 10 });
  dots(ctx, t, 83, 40, { x0: 80, x1: 1840, y0: 100, y1: 900, color: '#f0f6ff', alpha: 0.34, minR: 0.7, maxR: 2.6, driftX: 8, driftY: -10, twinkle: 0.8 });
  // fade toward dark so the end overlay can rise cleanly
  const dark = smoothstep(212.35, 213.1, t);
  if (dark > 0.001) {
    ctx.fillStyle = `rgba(3,8,18,${dark * 0.72})`;
    ctx.fillRect(0, 0, 1920, 1080);
  }
  ctx.fillStyle = radial(ctx, 980, 520, 430, 980, 520, 1320, [
    [0, 'rgba(0,0,0,0)'],
    [0.74, 'rgba(2,7,15,0.14)'],
    [1, 'rgba(2,7,15,0.72)'],
  ]);
  ctx.fillRect(0, 0, 1920, 1080);
}

export function drawFinale(f: Frame, t: number): void {
  const ctx = f.ctx;
  fillAll(ctx, '#050a12');

  // 1. arrow flight
  if (t < 200.3) {
    const a = 1 - smoothstep(199.0, 200.1, t);
    ctx.save();
    ctx.globalAlpha = a;
    arrowFlight(ctx, t);
    ctx.restore();
  }
  // 2. Peach Blossom Island
  if (t > 198.8 && t < 205.6) {
    const a = smoothstep(199.0, 200.1, t) * (1 - smoothstep(204.4, 205.4, t));
    ctx.save();
    ctx.globalAlpha = a;
    islandAfter(ctx, t);
    ctx.restore();
  }
  // 3. back on the wall
  if (t > 204.2 && t < 209.6) {
    const a = smoothstep(204.4, 205.4, t) * (1 - smoothstep(208.3, 209.3, t));
    ctx.save();
    ctx.globalAlpha = a;
    wallAfter(ctx, t);
    ctx.restore();
  }
  // 4. sky & title
  if (t > 208.0) {
    const a = smoothstep(208.3, 209.3, t);
    ctx.save();
    ctx.globalAlpha = a;
    skyTitle(ctx, t);
    ctx.restore();
  }
  void dunes;
  void inkBlob;
  void roof;
  void flame;
  void enemyHost;
  void halo;
  void bottomShade;
  void topShade;
  void snow;
  void ripples;
}
