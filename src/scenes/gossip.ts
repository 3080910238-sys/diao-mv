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
  roof,
  verticalText,
} from '../art/common';
import { stampBurst } from '../art/lyrics';

function treasure(ctx: CanvasRenderingContext2D, kind: number, x: number, y: number, s: number, t: number, alpha: number, warm: number): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.globalAlpha *= alpha;
  const hue = warm > 0.5 ? '#ffd98f' : '#b8d69a';
  // bubble
  glow(ctx, 0, 0, 150, warm > 0.5 ? '#ffc46c' : '#b7d692', 0.32);
  ctx.strokeStyle = rgba(hue, 0.5);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 92 + Math.sin(t * 1.4 + kind) * 4, 0, TAU);
  ctx.stroke();
  ctx.strokeStyle = rgba(hue, 0.2);
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, 0, 110 + Math.sin(t * 1.1 + kind) * 6, 0, TAU);
  ctx.stroke();
  const bob = Math.sin(t * 1.6 + kind * 1.3) * 8;
  ctx.translate(0, bob);
  ctx.rotate(Math.sin(t * 0.8 + kind) * 0.08);
  if (kind === 0) {
    // martial manual
    ctx.fillStyle = '#d8e4e6';
    ctx.beginPath();
    ctx.moveTo(-52, -10);
    ctx.quadraticCurveTo(-26, -30, 0, -14);
    ctx.quadraticCurveTo(26, -30, 52, -10);
    ctx.quadraticCurveTo(24, 16, 0, 8);
    ctx.quadraticCurveTo(-24, 16, -52, -10);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#3a6b84';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(0, 8);
    ctx.stroke();
    ctx.fillStyle = '#b53a2c';
    ctx.fillRect(-22, -20, 16, 16);
  } else if (kind === 1) {
    // gourd
    ctx.fillStyle = '#d5a25b';
    ctx.beginPath();
    ctx.arc(0, 16, 28, 0, TAU);
    ctx.arc(4, -22, 19, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#7b4b23';
    ctx.fillRect(0, -54, 8, 18);
    ctx.strokeStyle = '#b53a2c';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-22, 2);
    ctx.quadraticCurveTo(2, 10, 28, 0);
    ctx.stroke();
  } else if (kind === 2) {
    // peach blossom sprig
    ctx.strokeStyle = '#6e4a33';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 62);
    ctx.quadraticCurveTo(6, 8, 26, -42);
    ctx.moveTo(8, 4);
    ctx.quadraticCurveTo(-22, -28, -46, -46);
    ctx.stroke();
    for (const [fx, fy] of [[26, -48], [-48, -50], [4, -24], [46, -20]] as Array<[number, number]>) {
      glow(ctx, fx, fy, 32, '#ffb7ae', 0.42);
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * TAU + fx;
        ctx.fillStyle = k % 2 ? '#f9d4cb' : '#f1a7a0';
        ctx.beginPath();
        ctx.ellipse(fx + Math.cos(a) * 11, fy + Math.sin(a) * 11, 12, 8, a, 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = '#ffe6a8';
      ctx.beginPath();
      ctx.arc(fx, fy, 4.5, 0, TAU);
      ctx.fill();
    }
  } else if (kind === 3) {
    // little golden dragon (奇遇)
    ctx.strokeStyle = '#f2c669';
    ctx.lineWidth = 16;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-54, 30);
    ctx.bezierCurveTo(-30, -42, 22, 56, 42, -2);
    ctx.bezierCurveTo(52, -32, 20, -54, 4, -30);
    ctx.stroke();
    ctx.strokeStyle = '#fff0bf';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.fillStyle = '#f2c669';
    ctx.beginPath();
    ctx.ellipse(2, -34, 23, 16, -0.5, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#4a2714';
    ctx.beginPath();
    ctx.arc(0, -37, 3.4, 0, TAU);
    ctx.fill();
  } else if (kind === 4) {
    // gold ingot
    ctx.fillStyle = '#e9b95e';
    ctx.beginPath();
    ctx.moveTo(-58, 16);
    ctx.quadraticCurveTo(-58, -26, 0, -28);
    ctx.quadraticCurveTo(58, -26, 58, 16);
    ctx.quadraticCurveTo(0, 42, -58, 16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff0bf';
    ctx.beginPath();
    ctx.ellipse(-4, -10, 30, 14, -0.1, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#8b5a22';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-42, 12);
    ctx.quadraticCurveTo(0, 30, 42, 12);
    ctx.stroke();
  } else {
    // scroll
    ctx.fillStyle = '#e6d2aa';
    ctx.fillRect(-36, -54, 72, 108);
    ctx.fillStyle = '#b53a2c';
    ctx.fillRect(-44, -62, 88, 14);
    ctx.fillRect(-44, 48, 88, 14);
    ctx.fillStyle = 'rgba(80,42,22,0.6)';
    for (let k = 0; k < 4; k++) ctx.fillRect(-20 + (k % 2) * 9, -34 + k * 20, 28, 5);
  }
  ctx.restore();
}

/** envious onlookers in the upper tier, leaning over the seam */
function enviousFigure(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, idx: number, t: number, warm: number, flip = false): void {
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  ctx.scale(s, s);
  const lean = Math.sin(t * (1.6 + (idx % 3) * 0.4) + idx * 1.5) * 0.05 + (warm > 0.5 ? 0 : 0.05);
  ctx.rotate(lean);
  const base = warm > 0.5 ? '#2c1a0e' : '#14231a';
  const base2 = warm > 0.5 ? '#3b2312' : '#243426';
  const g = ctx.createLinearGradient(-90, -260, 80, 20);
  g.addColorStop(0, base2);
  g.addColorStop(0.55, base);
  g.addColorStop(1, '#080d0a');
  // shoulders/torso
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-116, 26);
  ctx.quadraticCurveTo(-112, -74, -64, -152);
  ctx.quadraticCurveTo(-26, -192, 18, -186);
  ctx.quadraticCurveTo(68, -170, 82, -100);
  ctx.quadraticCurveTo(106, -36, 114, 26);
  ctx.closePath();
  ctx.fill();
  // head with simple hat/topknot
  ctx.fillStyle = '#291b13';
  ctx.beginPath();
  ctx.ellipse(0, -212, 34, 39, -0.06, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#0e0b0c';
  if (idx % 3 === 0) {
    ctx.beginPath();
    ctx.roundRect(-34, -264, 68, 42, 8);
    ctx.fill();
    ctx.fillRect(-92, -242, 56, 8);
    ctx.fillRect(38, -242, 56, 8);
  } else if (idx % 3 === 1) {
    ctx.beginPath();
    ctx.ellipse(2, -252, 17, 15, 0, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, -234, 36, 15, 0, 0, TAU);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(-74, -236);
    ctx.quadraticCurveTo(0, -300, 74, -236);
    ctx.quadraticCurveTo(0, -214, -74, -236);
    ctx.closePath();
    ctx.fill();
  }
  // face hint (profile toward the treasures at right)
  ctx.fillStyle = warm > 0.5 ? '#b38460' : '#8e7c62';
  ctx.beginPath();
  ctx.ellipse(6, -210, 24, 28, -0.08, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#13110e';
  ctx.beginPath();
  ctx.arc(80, -236, 13, 0, TAU);
  ctx.fill();
  // eyes: side-eye glint (green while envious, gold once "此乃天命")
  const glowCol = warm > 0.5 ? '#ffd487' : '#b8e36f';
  const blink = 0.55 + 0.45 * Math.abs(Math.sin(t * 1.3 + idx * 2.1));
  for (const [ex, ey, er] of [[4, -214, 4.5], [22, -216, 3.8]] as Array<[number, number, number]>) {
    ctx.fillStyle = '#f4edd8';
    ctx.beginPath();
    ctx.ellipse(ex, ey, er + 2.2, er, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#1c1b14';
    ctx.beginPath();
    ctx.arc(ex + 2.5, ey, er * 0.6, 0, TAU);
    ctx.fill();
    glow(ctx, ex + 2, ey, 20, glowCol, 0.55 * blink);
  }
  // mouth: whisper while envious, grin once relieved
  ctx.strokeStyle = '#30201a';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (warm > 0.5) {
    ctx.moveTo(12, -190);
    ctx.quadraticCurveTo(20, -180, 28, -190);
  } else {
    ctx.ellipse(19, -190, 5 + Math.abs(Math.sin(t * 8 + idx)) * 3, 3, 0, 0, TAU);
  }
  ctx.stroke();
  // raised arm: pointing / later raising a cup
  const dir = idx % 2 === 0 ? 1 : -1;
  const raise = 0.5 + 0.5 * Math.sin(t * (2.2 + (idx % 2) * 0.4) + idx);
  const handX = dir * (74 + raise * 28);
  const handY = -150 - raise * 58;
  ctx.strokeStyle = warm > 0.5 ? '#33200f' : '#1a2c21';
  ctx.lineWidth = 32;
  ctx.beginPath();
  ctx.moveTo(dir * 42, -146);
  ctx.quadraticCurveTo(dir * 66, -150, handX, handY);
  ctx.stroke();
  // hand
  ctx.fillStyle = '#aa7f5b';
  ctx.beginPath();
  ctx.ellipse(handX + dir * 6, handY - 4, 15, 13, 0, 0, TAU);
  ctx.fill();
  if (warm > 0.5) {
    // cup
    glow(ctx, handX, handY - 30, 46, '#ffd38a', 0.4);
    ctx.fillStyle = '#e2b475';
    ctx.beginPath();
    ctx.moveTo(handX - 16, handY - 42);
    ctx.lineTo(handX + 16, handY - 42);
    ctx.lineTo(handX + 10, handY - 10);
    ctx.lineTo(handX - 10, handY - 10);
    ctx.closePath();
    ctx.fill();
  }
  // rim light: green when envious, warm gold after
  ctx.strokeStyle = warm > 0.5 ? 'rgba(255,190,100,0.56)' : 'rgba(164,208,116,0.4)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(18, -186);
  ctx.quadraticCurveTo(68, -170, 82, -100);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -212, 35, -1.8, -0.4);
  ctx.stroke();
  ctx.restore();
}

/** banquet feasters in the lower tier */
function feaster(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, idx: number, t: number, hype: number, flip = false): void {
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  ctx.scale(s, s);
  const sp = 2.2 + hype * 2.1;
  const raise = 0.5 + 0.5 * Math.sin(t * sp + idx * 1.8);
  const tilt = Math.sin(t * sp * 0.5 + idx * 1.2) * (0.04 + hype * 0.04);
  ctx.rotate(tilt);
  const g = ctx.createLinearGradient(-80, -220, 80, 20);
  g.addColorStop(0, '#5c2d18');
  g.addColorStop(0.5, '#3b1c10');
  g.addColorStop(1, '#180b07');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-94, 14);
  ctx.quadraticCurveTo(-100, -72, -66, -142);
  ctx.quadraticCurveTo(-32, -188, 12, -186);
  ctx.quadraticCurveTo(58, -176, 82, -112);
  ctx.quadraticCurveTo(102, -46, 108, 14);
  ctx.closePath();
  ctx.fill();
  // collar trim
  ctx.strokeStyle = 'rgba(236,198,128,0.28)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-26, -180);
  ctx.quadraticCurveTo(-4, -142, 24, -112);
  ctx.stroke();
  // head
  ctx.fillStyle = '#342016';
  ctx.beginPath();
  ctx.ellipse(0, -214, 35, 39, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#140d0a';
  if (idx % 3 === 0) {
    ctx.beginPath();
    ctx.roundRect(-36, -262, 72, 40, 8);
    ctx.fill();
    ctx.fillRect(-94, -238, 56, 8);
    ctx.fillRect(38, -238, 56, 8);
  } else if (idx % 3 === 1) {
    ctx.beginPath();
    ctx.arc(0, -254, 16, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, -236, 37, 15, 0, 0, TAU);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(-76, -236);
    ctx.quadraticCurveTo(0, -300, 76, -236);
    ctx.quadraticCurveTo(0, -214, -76, -236);
    ctx.closePath();
    ctx.fill();
  }
  // face: laughing mouth, ruddy warm light
  ctx.fillStyle = '#b2825f';
  ctx.beginPath();
  ctx.ellipse(2, -212, 25, 29, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#2a1812';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(-8, -218, 6, 0.2, Math.PI - 0.2);
  ctx.arc(16, -218, 5.5, 0.2, Math.PI - 0.2);
  ctx.stroke();
  ctx.fillStyle = '#4a2118';
  ctx.beginPath();
  ctx.ellipse(4, -196, 8, 4 + raise * 3.4, 0, 0, TAU);
  ctx.fill();
  // arm with cup
  const dir = idx % 2 === 0 ? 1 : -1;
  const handX = dir * (68 + raise * 30);
  const handY = -128 - raise * 78;
  ctx.strokeStyle = '#452414';
  ctx.lineWidth = 32;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(dir * 42, -130);
  ctx.quadraticCurveTo(dir * 68, -134, handX, handY);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(240,200,130,0.4)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(handX - 12, handY + 16);
  ctx.lineTo(handX + 10, handY + 2);
  ctx.stroke();
  ctx.fillStyle = '#b2825f';
  ctx.beginPath();
  ctx.ellipse(handX + dir * 4, handY - 4, 15, 12, 0, 0, TAU);
  ctx.fill();
  // cup with wine
  glow(ctx, handX, handY - 34, 54, '#ffd07f', 0.42);
  ctx.fillStyle = idx % 2 ? '#e9c487' : '#c17e45';
  ctx.beginPath();
  ctx.moveTo(handX - 18, handY - 44);
  ctx.lineTo(handX + 18, handY - 44);
  ctx.lineTo(handX + 11, handY - 10);
  ctx.lineTo(handX - 11, handY - 10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,243,204,0.74)';
  ctx.fillRect(handX - 18, handY - 44, 36, 5);
  // rim
  ctx.strokeStyle = 'rgba(255,188,102,0.6)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(2, -212, 35, -1.9, -0.4);
  ctx.stroke();
  ctx.restore();
}

export function drawGossip(f: Frame, t: number): void {
  const ctx = f.ctx;
  fillAll(ctx, '#070b0a');
  const sealT = 127.94;
  const impact = t >= sealT ? 1 : 0;
  const warm = smoothstep(127.8, 128.8, t); // shift from green envy to golden relief
  const hype = smoothstep(128.1, 130.6, t); // party escalates
  const shake = t >= sealT ? Math.exp(-(t - sealT) * 7.5) : 0;

  ctx.save();
  ctx.translate(Math.sin(t * 61) * 8 * shake, Math.cos(t * 47) * 7 * shake);

  // split background
  // upper tier: envy green-gold
  ctx.fillStyle = linear(ctx, 0, 0, 0, 630, [
    [0, '#0a1512'],
    [0.4, '#1b2c22'],
    [0.75, '#3c4128'],
    [1, '#5b4423'],
  ]);
  ctx.fillRect(-30, -30, 1980, 680);
  // lower tier: warm banquet
  ctx.fillStyle = linear(ctx, 0, 600, 0, 1100, [
    [0, '#3d1a0e'],
    [0.3, '#6e3217'],
    [0.62, '#472011'],
    [1, '#130807'],
  ]);
  ctx.fillRect(-30, 600, 1980, 520);
  // upper ambient
  glow(ctx, 1280, 300, 660, warm > 0.5 ? '#ffc46a' : '#a7c97b', 0.2);
  // faint green rays while envious
  if (warm < 0.98) {
    rays(ctx, 1260, 310, 920, 16, '#b6d78e', 0.1 * (1 - warm * 0.6), t * 0.08, 0.08, 7, 0.34);
  }
  // upper distant crowd
  crowd(ctx, { x0: 560, x1: 1880, yBase: 630, count: 22, seed: 31, color: '#0b1410', alpha: 0.72, minH: 90, maxH: 148, t, bob: 3.4, arms: 0.3, hats: 0.3, rim: warm > 0.5 ? '#ffc87a' : '#a7c97b', rimAlpha: 0.2 });

  // floating treasures of "奇遇"
  const iconDefs: Array<[number, number, number, number]> = [
    [0, 1160, 188, 1.0],
    [1, 1424, 214, 0.98],
    [2, 1620, 176, 0.98],
    [3, 1510, 430, 1.0],
    [4, 1250, 474, 0.96],
    [5, 1042, 350, 0.9],
  ];
  const iconA = (1 - warm * 0.62) * smoothstep(124.0, 124.6, t);
  iconDefs.forEach(([kind, ix, iy, is], i) => {
    const orbit = Math.sin(t * 0.6 + i * 1.2) * 12;
    treasure(ctx, kind, ix + orbit, iy + Math.cos(t * 0.7 + i) * 8, is, t, iconA, warm);
  });
  // decorative words 奇遇 / 衣钵 near icons
  ctx.save();
  ctx.globalAlpha = 0.8 * (1 - warm * 0.55);
  ctx.font = font(30, 700, FONT.brush);
  ctx.fillStyle = warm > 0.5 ? '#ffd691' : '#cfe7ab';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  tracked(ctx, '奇遇', 1160, 310, 14, { align: 'center', fill: warm > 0.5 ? '#ffd691' : '#cfe7ab' });
  tracked(ctx, '衣缽', 1575, 310, 14, { align: 'center', fill: warm > 0.5 ? '#ffd691' : '#cfe7ab' });
  ctx.restore();

  // envious onlookers leaning in from behind the seam
  const figs: Array<[number, number, number, boolean]> = [
    [760, 620, 1.04, false],
    [960, 634, 1.12, false],
    [1120, 626, 1.0, true],
    [1310, 636, 1.08, false],
    [1510, 630, 1.04, true],
    [1700, 640, 1.1, false],
    [1850, 628, 0.96, true],
  ];
  figs.forEach(([fx, fy, fs, fl], i) => {
    enviousFigure(ctx, fx, fy, fs, i, t, warm, fl);
  });

  // shadowy hands reaching from below seam toward the treasures (envy)
  if (warm < 0.9) {
    ctx.save();
    ctx.globalAlpha = (1 - warm) * 0.5;
    for (let i = 0; i < 8; i++) {
      const hx = 700 + i * 140;
      const hh = 80 + Math.sin(t * 2 + i * 1.7) * 22;
      ctx.strokeStyle = '#111a13';
      ctx.lineWidth = 22;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(hx, 622);
      ctx.quadraticCurveTo(hx + 20, 580 - hh * 0.4, hx + Math.sin(i * 2.3) * 34, 570 - hh);
      ctx.stroke();
      ctx.fillStyle = '#3c4a34';
      ctx.beginPath();
      ctx.ellipse(hx + Math.sin(i * 2.3) * 34, 562 - hh, 15, 19, 0.2, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  // ---------------- lower tier: banquet ----------------
  ctx.save();
  ctx.beginPath();
  ctx.rect(-30, 600, 1980, 510);
  ctx.clip();
  // back wall glow / lanterns
  glow(ctx, 1160, 720, 620, '#ffb058', 0.2 + hype * 0.14);
  for (let i = 0; i < 5; i++) {
    const lx = 660 + i * 280;
    const ly = 606 + (i % 2) * 16 + Math.sin(t * 1.8 + i) * 5;
    glow(ctx, lx, ly, 110, '#ffae57', 0.42);
    ctx.fillStyle = '#e09744';
    ctx.beginPath();
    ctx.ellipse(lx, ly, 20, 28, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,240,198,0.72)';
    ctx.beginPath();
    ctx.ellipse(lx - 4, ly, 7, 14, 0, 0, TAU);
    ctx.fill();
  }
  // feasters behind the table
  const seatX = [782, 936, 1090, 1246, 1404, 1560, 1712];
  seatX.forEach((sx, i) => {
    feaster(ctx, sx, 878, 1.22 - (i % 2) * 0.06, i, t, hype, i % 2 === 1);
  });
  // long table
  ctx.fillStyle = '#1b0d08';
  ctx.beginPath();
  ctx.roundRect(650, 872, 1150, 42, 10);
  ctx.fill();
  ctx.fillStyle = linear(ctx, 0, 854, 0, 884, [
    [0, '#8a512c'],
    [1, '#5a3019'],
  ]);
  ctx.beginPath();
  ctx.roundRect(630, 852, 1190, 26, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(244,206,140,0.36)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(642, 856);
  ctx.lineTo(1808, 856);
  ctx.stroke();
  // legs
  ctx.fillStyle = '#2a150c';
  ctx.fillRect(700, 910, 26, 120);
  ctx.fillRect(1670, 910, 26, 120);
  // dishes & cups on table
  const dishX = [730, 892, 1050, 1210, 1370, 1530, 1690];
  dishX.forEach((dx, i) => {
    glow(ctx, dx, 838, 54, '#ffc270', 0.24);
    ctx.fillStyle = '#e7d8bd';
    ctx.beginPath();
    ctx.ellipse(dx, 842, 46, 14, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#c9b08a';
    ctx.beginPath();
    ctx.ellipse(dx, 838, 36, 9, 0, 0, TAU);
    ctx.fill();
    if (i % 2 === 0) {
      // meat / fish / green
      ctx.fillStyle = i % 3 === 0 ? '#b44d2d' : '#d07a3e';
      ctx.beginPath();
      ctx.ellipse(dx - 4, 830, 28, 11, 0.08, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#6e8c50';
      ctx.beginPath();
      ctx.ellipse(dx + 12, 826, 9, 5, 0, 0, TAU);
      ctx.fill();
    }
  });
  // wine pot
  const px = 1160;
  const py = 798;
  glow(ctx, px, py, 90, '#ffbb66', 0.25);
  ctx.fillStyle = '#8e5a35';
  ctx.beginPath();
  ctx.ellipse(px, py, 46, 38, 0, 0, TAU);
  ctx.fill();
  ctx.fillRect(px - 17, py - 54, 34, 24);
  ctx.fillStyle = '#cfa163';
  ctx.beginPath();
  ctx.ellipse(px, py - 56, 23, 8, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#6c3e24';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(px + 34, py - 16);
  ctx.quadraticCurveTo(px + 84, py - 30, px + 92, py - 2);
  ctx.stroke();
  // wine pour arcs (animated, more with hype)
  for (let i = 0; i < 2 + Math.round(hype * 2); i++) {
    const ph = (t * (0.8 + hype * 0.5) + i * 0.27) % 1;
    ctx.strokeStyle = rgba('#ffdca4', (1 - ph) * (0.46 + hype * 0.2));
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(px - 68, py + 26 - i * 10);
    ctx.bezierCurveTo(px - 170, py - 10 - i * 16, px - 260 - i * 30, py - 50 * ph, px - 330 - i * 22, 836 - i * 8);
    ctx.stroke();
  }
  // clinks / gold sparks
  for (let i = 0; i < 20 + Math.round(hype * 24); i++) {
    const ph = (t * (0.3 + rand(21, i) * 0.28) + rand(22, i)) % 1;
    const cx = 760 + rand(23, i) * 980;
    const cy = 700 + rand(24, i) * 200 - ph * 150;
    const tw = Math.abs(Math.sin(t * 5 + i * 2));
    glow(ctx, cx, cy, 20 + hype * 10, '#ffe0a3', (1 - ph * 0.6) * 0.34 * tw * (0.5 + hype * 0.6));
  }
  ctx.restore();

  // ---------------- the great seal 此乃天命 ----------------
  if (t >= sealT - 0.32) {
    const drop = ease.inCubic(clamp((t - (sealT - 0.32)) / 0.32)); // falls fast
    const hit = ease.outCubic(clamp((t - sealT) / 0.28));
    const sy = lerp(-420, 330, drop) - hit * 14;
    const sc = lerp(1.42, 1.0, hit);
    const sa = drop;
    ctx.save();
    ctx.translate(1298, sy);
    ctx.rotate(-0.055);
    ctx.scale(sc, sc);
    ctx.globalAlpha = sa;
    glow(ctx, 0, 0, 420, '#ffcb6e', 0.34 + hit * 0.16);
    // shadow
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.beginPath();
    ctx.roundRect(-146 + 16, -170 + 20, 292, 340, 14);
    ctx.fill();
    // seal block
    const sg = ctx.createLinearGradient(-150, -170, 150, 170);
    sg.addColorStop(0, '#d14a32');
    sg.addColorStop(0.45, '#ad2f24');
    sg.addColorStop(1, '#711c19');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.roundRect(-146, -170, 292, 340, 14);
    ctx.fill();
    // border
    ctx.strokeStyle = 'rgba(250,222,168,0.86)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.roundRect(-128, -152, 256, 304, 8);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(250,222,168,0.36)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-116, -140, 232, 280, 6);
    ctx.stroke();
    // 2x2 characters 此乃天命
    ctx.font = font(104, 900, FONT.serif);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#f9e5b8';
    const grid: Array<[string, number, number]> = [
      ['此', -60, -68],
      ['乃', 60, -68],
      ['天', -60, 68],
      ['命', 60, 68],
    ];
    for (const [ch, gx, gy] of grid) {
      ctx.fillStyle = 'rgba(60,14,10,0.45)';
      ctx.fillText(ch, gx + 4, gy + 5);
      ctx.fillStyle = '#fae6b9';
      ctx.fillText(ch, gx, gy);
    }
    // worn edge chips
    ctx.fillStyle = 'rgba(60,14,10,0.24)';
    for (let i = 0; i < 16; i++) {
      const px2 = (rand(31, i) - 0.5) * 292;
      const py2 = (rand(32, i) - 0.5) * 340;
      if (Math.max(Math.abs(px2) / 146, Math.abs(py2) / 170) > 0.86) {
        ctx.beginPath();
        ctx.arc(px2, py2, 4 + rand(33, i) * 8, 0, TAU);
        ctx.fill();
      }
    }
    ctx.restore();
    // impact rings & dust
    if (t >= sealT && t < sealT + 1.1) {
      const age = t - sealT;
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let k = 0; k < 3; k++) {
        const rp = clamp((age - k * 0.07) / 0.62);
        if (rp <= 0 || rp >= 1) continue;
        ctx.strokeStyle = `rgba(255,221,150,${(1 - rp) * 0.58})`;
        ctx.lineWidth = (1 - rp) * 18 + 2;
        ctx.beginPath();
        ctx.ellipse(1298, 520, 180 + rp * 780, 60 + rp * 300, 0, 0, TAU);
        ctx.stroke();
      }
      ctx.restore();
      stampBurst(ctx, 1298, 470, t, sealT, 300, '#ffe1a6', 11);
    }
  }

  // torn-paper / ink seam between tiers
  brushStroke(ctx, -20, 602, 1940, 606, 26, '#0a0706', 0.92, 12, 16);
  brushStroke(ctx, -20, 612, 1940, 608, 5, 'rgba(242,204,134,0.48)', 0.7, 14, 10);
  for (let i = 0; i < 10; i++) {
    inkSplatter(ctx, 80 + i * 200 + rand(5, i) * 60, 606 + (i % 2 ? 14 : -10), 30, '#0a0706', 0.5, 40 + i, 5);
  }

  // left / bottom scrims for the two-line lyric
  ctx.fillStyle = linear(ctx, 0, 0, 980, 0, [
    [0, 'rgba(5,5,5,0.86)'],
    [0.55, 'rgba(5,5,5,0.42)'],
    [1, 'rgba(5,5,5,0)'],
  ]);
  ctx.fillRect(-30, 300, 1020, 800);
  ctx.fillStyle = linear(ctx, 0, 0, 0, 420, [
    [0, 'rgba(4,6,6,0.72)'],
    [1, 'rgba(4,6,6,0)'],
  ]);
  ctx.fillRect(-30, -30, 1980, 450);
  ctx.fillStyle = linear(ctx, 0, 800, 0, 1100, [
    [0, 'rgba(5,3,3,0)'],
    [1, 'rgba(5,3,3,0.86)'],
  ]);
  ctx.fillRect(-30, 780, 1980, 330);
  // vignette
  ctx.fillStyle = radial(ctx, 980, 540, 380, 980, 540, 1280, [
    [0, 'rgba(0,0,0,0)'],
    [0.7, 'rgba(2,4,4,0.2)'],
    [1, 'rgba(2,4,4,0.82)'],
  ]);
  ctx.fillRect(-30, -30, 1980, 1140);
  ctx.restore();
  void impact;
}
