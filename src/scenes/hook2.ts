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
  rays,
  tracked,
  sealStamp,
  halo,
  crowd,
  sideShade,
  bottomShade,
  topShade,
  cloudBand,
  fillAll,
  snow,
  windLines,
  flame,
  roof,
} from '../art/common';
import { guoJing } from '../art/figures';
import { getHookState, giantChar, hookWords, stampBurst, type HookState } from '../art/lyrics';
import { dawnBattlefield, wallWalk, enemyHost } from './battleShared';

const HX = 1072;
const HY = 958;
const HS = 1.46;

function advisor(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, idx: number, t: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  const g = ctx.createLinearGradient(-70, -260, 70, 10);
  g.addColorStop(0, '#3e1d1a');
  g.addColorStop(0.55, '#21100f');
  g.addColorStop(1, '#0a0506');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-84, 10);
  ctx.quadraticCurveTo(-90, -110, -56, -196);
  ctx.quadraticCurveTo(-22, -244, 22, -236);
  ctx.quadraticCurveTo(68, -216, 86, -136);
  ctx.quadraticCurveTo(104, -52, 108, 10);
  ctx.closePath();
  ctx.fill();
  // official hat
  ctx.fillStyle = '#0c0809';
  ctx.beginPath();
  ctx.roundRect(-36, -322, 72, 54, 8);
  ctx.fill();
  ctx.fillRect(-104, -298, 58, 10);
  ctx.fillRect(46, -298, 58, 10);
  // face
  ctx.fillStyle = '#8e6b52';
  ctx.beginPath();
  ctx.ellipse(0, -276, 26, 30, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#0d0909';
  ctx.beginPath();
  ctx.ellipse(0, -296, 28, 15, 0, Math.PI, TAU);
  ctx.fill();
  // scroll in hand
  const raise = 0.5 + 0.5 * Math.sin(t * 1.6 + idx * 1.7);
  ctx.save();
  ctx.translate(62, -168 - raise * 20);
  ctx.rotate(-0.25 + raise * 0.1);
  ctx.fillStyle = '#e0c99b';
  ctx.fillRect(-22, -70, 44, 128);
  ctx.fillStyle = '#8e231e';
  ctx.fillRect(-30, -80, 60, 14);
  ctx.fillRect(-30, 48, 60, 14);
  ctx.fillStyle = 'rgba(60,30,18,0.62)';
  for (let k = 0; k < 4; k++) ctx.fillRect(-12, -48 + k * 24, 24, 5);
  ctx.restore();
  // red rim from the doomed dawn
  ctx.strokeStyle = 'rgba(244,148,104,0.45)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(22, -236);
  ctx.quadraticCurveTo(68, -216, 86, -136);
  ctx.stroke();
  ctx.restore();
}

function drawPair(ctx: CanvasRenderingContext2D, t: number, st: HookState, pair: number, a: number): void {
  if (a <= 0.001) return;
  ctx.save();
  ctx.globalAlpha = a;
  const warm = pair === 0 ? 0.28 : pair === 1 ? 0.48 : pair === 2 ? 0.1 : 0.86;
  const crimson = pair === 2 ? 1 : pair === 0 ? 0.1 : pair === 1 ? 0.05 : 0;
  const eagleA = pair === 3 ? smoothstep(173.5, 175.4, t) * 0.9 : 0;
  dawnBattlefield(ctx, t, {
    warm,
    crimson,
    hostAlpha: pair === 2 ? 0.66 : 1,
    eagleAlpha: eagleA,
    eagleX: 990 - smoothstep(173.5, 177.0, t) * 70,
    eagleY: 240 + Math.sin(t * 0.5) * 10,
    eagleS: 200,
  });

  // wall
  wallWalk(ctx, t, { warm: warm * 0.9 });

  // pair-specific atmosphere
  if (pair === 0) {
    // cold expectant gaze: lines from the crowd converge on him like spears of light
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 12; i++) {
      const sx = 60 + i * 86;
      const sy = 990 + (i % 3) * 18;
      ctx.strokeStyle = `rgba(210,230,244,${0.12 + 0.06 * Math.sin(t * 2 + i)})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(HX - 60 + (i % 3) * 20, HY - 240 + (i % 4) * 34);
      ctx.stroke();
    }
    ctx.restore();
    // crowd looking up / pointing
    crowd(ctx, { x0: -20, x1: 980, yBase: 1090, count: 17, seed: 151, color: '#0b1119', alpha: 0.94, minH: 190, maxH: 266, t, bob: 3, arms: 0.62, hats: 0.28, spears: 0.24, rim: '#cddfea', rimAlpha: 0.28 });
    crowd(ctx, { x0: 1540, x1: 1940, yBase: 1090, count: 8, seed: 157, color: '#0b1119', alpha: 0.92, minH: 180, maxH: 250, t, bob: 3, arms: 0.56, hats: 0.28, spears: 0.2, rim: '#cddfea', rimAlpha: 0.26 });
    // Guo Jing — one plain man on the wall, bow in hand
    guoJing(ctx, HX, HY, HS, { color: '#2c4055', color2: '#0c151f', rim: '#d9ecff', rimAlpha: 0.68, cloak: true, bow: true, t, phase: 0.4 });
  } else if (pair === 1) {
    // worship: warm light rises, crowd bows and reaches, incense smoke
    glow(ctx, HX - 20, 870, 480, '#ffbd68', 0.22);
    // rising rays from the people
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 16; i++) {
      const sx = 40 + i * 64;
      const ph = (t * 0.35 + i * 0.11) % 1;
      const len = 280 + rand(13, i) * 220;
      ctx.strokeStyle = `rgba(255,208,136,${(1 - ph) * 0.26})`;
      ctx.lineWidth = 3 + (i % 3);
      ctx.beginPath();
      ctx.moveTo(sx, 1000);
      ctx.lineTo(sx + 90 + ph * 60, 1000 - len * (0.4 + ph * 0.6));
      ctx.stroke();
    }
    ctx.restore();
    crowd(ctx, { x0: -20, x1: 980, yBase: 1090, count: 18, seed: 161, color: '#130c0b', alpha: 0.94, minH: 180, maxH: 256, t, bob: 7, arms: 0.88, hats: 0.26, bow: 0.18, rim: '#ffd28d', rimAlpha: 0.46 });
    crowd(ctx, { x0: 1540, x1: 1940, yBase: 1090, count: 8, seed: 167, color: '#130c0b', alpha: 0.92, minH: 176, maxH: 244, t, bob: 7, arms: 0.86, hats: 0.24, bow: 0.16, rim: '#ffd28d', rimAlpha: 0.44 });
    // kneeling silhouettes in front
    crowd(ctx, { x0: 60, x1: 920, yBase: 1128, count: 9, seed: 173, color: '#0c0808', alpha: 0.96, minH: 290, maxH: 340, t, bob: 4, arms: 0.45, hats: 0.2, bow: 0.5, rim: '#ffd18a', rimAlpha: 0.4 });
    // Guo Jing
    guoJing(ctx, HX, HY, HS, { color: '#2f4357', color2: '#0f1923', rim: '#ffe2ac', rimAlpha: 0.86, cloak: true, bow: true, t, phase: 0.6 });
    // heart light
    const hx = HX - 16 * HS;
    const hy = HY - 150 * HS;
    glow(ctx, hx, hy, 100, '#ffb455', 0.42);
    glow(ctx, hx, hy, 42, '#ffedbd', 0.8);
    // golden motes rising
    for (let i = 0; i < 28; i++) {
      const ph = (t * (0.2 + rand(181, i) * 0.22) + rand(182, i)) % 1;
      const px = 60 + rand(183, i) * 1080 + Math.sin(t + i) * 24;
      const py = 1000 - ph * 620;
      ctx.fillStyle = rgba('#ffe0a1', (1 - ph) * 0.66);
      ctx.beginPath();
      ctx.arc(px, py, 1.8 + rand(184, i) * 3.4, 0, TAU);
      ctx.fill();
    }
  } else if (pair === 2) {
    // coercion: crimson sky, officials & edicts, ceremonial ropes, every hand pulling
    glow(ctx, 980, 780, 620, '#e6502c', 0.24);
    // edict scrolls / banners floating on the left-center sky
    for (let i = 0; i < 3; i++) {
      ctx.save();
      ctx.translate(880 + i * 92, 460 + i * 66 + Math.sin(t * 1.4 + i) * 10);
      ctx.rotate(-0.16 + i * 0.14);
      ctx.globalAlpha *= 0.86;
      ctx.fillStyle = '#e4cba0';
      ctx.fillRect(-34, -74, 68, 148);
      ctx.fillStyle = '#9e2a20';
      ctx.fillRect(-42, -84, 84, 14);
      ctx.fillRect(-42, 66, 84, 14);
      ctx.fillStyle = 'rgba(55,26,16,0.6)';
      for (let k = 0; k < 5; k++) ctx.fillRect(-22, -54 + k * 24, 44, 5);
      ctx.restore();
    }
    // advisors behind the hero
    advisor(ctx, 796, 902, 1.2, 0, t);
    advisor(ctx, 928, 916, 1.26, 1, t);
    advisor(ctx, 1590, 910, 1.2, 2, t);
    // crowd as grasping hands, pulling ropes
    crowd(ctx, { x0: -20, x1: 960, yBase: 1090, count: 18, seed: 191, color: '#120909', alpha: 0.95, minH: 190, maxH: 270, t, bob: 8, arms: 0.92, hats: 0.24, spears: 0.16, rim: '#f0a26c', rimAlpha: 0.36 });
    crowd(ctx, { x0: 1560, x1: 1940, yBase: 1090, count: 8, seed: 197, color: '#120909', alpha: 0.93, minH: 186, maxH: 258, t, bob: 8, arms: 0.9, hats: 0.24, rim: '#f0a26c', rimAlpha: 0.34 });
    // rope anchors & taut cords wrapping around him
    const ropeTargets: Array<[number, number, number, number, number, string]> = [
      [HX - 44, HY - 224, 680, 990, 3.5, '#d6a65b'],
      [HX + 48, HY - 224, 1690, 760, 3.2, '#c44a39'],
      [HX - 30, HY - 128, 230, 760, 3.6, '#c44a39'],
      [HX + 58, HY - 122, 1770, 950, 3.2, '#d6a65b'],
      [HX + 4, HY - 196, 1250, 250, 2.6, '#e3c58d'],
    ];
    ropeTargets.forEach(([hx2, hy2, ax, ay, lw, col], i) => {
      const tug = Math.sin(t * 9 + i * 1.8) * 9;
      ctx.strokeStyle = col;
      ctx.lineWidth = lw;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.quadraticCurveTo((ax + hx2) / 2 + tug, (ay + hy2) / 2 + 16, hx2, hy2);
      ctx.stroke();
      // highlight on rope
      ctx.strokeStyle = 'rgba(255,235,190,0.34)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    });
    // wrap ropes around his torso / arms (drawn before figure? drawn now after figure below)
    // Guo Jing, pulled from every side, leaning under the great glyph's weight
    ctx.save();
    ctx.translate(HX, HY);
    ctx.rotate(-0.05 + Math.sin(t * 5.4) * 0.018);
    guoJing(ctx, 0, 0, HS * 0.99, { color: '#374350', color2: '#0f151d', rim: '#ffb37a', rimAlpha: 0.7, cloak: true, bow: false, t, phase: 0.2 });
    ctx.restore();
    // rope coils around him
    ctx.save();
    for (let k = 0; k < 3; k++) {
      const cy = HY - 250 + k * 64 + Math.sin(t * 8 + k) * 3;
      ctx.strokeStyle = k === 1 ? '#c94334' : '#d3a057';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.ellipse(HX + 2, cy, 72 - k * 4, 17, -0.08, 0.15, Math.PI * 1.9 + k * 0.2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,238,200,0.34)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();
    // falling ash & embers
    dots(ctx, t, 201, 40, { x0: 720, x1: 1880, y0: 160, y1: 900, color: '#ffb575', alpha: 0.42, minR: 0.8, maxR: 3, driftX: 24, driftY: 22, twinkle: 0.8 });
  } else {
    // release: dawn breaks, ropes snap, the white eagle returns
    glow(ctx, 900, 780, 760, '#ffd085', 0.34);
    rays(ctx, 900, 800, 1350, 22, '#ffe4a8', 0.16, t * 0.07, 0.07, 11, 0.34);
    // snapped rope ends whipping in the wind
    ctx.save();
    ctx.lineCap = 'round';
    for (let k = 0; k < 5; k++) {
      const side = k % 2 === 0 ? -1 : 1;
      const sx = HX + side * 70;
      const sy = HY - 250 + k * 34;
      const curl = Math.sin(t * 7 + k * 1.9) * 28;
      ctx.strokeStyle = k % 2 ? '#d4a158' : '#c84435';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.bezierCurveTo(sx + side * 110, sy - 40 + curl, sx + side * 160, sy + 40 - curl, sx + side * (230 + k * 18), sy + 10 + curl * 1.6);
      ctx.stroke();
    }
    ctx.restore();
    // crowd, now looking up at him, lifting the city's hope
    crowd(ctx, { x0: -20, x1: 960, yBase: 1090, count: 18, seed: 211, color: '#120c0b', alpha: 0.94, minH: 190, maxH: 264, t, bob: 5, arms: 0.76, hats: 0.26, spears: 0.26, rim: '#ffd28b', rimAlpha: 0.44 });
    crowd(ctx, { x0: 1560, x1: 1940, yBase: 1090, count: 8, seed: 217, color: '#120c0b', alpha: 0.92, minH: 180, maxH: 250, t, bob: 5, arms: 0.72, hats: 0.24, spears: 0.2, rim: '#ffd28b', rimAlpha: 0.4 });
    // Guo Jing steps up onto the highest crenel, bow ready
    const step = smoothstep(173.4, 174.3, t);
    glow(ctx, HX, HY - 230, 330, '#ffe3ab', 0.28);
    guoJing(ctx, HX, HY - step * 16, HS * 1.01, { color: '#2d4258', color2: '#0c1621', rim: '#fff0c6', rimAlpha: 0.94, cloak: true, bow: true, t, phase: 0.7 });
    // heart light
    glow(ctx, HX - 16 * HS, HY - 150 * HS - step * 16, 72, '#ffb655', 0.48);
    glow(ctx, HX - 16 * HS, HY - 150 * HS - step * 16, 26, '#ffecbc', 0.86);
    // golden dust rising from the people
    for (let i = 0; i < 26; i++) {
      const ph = (t * (0.22 + rand(221, i) * 0.2) + rand(222, i)) % 1;
      const px = 120 + rand(223, i) * 1000 + Math.sin(t * 0.8 + i) * 26;
      const py = 990 - ph * 620;
      ctx.fillStyle = rgba('#ffe2a6', (1 - ph) * 0.6);
      ctx.beginPath();
      ctx.arc(px, py, 1.8 + rand(224, i) * 3, 0, TAU);
      ctx.fill();
    }
  }

  // overlay global weather/snow (less snow when warm; crimson ash when pressured)
  if (pair !== 2) {
    snow(ctx, t, 67, pair === 3 ? 50 : 80, { alpha: pair === 3 ? 0.42 : 0.64, speed: 64, wind: 40, size: 2.0 });
  }
  // left scrim for text
  sideShade(ctx, 'left', 1000, '#050405', 0.93);
  ctx.fillStyle = linear(ctx, 0, 790, 0, 1080, [
    [0, 'rgba(4,4,6,0)'],
    [1, 'rgba(4,4,6,0.82)'],
  ]);
  ctx.fillRect(0, 790, 1920, 290);
  // vignette
  ctx.fillStyle = radial(ctx, 1000, 530, 420, 1000, 530, 1320, [
    [0, 'rgba(0,0,0,0)'],
    [0.72, 'rgba(3,5,9,0.18)'],
    [1, 'rgba(3,5,9,0.8)'],
  ]);
  ctx.fillRect(0, 0, 1920, 1080);
  ctx.restore();
}

export function drawHook2(f: Frame, t: number): void {
  const ctx = f.ctx;
  fillAll(ctx, '#06101c');
  const st = getHookState(t, 48, 55);
  if (!st) return;
  const cur = st.pair;
  const pIn = smoothstep(st.pairStart, st.pairStart + 0.22, t);
  if (cur > 0 && pIn < 0.999) {
    const prev = getHookState(st.pairStart - 0.02, 48, 55);
    if (prev) drawPair(ctx, t, prev, prev.pair, 1 - pIn);
  }
  drawPair(ctx, t, st, cur, pIn);

  if (f.captions) {
    const reveal = clamp((t - st.pairStart) / 0.3);
    giantChar(ctx, '俠', 1424, 492, 470, {
      palette: cur === 2 ? 'cracked' : 'gold',
      alpha: 0.94,
      reveal,
      glow: cur === 2 ? 0.42 : 0.58,
      cracks: cur === 2 ? 0.26 * smoothstep(169.7, 172.2, t) : 0,
      t,
      seed: 7,
    });
    stampBurst(ctx, 1424, 492, t, st.pairStart + 0.02, 470, '#f8dc9a', 9 + cur);
    hookWords(ctx, st, t, {
      x: 112,
      y: 436,
      size: 88,
      secondSize: 60,
      color: '#fbf1de',
      accent: cur === 2 ? '#f4b07c' : '#f5d28c',
    });
  }
  // white flash on entering from the gust
  const enter = 1 - smoothstep(161.962, 162.42, t);
  if (enter > 0.001) {
    ctx.fillStyle = `rgba(246,236,216,${enter * 0.78})`;
    ctx.fillRect(0, 0, 1920, 1080);
  }
  void enemyHost;
  void roof;
  void flame;
  void cloudBand;
  void topShade;
  void windLines;
  void linear;
  void C;
  void envelope;
  void stampBurst;
}
