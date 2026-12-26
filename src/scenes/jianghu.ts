import type { Frame } from '../engine/frame';
import { clamp, ease, lerp, rand, rgba, smoothstep, TAU, envelope, hash } from '../engine/util';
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
  inkBlob,
  inkSplatter,
  brushStroke,
  flame,
  cloudBand,
  fillAll,
  feather,
  rays,
  inkMountains,
  tracked,
  sealStamp,
  roof,
  halo,
  verticalText,
  crowd,
  scroll,
  windLines,
  steam,
  embers,
  mistBand,
} from '../art/common';
import { guoJing, horseAndRider, huangRong, yangKang, farBirds } from '../art/figures';

// ---------------------------------------------------------------------------
// P1: entering Jianghu — the sky closes in
// ---------------------------------------------------------------------------
function hangingLantern(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, t: number, seed: number, color = '#d24d31'): void {
  const sway = Math.sin(t * 1.5 + seed) * 0.07;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(sway);
  ctx.scale(s, s);
  // cord
  ctx.strokeStyle = '#1a120c';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(0, -28);
  ctx.lineTo(0, 0);
  ctx.stroke();
  glow(ctx, 0, 30, 98, '#ffb35b', 0.48);
  // body
  const g = ctx.createLinearGradient(-22, 0, 22, 0);
  g.addColorStop(0, '#f6c06a');
  g.addColorStop(0.5, color);
  g.addColorStop(1, '#7d2618');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, 30, 21, 29, 0, 0, TAU);
  ctx.fill();
  // ribs
  ctx.strokeStyle = 'rgba(70,24,14,0.42)';
  ctx.lineWidth = 1.8;
  for (const k of [-0.55, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(0, 30, 21 * Math.abs(k) + 2, 29, 0, 0, TAU);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,232,180,0.75)';
  ctx.beginPath();
  ctx.ellipse(-5, 26, 7, 14, 0.12, 0, TAU);
  ctx.fill();
  // caps
  ctx.fillStyle = '#5c2015';
  ctx.beginPath();
  ctx.roundRect(-12, 0, 24, 7, 3);
  ctx.roundRect(-11, 54, 22, 7, 3);
  ctx.fill();
  ctx.fillStyle = C.goldBright;
  ctx.fillRect(-12, 1, 24, 2);
  // tassel
  ctx.strokeStyle = '#b43d2d';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 61);
  ctx.quadraticCurveTo(sway * 30, 74, sway * 60, 92);
  ctx.moveTo(3, 61);
  ctx.quadraticCurveTo(4 + sway * 30, 74, 6 + sway * 60, 88);
  ctx.stroke();
  ctx.restore();
}

function latticeWindow(
  ctx: CanvasRenderingContext2D,
  wx: number,
  wy: number,
  ww: number,
  wh: number,
  t: number,
  seed: number,
  glowAmt = 0.24,
): void {
  glow(ctx, wx + ww / 2, wy + wh / 2, ww * 0.86, '#ffb45a', glowAmt);
  // warm interior
  ctx.fillStyle = linear(ctx, wx, wy, wx, wy + wh, [
    [0, '#f6c26e'],
    [0.55, '#d98f45'],
    [1, '#7d3d1d'],
  ]);
  ctx.fillRect(wx, wy, ww, wh);
  // silhouettes inside (jars / hanging things)
  ctx.fillStyle = 'rgba(42,20,10,0.55)';
  const n = 2 + (seed % 2);
  for (let k = 0; k < n; k++) {
    const sx = wx + ww * (0.2 + k * 0.3) + ((seed * 7 + k * 3) % 5) * 3;
    const sh = wh * (0.22 + ((seed + k * 5) % 4) * 0.05);
    ctx.beginPath();
    ctx.ellipse(sx, wy + wh - sh * 0.5, ww * 0.055, sh * 0.5, 0, 0, TAU);
    ctx.fill();
    ctx.fillRect(sx - ww * 0.02, wy + wh - sh * 1.1, ww * 0.04, sh * 0.5);
  }
  // dark wooden frame + lattice: outer frame, inner grid, center diamond
  ctx.strokeStyle = '#1a0f0a';
  ctx.lineWidth = Math.max(6, ww * 0.035);
  ctx.strokeRect(wx, wy, ww, wh);
  ctx.strokeStyle = 'rgba(236,182,100,0.72)';
  ctx.lineWidth = Math.max(2.4, ww * 0.013);
  ctx.strokeRect(wx + ww * 0.045, wy + wh * 0.05, ww * 0.91, wh * 0.9);
  ctx.beginPath();
  // cross mullions
  ctx.moveTo(wx + ww / 2, wy);
  ctx.lineTo(wx + ww / 2, wy + wh);
  ctx.moveTo(wx, wy + wh / 2);
  ctx.lineTo(wx + ww, wy + wh / 2);
  // inner diamond
  const cx = wx + ww / 2;
  const cy = wy + wh / 2;
  const rx = ww * 0.27;
  const ry = wh * 0.3;
  ctx.moveTo(cx, cy - ry);
  ctx.lineTo(cx + rx, cy);
  ctx.lineTo(cx, cy + ry);
  ctx.lineTo(cx - rx, cy);
  ctx.closePath();
  // corner diagonals
  for (const [dx, dy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as Array<[number, number]>) {
    ctx.moveTo(cx + dx * ww * 0.095, cy + dy * wh * 0.1);
    ctx.lineTo(cx + dx * ww * 0.455, cy + dy * wh * 0.45);
  }
  ctx.stroke();
  // gentle flicker of warm light
  const fl = 0.06 + 0.04 * Math.sin(t * 2.2 + seed * 1.7);
  ctx.fillStyle = `rgba(255,214,140,${fl})`;
  ctx.fillRect(wx + 4, wy + 4, ww - 8, wh - 8);
}

function facadeSide(ctx: CanvasRenderingContext2D, t: number, side: 'left' | 'right', close: number): void {
  const sideW = close * 700;
  if (sideW <= 0.5) return;
  const width = 760;
  ctx.save();
  if (side === 'left') {
    ctx.beginPath();
    ctx.rect(0, 0, sideW, 1080);
  } else {
    ctx.beginPath();
    ctx.rect(1920 - sideW, 0, sideW, 1080);
  }
  ctx.clip();
  const ox = side === 'left' ? 0 : 1160; // facade local origin in canvas space
  // base wall tone: aged plaster & timber
  ctx.fillStyle = linear(ctx, ox, 0, ox + width, 0, [
    [0, '#120c09'],
    [0.5, '#3a2416'],
    [1, '#5d3a1f'],
  ]);
  ctx.fillRect(ox, 0, width, 1080);
  // plaster panels between timber posts
  for (let f = 0; f < 5; f++) {
    const fy = 30 + f * 214;
    // floor beam
    ctx.fillStyle = '#170f0a';
    ctx.fillRect(ox, fy + 186, width, 26);
    ctx.fillStyle = 'rgba(226,186,120,0.24)';
    ctx.fillRect(ox, fy + 186, width, 3);
    // beam brackets (斗拱 simplified)
    ctx.fillStyle = '#22150d';
    for (let b = 0; b < 5; b++) {
      const bx = ox + 42 + b * 168;
      ctx.fillRect(bx - 22, fy + 170, 64, 16);
      ctx.fillRect(bx - 12, fy + 160, 44, 12);
      ctx.fillStyle = 'rgba(226,186,120,0.3)';
      ctx.fillRect(bx - 22, fy + 170, 64, 2.4);
      ctx.fillStyle = '#22150d';
    }
    // panels & windows
    for (let c = 0; c < 2; c++) {
      const wx = ox + 50 + c * 330;
      const wy = fy + 26;
      const ww = 250;
      const wh = 140;
      const seed = f * 2 + c + (side === 'left' ? 0 : 7);
      if ((f + c) % 2 === 0) {
        latticeWindow(ctx, wx, wy, ww, wh, t, seed, 0.22);
      } else {
        // closed wooden shutter with carved panel
        ctx.fillStyle = '#2b1a10';
        ctx.fillRect(wx, wy, ww, wh);
        ctx.strokeStyle = 'rgba(226,186,120,0.4)';
        ctx.lineWidth = 4;
        ctx.strokeRect(wx + 8, wy + 8, ww - 16, wh - 16);
        ctx.strokeStyle = 'rgba(226,186,120,0.22)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let k = 1; k < 4; k++) {
          ctx.moveTo(wx + (k * ww) / 4, wy + 8);
          ctx.lineTo(wx + (k * ww) / 4, wy + wh - 8);
        }
        ctx.stroke();
      }
    }
    // vertical timber posts at panel joints
    ctx.fillStyle = '#1a100b';
    for (const px of [ox + 14, ox + 316, ox + 610, ox + 740]) {
      ctx.fillRect(px, fy + 4, 22, 188);
      ctx.fillStyle = 'rgba(226,186,120,0.16)';
      ctx.fillRect(px, fy + 4, 4, 188);
      ctx.fillStyle = '#1a100b';
    }
  }
  // hanging cloth banners with calligraphy
  const signs: Array<[number, number, string, string]> =
    side === 'left'
      ? [
          [ox + 560, 132, '酒', '#7f2318'],
          [ox + 592, 470, '侠', '#2a1410'],
          [ox + 408, 660, '茶', '#31453a'],
        ]
      : [
          [ox + 176, 156, '武', '#2a1410'],
          [ox + 252, 486, '面', '#3b3320'],
          [ox + 120, 648, '侠', '#7f2318'],
        ];
  signs.forEach(([sx, sy, ch, bg], i) => {
    const sw = 64;
    const sh = 100;
    ctx.save();
    ctx.translate(sx, sy + Math.sin(t * 1.2 + i + (side === 'left' ? 0 : 2)) * 5);
    // rod
    ctx.fillStyle = '#1c120c';
    ctx.fillRect(-sw / 2 - 8, -8, sw + 16, 9);
    // cloth with gold border & tassel
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(-sw / 2, 0, sw, sh, 3);
    ctx.fill();
    ctx.strokeStyle = 'rgba(236,197,128,0.74)';
    ctx.lineWidth = 4;
    ctx.strokeRect(-sw / 2 + 5, 5, sw - 10, sh - 10);
    ctx.font = font(50, 700, FONT.brush);
    ctx.fillStyle = '#f2d696';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(ch, 0, sh / 2 + 4);
    ctx.strokeStyle = C.vermilionBright;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-sw / 2 + 10, sh);
    ctx.lineTo(-sw / 2 + 12 + Math.sin(t * 2 + i) * 3, sh + 20);
    ctx.moveTo(sw / 2 - 10, sh);
    ctx.lineTo(sw / 2 - 12 + Math.sin(t * 2 + i) * 3, sh + 20);
    ctx.stroke();
    ctx.restore();
  });
  // lanterns hanging from the floor beams
  const lanternPos: Array<[number, number]> =
    side === 'left'
      ? [[ox + 150, 250], [ox + 500, 262], [ox + 250, 690], [ox + 650, 676], [ox + 96, 962]]
      : [[ox + 610, 262], [ox + 250, 250], [ox + 520, 690], [ox + 110, 676], [ox + 664, 962]];
  lanternPos.forEach(([lx, ly], i) => hangingLantern(ctx, lx, ly, 1.0, t, i + (side === 'left' ? 0 : 5)));
  // railing along one floor with tiny silhouette patrons
  const ry = 452 + (side === 'left' ? 0 : 2);
  ctx.fillStyle = '#1b110b';
  ctx.fillRect(ox + 14, ry, width - 28, 10);
  ctx.fillRect(ox + 14, ry + 44, width - 28, 8);
  ctx.strokeStyle = 'rgba(226,186,120,0.34)';
  ctx.lineWidth = 3;
  for (let k = 0; k < 15; k++) {
    const bx = ox + 26 + k * 50;
    ctx.beginPath();
    ctx.moveTo(bx, ry + 8);
    ctx.lineTo(bx, ry + 46);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bx, ry + 14);
    ctx.quadraticCurveTo(bx + 25, ry + 22, bx + 50, ry + 14);
    ctx.stroke();
  }
  ctx.restore();
}

function entryScene(ctx: CanvasRenderingContext2D, t: number, alpha: number): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  fullGradient(ctx, [
    [0, '#163f68'],
    [0.3, '#4a82a8'],
    [0.54, '#b4cfd4'],
    [0.7, '#f1d2a0'],
    [0.8, '#c79766'],
    [1, '#593a25'],
  ]);
  glow(ctx, 1460, 280, 460, '#ffe2ab', 0.46);
  ctx.fillStyle = 'rgba(255,243,214,0.92)';
  ctx.beginPath();
  ctx.arc(1460, 280, 56, 0, TAU);
  ctx.fill();
  cloudBand(ctx, 120, 300, 600, 90, '#f2e5cf', 0.24, 3);
  cloudBand(ctx, 820, 226, 560, 82, '#f2e5cf', 0.2, 8);
  farBirds(ctx, t, 420, 310, 1.0, 5, 'rgba(30,48,65,0.45)');
  inkMountains(ctx, {
    baseY: 762,
    x0: -40,
    x1: 1960,
    layers: [
      { height: 380, color: 'rgba(62,94,110,0.6)', roughness: 0.85, peaks: 6, seed: 5 },
      { height: 240, color: 'rgba(42,70,86,0.76)', roughness: 0.7, peaks: 5, seed: 11 },
    ],
  });
  cloudBand(ctx, 120, 640, 760, 104, '#e5ece6', 0.32, 4);
  cloudBand(ctx, 1020, 690, 820, 112, '#e5ece6', 0.28, 9);

  // ===== town gate in the middle distance =====
  const gateX = 960;
  ctx.save();
  ctx.translate(gateX, 760);
  // lingering mist behind the gate
  glow(ctx, 0, -130, 460, '#f7e0b6', 0.24);
  // wall wings with crenellations & brick work
  const wallG = ctx.createLinearGradient(0, -132, 0, 0);
  wallG.addColorStop(0, '#6f7f7e');
  wallG.addColorStop(0.55, '#526160');
  wallG.addColorStop(1, '#2f3a39');
  ctx.fillStyle = wallG;
  ctx.fillRect(-480, -132, 960, 132);
  for (let i = 0; i < 15; i++) {
    ctx.fillStyle = '#6f7f7e';
    ctx.fillRect(-476 + i * 66, -150, 40, 22);
    ctx.fillStyle = 'rgba(30,42,42,0.4)';
    ctx.fillRect(-476 + i * 66, -132, 40, 5);
  }
  // brick lines & stains
  ctx.strokeStyle = 'rgba(20,30,30,0.28)';
  ctx.lineWidth = 2;
  for (let r = 0; r < 5; r++) {
    const yy = -118 + r * 26;
    ctx.beginPath();
    ctx.moveTo(-480, yy);
    ctx.lineTo(480, yy);
    for (let c = 0; c < 14; c++) {
      const xx = -466 + c * 70 + (r % 2) * 35;
      if (Math.abs(xx) < 118 && yy > -124) continue;
      ctx.moveTo(xx, yy);
      ctx.lineTo(xx, yy + 26);
    }
    ctx.stroke();
  }
  // moss / rain stains
  ctx.fillStyle = 'rgba(34,62,52,0.26)';
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.ellipse(-430 + i * 108 + (i % 3) * 14, -128, 18, 44 + (i % 4) * 14, 0.05, 0, TAU);
    ctx.fill();
  }
  // gate opening (deep arch) with warm inner glow
  glow(ctx, 0, -54, 150, '#ffb65e', 0.34);
  ctx.fillStyle = '#10171a';
  ctx.beginPath();
  ctx.moveTo(-96, 0);
  ctx.lineTo(-90, -106);
  ctx.quadraticCurveTo(0, -150, 90, -106);
  ctx.lineTo(96, 0);
  ctx.closePath();
  ctx.fill();
  // half-open red doors with gold studs
  for (const sd of [-1, 1]) {
    ctx.fillStyle = linear(ctx, sd * 90, 0, sd * 40, 0, [[0, '#5a1c14'], [1, '#8d2f1f']]);
    ctx.beginPath();
    ctx.moveTo(sd * 90, -6);
    ctx.lineTo(sd * 86, -100);
    ctx.quadraticCurveTo(sd * 66, -126, sd * 40, -132);
    ctx.lineTo(sd * 36, -6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(246,208,132,0.8)';
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 2; c++) {
        ctx.beginPath();
        ctx.arc(sd * (46 + c * 18), -30 - r * 24, 3.4, 0, TAU);
        ctx.fill();
      }
    }
    // door ring
    ctx.strokeStyle = rgba(C.goldBright, 0.85);
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.arc(sd * 46, -66, 8, 0, TAU);
    ctx.stroke();
  }
  // warm light spilling out of the doorway
  ctx.fillStyle = linear(ctx, 0, -40, 0, 26, [
    [0, 'rgba(255,186,96,0)'],
    [1, 'rgba(255,186,96,0.28)'],
  ]);
  ctx.beginPath();
  ctx.moveTo(-36, -6);
  ctx.lineTo(36, -6);
  ctx.lineTo(110, 32);
  ctx.lineTo(-110, 32);
  ctx.closePath();
  ctx.fill();
  // stone steps
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i % 2 ? '#3c4a48' : '#465654';
    ctx.fillRect(-150 - i * 22, 6 + i * 11, 300 + i * 44, 7);
    ctx.fillStyle = 'rgba(236,224,196,0.16)';
    ctx.fillRect(-150 - i * 22, 6 + i * 11, 300 + i * 44, 2);
  }
  // brackets under the eaves
  ctx.fillStyle = '#1d2b2e';
  ctx.fillRect(-296, -140, 592, 24);
  for (let i = -10; i <= 10; i++) {
    ctx.fillStyle = i % 2 ? '#2f4044' : '#1a2629';
    ctx.fillRect(i * 28 - 8, -138, 16, 20);
    ctx.fillStyle = 'rgba(230,200,140,0.4)';
    ctx.fillRect(i * 28 - 8, -138, 16, 3.4);
  }
  // lower roof: deep teal tiles with a muted ridge
  roof(ctx, 0, -136, 700, 134, '#162326', { ridge: '#25383d', tiles: true, curve: 0.34 });
  // upper storey with warm lattice windows
  ctx.fillStyle = '#1b292c';
  ctx.fillRect(-196, -246, 392, 76);
  for (let i = 0; i < 7; i++) {
    const wx = -168 + i * 49;
    glow(ctx, wx, -208, 30, '#ffbc66', 0.3);
    ctx.fillStyle = 'rgba(240,184,98,0.86)';
    ctx.beginPath();
    ctx.roundRect(wx - 12, -228, 24, 40, 9);
    ctx.fill();
    ctx.strokeStyle = 'rgba(30,16,10,0.7)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(wx, -226);
    ctx.lineTo(wx, -190);
    ctx.moveTo(wx - 12, -208);
    ctx.lineTo(wx + 12, -208);
    ctx.stroke();
  }
  // upper roof with a slim gilded ridge
  roof(ctx, 0, -240, 430, 100, '#18282b', { ridge: '#c9a565', tiles: true, curve: 0.32 });
  // plaque 江湖: dark lacquer + gold frame + brush characters
  ctx.save();
  ctx.translate(0, -126);
  ctx.fillStyle = 'rgba(8,6,5,0.45)';
  ctx.beginPath();
  ctx.roundRect(-134, -24, 276, 82, 6);
  ctx.fill();
  ctx.fillStyle = linear(ctx, 0, -30, 0, 52, [[0, '#43201a'], [1, '#1e0e0b']]);
  ctx.beginPath();
  ctx.roundRect(-134, -30, 268, 82, 5);
  ctx.fill();
  ctx.strokeStyle = '#dcb573';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(-134, -30, 268, 82, 5);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(246,224,176,0.35)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(-125, -21, 250, 64, 3);
  ctx.stroke();
  ctx.font = font(50, 700, FONT.brush);
  ctx.fillStyle = '#f7dc9a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  tracked(ctx, '江湖', 0, 15, 30, { align: 'center' });
  ctx.restore();
  // lanterns flanking the gate
  for (const sd of [-1, 1]) {
    const sw = Math.sin(t * 1.4 + sd) * 0.05;
    ctx.save();
    ctx.translate(sd * 250, -128);
    ctx.rotate(sw);
    glow(ctx, 0, 36, 84, '#ffb45c', 0.5);
    ctx.strokeStyle = '#1a120c';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 14);
    ctx.stroke();
    ctx.fillStyle = linear(ctx, -15, 0, 15, 0, [[0, '#ffd489'], [0.5, '#ec9f48'], [1, '#ad5a26']]);
    ctx.beginPath();
    ctx.ellipse(0, 36, 18, 25, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#6f2a1b';
    ctx.fillRect(-11, 11, 22, 5);
    ctx.fillRect(-11, 57, 22, 5);
    ctx.strokeStyle = '#c23d2c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 62);
    ctx.lineTo(sw * 60, 86);
    ctx.stroke();
    ctx.restore();
  }
  // red banners hanging on the wall wings
  for (const sd of [-1, 1]) {
    for (let k = 0; k < 2; k++) {
      const bx = sd * (330 + k * 86);
      const sway = Math.sin(t * 2 + k + sd) * 6;
      ctx.fillStyle = sd > 0 ? 'rgba(150,44,32,0.9)' : 'rgba(132,38,30,0.9)';
      ctx.beginPath();
      ctx.moveTo(bx - 16, -132);
      ctx.lineTo(bx + 16, -132);
      ctx.lineTo(bx + 18 + sway * 0.4, -22);
      ctx.lineTo(bx + sway, -10);
      ctx.lineTo(bx - 18 + sway * 0.4, -22);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(240,200,128,0.6)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(bx - 14, -128);
      ctx.lineTo(bx - 16 + sway * 0.4, -26);
      ctx.moveTo(bx + 14, -128);
      ctx.lineTo(bx + 16 + sway * 0.4, -26);
      ctx.stroke();
    }
  }
  ctx.restore();

  // ===== road leading to the gate =====
  ctx.fillStyle = linear(ctx, 0, 760, 0, 1080, [
    [0, '#b58d62'],
    [0.42, '#7b5a3e'],
    [1, '#2a1b12'],
  ]);
  ctx.beginPath();
  ctx.moveTo(742, 760);
  ctx.lineTo(1178, 760);
  ctx.lineTo(1620, 1080);
  ctx.lineTo(300, 1080);
  ctx.closePath();
  ctx.fill();
  // paving slabs & wheel ruts converging toward the gate
  ctx.strokeStyle = 'rgba(38,24,14,0.34)';
  ctx.lineWidth = 3;
  for (const k of [0.14, 0.36, 0.62, 0.86]) {
    ctx.beginPath();
    ctx.moveTo(lerp(960, 300, k), 760 + k * 320);
    ctx.lineTo(lerp(960, 1620, k), 760 + k * 320);
    ctx.stroke();
  }
  for (const sd of [-1, 1]) {
    ctx.strokeStyle = 'rgba(255,224,170,0.22)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(960 + sd * 70, 760);
    ctx.lineTo(960 + sd * 360, 1080);
    ctx.stroke();
  }
  // road-edge stones
  for (let i = 0; i < 6; i++) {
    const k = i / 5;
    for (const sd of [-1, 1]) {
      const sx = 960 + sd * lerp(250, 620, k);
      const sy = lerp(770, 1060, k);
      const sr = lerp(8, 22, k);
      ctx.fillStyle = 'rgba(52,38,26,0.8)';
      ctx.beginPath();
      ctx.ellipse(sx, sy, sr, sr * 0.5, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = 'rgba(240,206,150,0.24)';
      ctx.beginPath();
      ctx.ellipse(sx - sr * 0.2, sy - sr * 0.2, sr * 0.6, sr * 0.24, 0, 0, TAU);
      ctx.fill();
    }
  }

  // ===== Guo Jing on Xiao Hong Ma, arriving =====
  const close = ease.inOutCubic(clamp((t - 63.05) / 2.05));
  const rideX = lerp(720, 668, ease.outCubic(clamp((t - 62.6) / 2.6)));
  // dust puffs behind hooves
  for (let i = 0; i < 7; i++) {
    const ph = ((t * 0.8 + rand(5, i)) % 1 + 1) % 1;
    glow(ctx, rideX + 150 + ph * 200, 880 + Math.sin(i) * 14, 46 + ph * 30, '#e8cda0', (1 - ph) * 0.2);
  }
  horseAndRider(ctx, rideX, 884 - close * 20, 0.94 - close * 0.08, t, {
    color: '#8b2f21',
    rim: '#ffe2aa',
    phase: 0.2,
    bundle: true,
    flip: true,
  });

  // ===== the town / Jianghu closing in from both sides =====
  facadeSide(ctx, t, 'left', close);
  facadeSide(ctx, t, 'right', close);

  if (close > 0.001) {
    // roof / beam pressing down from above with tiles, a gilded ridge & hanging lanterns
    ctx.save();
    const topH = close * 250;
    ctx.fillStyle = '#0e0907';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(1920, 0);
    ctx.lineTo(1920, topH * 0.62);
    ctx.quadraticCurveTo(1560, topH, 1160, topH * 0.8);
    ctx.quadraticCurveTo(960, topH * 1.08, 760, topH * 0.8);
    ctx.quadraticCurveTo(360, topH, 0, topH * 0.62);
    ctx.closePath();
    ctx.fill();
    // eave shadow band
    ctx.strokeStyle = 'rgba(0,0,0,0.55)';
    ctx.lineWidth = 20;
    ctx.beginPath();
    ctx.moveTo(0, topH * 0.62 - 8);
    ctx.quadraticCurveTo(360, topH - 8, 760, topH * 0.8 - 8);
    ctx.quadraticCurveTo(960, topH * 1.08 - 8, 1160, topH * 0.8 - 8);
    ctx.quadraticCurveTo(1560, topH - 8, 1920, topH * 0.62 - 8);
    ctx.stroke();
    // tile ribs
    ctx.strokeStyle = 'rgba(224,186,116,0.26)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 17; i++) {
      const bx = 60 + i * 116;
      const ey = topH * (0.66 + 0.3 * Math.sin(((i + 0.5) / 17) * Math.PI));
      ctx.beginPath();
      ctx.moveTo(bx, 0);
      ctx.lineTo(bx - 10, ey);
      ctx.stroke();
    }
    // eave edge highlight + gold ridge trim
    ctx.strokeStyle = 'rgba(206,170,104,0.6)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, topH * 0.62);
    ctx.quadraticCurveTo(360, topH, 760, topH * 0.8);
    ctx.quadraticCurveTo(960, topH * 1.08, 1160, topH * 0.8);
    ctx.quadraticCurveTo(1560, topH, 1920, topH * 0.62);
    ctx.stroke();
    // lanterns hanging from the eave (only once the roof has actually pressed down)
    for (const [lx, k] of [[330, 0.8], [620, 0.9], [1300, 0.9], [1590, 0.8]] as Array<[number, number]>) {
      const ly = topH * k + 34;
      if (close > 0.42 && ly < 230) {
        ctx.strokeStyle = 'rgba(20,12,8,0.8)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(lx, topH * k);
        ctx.lineTo(lx, ly - 10);
        ctx.stroke();
        glow(ctx, lx, ly, 84, '#ffb35b', 0.42);
        ctx.fillStyle = '#d24d31';
        ctx.beginPath();
        ctx.ellipse(lx, ly, 20, 27, 0, 0, TAU);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,226,160,0.72)';
        ctx.beginPath();
        ctx.ellipse(lx - 4, ly - 2, 8, 14, 0, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#6f2a1b';
        ctx.fillRect(lx - 11, ly - 31, 22, 5);
        ctx.fillRect(lx - 11, ly + 24, 22, 5);
      }
    }
    ctx.restore();

    // crowd below, gathering around the newcomer
    crowd(ctx, {
      x0: 500,
      x1: 1420,
      yBase: 1074,
      count: 22,
      seed: 23,
      color: '#130d0b',
      alpha: close * 0.86,
      minH: 120,
      maxH: 190,
      t,
      bob: 2.6,
      arms: 0.14,
      hats: 0.3,
      lanterns: 0.16,
      rim: '#eeb96f',
      rimAlpha: 0.28,
    });
  }
  // dark edge shadows
  ctx.fillStyle = radial(ctx, 960, 540, 340, 960, 560, 1250, [
    [0, 'rgba(0,0,0,0)'],
    [0.72, 'rgba(2,4,8,0.18)'],
    [1, 'rgba(2,4,8,0.72)'],
  ]);
  ctx.fillRect(0, 0, 1920, 1080);
  ctx.restore();
}

// ---------------------------------------------------------------------------
// P2: tavern — heroes clinking empty cups
// ---------------------------------------------------------------------------
function drawHero(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, idx: number, t: number, flip = false): void {
  const raise = 0.5 + 0.5 * Math.sin(t * (3.2 + (idx % 3) * 0.35) + idx * 1.9);
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  ctx.scale(s, s);
  const g = ctx.createLinearGradient(-80, -220, 70, 20);
  g.addColorStop(0, '#3b2417');
  g.addColorStop(0.5, '#27170f');
  g.addColorStop(1, '#110b09');
  // torso
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-78, 120);
  ctx.quadraticCurveTo(-88, 10, -66, -88);
  ctx.quadraticCurveTo(-42, -126, 0, -130);
  ctx.quadraticCurveTo(46, -124, 68, -86);
  ctx.quadraticCurveTo(86, -4, 82, 120);
  ctx.closePath();
  ctx.fill();
  // collar crossing
  ctx.strokeStyle = 'rgba(228,196,146,0.25)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-28, -122);
  ctx.quadraticCurveTo(-8, -80, 28, -50);
  ctx.moveTo(34, -122);
  ctx.quadraticCurveTo(12, -82, -6, -58);
  ctx.stroke();
  // head variants
  const hy = -168;
  ctx.fillStyle = '#2c1c13';
  ctx.beginPath();
  ctx.ellipse(0, hy, 36, 41, 0, 0, TAU);
  ctx.fill();
  // hair / hat / bald
  ctx.fillStyle = '#140d0a';
  if (idx % 3 === 0) {
    // official-style hat with wings
    ctx.beginPath();
    ctx.roundRect(-36, hy - 58, 72, 42, 8);
    ctx.fill();
    ctx.fillRect(-98, hy - 34, 50, 8);
    ctx.fillRect(48, hy - 34, 50, 8);
  } else if (idx % 3 === 1) {
    // topknot + cloth
    ctx.beginPath();
    ctx.arc(0, hy - 42, 19, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, hy - 28, 39, 18, 0, 0, TAU);
    ctx.fill();
  } else {
    // wide bamboo hat
    ctx.beginPath();
    ctx.moveTo(-82, hy - 24);
    ctx.quadraticCurveTo(0, hy - 86, 82, hy - 24);
    ctx.quadraticCurveTo(0, hy - 4, -82, hy - 24);
    ctx.closePath();
    ctx.fill();
  }
  // beard
  if (idx % 2 === 0) {
    ctx.beginPath();
    ctx.moveTo(-18, hy + 22);
    ctx.quadraticCurveTo(-6, hy + 70, 2, hy + 78);
    ctx.quadraticCurveTo(14, hy + 62, 20, hy + 22);
    ctx.closePath();
    ctx.fill();
  }
  // sword hilt over shoulder
  ctx.strokeStyle = '#3a2a1d';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(46, 20);
  ctx.lineTo(86, -142);
  ctx.stroke();
  ctx.strokeStyle = '#d4ab66';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(68, -100);
  ctx.lineTo(102, -90);
  ctx.stroke();
  // raised arm with cup
  const dir = flip ? -1 : 1;
  const sx = (idx % 2 === 0 ? 1 : -1) * 44;
  const shoulderX = sx;
  const shoulderY = -92;
  const handX = sx + (idx % 2 === 0 ? 1 : -1) * (24 + raise * 34) + dir * 30;
  const handY = -112 - raise * 78;
  ctx.strokeStyle = '#2a1a11';
  ctx.lineWidth = 34;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(shoulderX, shoulderY);
  ctx.quadraticCurveTo(shoulderX + (idx % 2 === 0 ? 1 : -1) * 62, shoulderY + 8, handX, handY);
  ctx.stroke();
  // sleeve cuff trim
  ctx.strokeStyle = 'rgba(232,196,133,0.35)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(handX - 14, handY + 12);
  ctx.lineTo(handX + 16, handY - 2);
  ctx.stroke();
  // hand
  ctx.fillStyle = '#b4855e';
  ctx.beginPath();
  ctx.ellipse(handX, handY - 6, 16, 13, 0.2, 0, TAU);
  ctx.fill();
  // cup
  glow(ctx, handX, handY - 32, 56, '#ffd07e', 0.42);
  ctx.fillStyle = idx % 2 ? '#e9c487' : '#bd7a42';
  ctx.beginPath();
  ctx.moveTo(handX - 19, handY - 46);
  ctx.lineTo(handX + 19, handY - 46);
  ctx.lineTo(handX + 12, handY - 10);
  ctx.lineTo(handX - 12, handY - 10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,244,206,0.76)';
  ctx.fillRect(handX - 19, handY - 46, 38, 5);
  // rim light (right side or left side)
  ctx.strokeStyle = 'rgba(255,182,96,0.58)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, hy, 37, -2.4, -0.5);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(40, -120);
  ctx.quadraticCurveTo(74, -94, 76, -34);
  ctx.stroke();
  ctx.restore();
}

function tavernScene(ctx: CanvasRenderingContext2D, t: number, alpha: number): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  fullGradient(ctx, [
    [0, '#120a07'],
    [0.32, '#2f180f'],
    [0.62, '#59301a'],
    [1, '#1b0e09'],
  ]);
  glow(ctx, 960, 520, 760, '#ffad5e', 0.22);

  // back wall lattice windows with cool night beyond
  for (const wx of [210, 760, 1310]) {
    const ww = wx === 760 ? 330 : 270;
    const wh = 300;
    ctx.fillStyle = '#0b1b28';
    ctx.fillRect(wx, 190, ww, wh);
    // moon glow outside
    glow(ctx, wx + ww * 0.65, 320, 150, '#b6d4ee', 0.32);
    ctx.strokeStyle = '#3b2113';
    ctx.lineWidth = 10;
    ctx.strokeRect(wx, 190, ww, wh);
    ctx.lineWidth = 6;
    for (let i = 1; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(wx + (i * ww) / 5, 190);
      ctx.lineTo(wx + (i * ww) / 5, 490);
      ctx.stroke();
    }
    for (let j = 1; j < 4; j++) {
      ctx.beginPath();
      ctx.moveTo(wx, 190 + (j * wh) / 4);
      ctx.lineTo(wx + ww, 190 + (j * wh) / 4);
      ctx.stroke();
    }
  }
  // wooden pillars left/right
  for (const px of [70, 1830]) {
    const pg = ctx.createLinearGradient(px - 30, 0, px + 30, 0);
    pg.addColorStop(0, '#1b0e09');
    pg.addColorStop(0.5, '#4e2a16');
    pg.addColorStop(1, '#190c08');
    ctx.fillStyle = pg;
    ctx.fillRect(px - 28, 0, 56, 1080);
  }
  // ceiling beams
  ctx.fillStyle = '#120906';
  ctx.fillRect(0, 0, 1920, 116);
  ctx.fillStyle = '#26130b';
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(0, 20 + i * 24, 1920, 9);
  }
  // beams across
  for (const bx of [330, 960, 1590]) {
    ctx.fillStyle = 'rgba(12,7,5,0.7)';
    ctx.fillRect(bx - 16, 0, 32, 200);
  }
  // signboard
  ctx.save();
  ctx.translate(960, 118);
  ctx.fillStyle = '#1d0e09';
  ctx.strokeStyle = '#c89a58';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(-150, -22, 300, 86, 4);
  ctx.fill();
  ctx.stroke();
  ctx.font = font(56, 700, FONT.brush);
  ctx.fillStyle = '#edc988';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  tracked(ctx, '聚贤楼', 0, 23, 24, { align: 'center' });
  ctx.restore();

  // hanging lanterns
  for (let i = 0; i < 5; i++) {
    const lx = 240 + i * 360;
    const ly = 200 + (i % 2) * 52 + Math.sin(t * 1.3 + i * 1.4) * 6;
    ctx.strokeStyle = '#1a0c07';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(lx, 116);
    ctx.lineTo(lx, ly - 34);
    ctx.stroke();
    glow(ctx, lx, ly, 150, '#ffad58', 0.44);
    ctx.fillStyle = '#e2a04b';
    ctx.beginPath();
    ctx.ellipse(lx, ly, 27, 38, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,240,196,0.72)';
    ctx.beginPath();
    ctx.ellipse(lx - 5, ly - 2, 10, 20, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#6f2a18';
    ctx.fillRect(lx - 16, ly - 42, 32, 8);
    ctx.fillRect(lx - 16, ly + 34, 32, 8);
    ctx.strokeStyle = '#a83a27';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(lx, ly + 42);
    ctx.quadraticCurveTo(lx + Math.sin(t * 1.9 + i) * 10, ly + 78, lx - 4, ly + 108);
    ctx.stroke();
  }

  // steam / smoke haze
  for (let i = 0; i < 3; i++) {
    cloudBand(ctx, 200 + i * 500, 510 + i * 20, 440, 70, '#e7be88', 0.08, 7 + i);
  }

  // heroes behind/around table
  drawHero(ctx, 384, 742, 1.18, 0, t, false);
  drawHero(ctx, 650, 632, 1.08, 1, t, false);
  drawHero(ctx, 960, 590, 1.12, 2, t, false);
  drawHero(ctx, 1278, 630, 1.06, 3, t, true);
  drawHero(ctx, 1548, 744, 1.17, 4, t, true);

  // big round table
  const tx = 960;
  const ty = 810;
  glow(ctx, tx, ty - 20, 560, '#ffb868', 0.18);
  ctx.fillStyle = '#1c0d08';
  ctx.beginPath();
  ctx.ellipse(tx, ty + 26, 486, 152, 0, 0, TAU);
  ctx.fill();
  const tableG = ctx.createLinearGradient(0, ty - 120, 0, ty + 150);
  tableG.addColorStop(0, '#87532c');
  tableG.addColorStop(0.46, '#5f371e');
  tableG.addColorStop(1, '#2a160e');
  ctx.fillStyle = tableG;
  ctx.beginPath();
  ctx.ellipse(tx, ty, 480, 143, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(245,206,142,0.3)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(tx, ty, 480, 143, 0, 0, TAU);
  ctx.stroke();
  // wood grain rings
  ctx.strokeStyle = 'rgba(34,18,10,0.24)';
  ctx.lineWidth = 3;
  for (let k = 1; k <= 3; k++) {
    ctx.beginPath();
    ctx.ellipse(tx, ty, 380 - k * 70, 108 - k * 19, 0, 0, TAU);
    ctx.stroke();
  }
  // dishes on table
  const dishes: Array<[number, number, number, string]> = [
    [tx - 180, ty - 12, 58, 'meat'],
    [tx + 20, ty - 34, 68, 'fish'],
    [tx + 196, ty - 10, 54, 'buns'],
    [tx - 44, ty + 34, 42, 'bowl'],
    [tx + 130, ty + 36, 40, 'bowl'],
    [tx - 300, ty + 8, 40, 'bowl'],
  ];
  for (const [dx, dy, r, kind] of dishes) {
    ctx.fillStyle = 'rgba(10,6,4,0.36)';
    ctx.beginPath();
    ctx.ellipse(dx + 6, dy + 10, r, r * 0.38, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#e8dcc5';
    ctx.beginPath();
    ctx.ellipse(dx, dy + 3, r, r * 0.36, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#c5b391';
    ctx.beginPath();
    ctx.ellipse(dx, dy, r * 0.8, r * 0.25, 0, 0, TAU);
    ctx.fill();
    if (kind === 'meat') {
      ctx.fillStyle = '#a4492b';
      for (let k = 0; k < 4; k++) {
        ctx.beginPath();
        ctx.ellipse(dx - 24 + k * 16, dy - 8 - (k % 2) * 5, 19, 11, -0.2, 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(255,202,140,0.5)';
      ctx.beginPath();
      ctx.ellipse(dx - 8, dy - 17, 27, 5, 0, 0, TAU);
      ctx.fill();
    } else if (kind === 'fish') {
      ctx.fillStyle = '#c96c3c';
      ctx.beginPath();
      ctx.ellipse(dx, dy - 10, 46, 15, 0.08, 0, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(dx + 38, dy - 12);
      ctx.lineTo(dx + 68, dy - 26);
      ctx.lineTo(dx + 60, dy - 4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#4f6b3d';
      ctx.beginPath();
      ctx.ellipse(dx - 14, dy - 12, 16, 6, -0.2, 0, TAU);
      ctx.fill();
    } else if (kind === 'buns') {
      ctx.fillStyle = '#f1e5cf';
      for (let k = 0; k < 4; k++) {
        ctx.beginPath();
        ctx.ellipse(dx - 22 + k * 15, dy - 8 - (k % 2) * 4, 17, 12, 0, 0, TAU);
        ctx.fill();
      }
    } else {
      // soup / wine bowl
      ctx.fillStyle = '#5b2d18';
      ctx.beginPath();
      ctx.ellipse(dx, dy - 4, r * 0.62, r * 0.22, 0, 0, TAU);
      ctx.fill();
    }
  }
  // wine pot at center
  const px = tx + 58;
  const py = ty - 96;
  glow(ctx, px, py, 90, '#ffbc68', 0.22);
  ctx.fillStyle = '#7e4b2c';
  ctx.beginPath();
  ctx.ellipse(px, py, 46, 38, 0, 0, TAU);
  ctx.fill();
  ctx.fillRect(px - 18, py - 54, 36, 24);
  ctx.fillStyle = '#c99a5e';
  ctx.beginPath();
  ctx.ellipse(px, py - 56, 24, 8, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#6b3f25';
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(px + 34, py - 18);
  ctx.quadraticCurveTo(px + 86, py - 30, px + 94, py - 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(px - 38, py - 12);
  ctx.quadraticCurveTo(px - 82, py - 2, px - 76, py + 34);
  ctx.stroke();

  // rising steam from the dishes (no stray loops; the table just breathes warmth)
  steam(ctx, tx - 180, ty - 22, 74, t, 3, 0.26, '#ffe2b4', 3);
  steam(ctx, tx + 20, ty - 44, 88, t + 1.3, 3, 0.3, '#ffe2b4', 5);
  steam(ctx, tx + 196, ty - 20, 66, t + 2.1, 2, 0.24, '#ffe2b4', 9);
  steam(ctx, px + 6, py - 58, 96, t + 0.6, 3, 0.26, '#ffe2b4', 13);

  // Guo Jing, seated in the foreground with his back to us
  ctx.save();
  ctx.translate(565, 1004);
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.beginPath();
  ctx.ellipse(10, 6, 180, 34, 0, 0, TAU);
  ctx.fill();
  // robe back
  const back = ctx.createLinearGradient(-130, -240, 150, 40);
  back.addColorStop(0, '#314253');
  back.addColorStop(0.5, '#1f2d3b');
  back.addColorStop(1, '#0b1118');
  ctx.fillStyle = back;
  ctx.beginPath();
  ctx.moveTo(-158, 30);
  ctx.bezierCurveTo(-170, -46, -134, -120, -78, -150);
  ctx.quadraticCurveTo(-22, -184, 34, -150);
  ctx.bezierCurveTo(98, -120, 140, -42, 154, 30);
  ctx.closePath();
  ctx.fill();
  // collar / cloth folds
  ctx.strokeStyle = 'rgba(228,213,184,0.26)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-28, -156);
  ctx.quadraticCurveTo(0, -126, 34, -150);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(6,9,12,0.4)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-84, -110);
  ctx.quadraticCurveTo(-104, -52, -96, 10);
  ctx.moveTo(76, -108);
  ctx.quadraticCurveTo(92, -54, 94, 12);
  ctx.stroke();
  // neck
  ctx.fillStyle = '#aa7f5c';
  ctx.beginPath();
  ctx.roundRect(-22, -194, 44, 44, 10);
  ctx.fill();
  // head
  ctx.fillStyle = '#171514';
  ctx.beginPath();
  ctx.ellipse(0, -224, 47, 51, 0, 0, TAU);
  ctx.fill();
  // topknot
  ctx.fillStyle = '#0c0c0e';
  ctx.beginPath();
  ctx.ellipse(2, -278, 22, 19, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(216,174,100,0.7)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-18, -268);
  ctx.quadraticCurveTo(2, -262, 22, -268);
  ctx.stroke();
  // ear
  ctx.fillStyle = '#b0825e';
  ctx.beginPath();
  ctx.ellipse(45, -224, 10, 15, 0.1, 0, TAU);
  ctx.fill();
  // small cup held in his right hand, hovering
  ctx.fillStyle = '#b4855e';
  ctx.beginPath();
  ctx.ellipse(-106, -58, 20, 16, -0.2, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#d8b77f';
  ctx.beginPath();
  ctx.moveTo(-128, -88);
  ctx.lineTo(-86, -88);
  ctx.lineTo(-94, -52);
  ctx.lineTo(-120, -52);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,243,210,0.7)';
  ctx.fillRect(-128, -88, 42, 5);
  // warm rim light on right side
  ctx.strokeStyle = 'rgba(255,181,96,0.55)';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(34, -150);
  ctx.bezierCurveTo(100, -120, 140, -42, 154, 26);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -224, 47, -1.2, 0.5);
  ctx.stroke();
  ctx.restore();

  // floating speech bubbles / motto words — kept in the clear band above the heroes' heads
  const phrases: Array<[string, number, number, number]> = [
    ['久仰', 478, 352, 0.0],
    ['幸会', 1448, 346, 0.5],
    ['海量', 214, 404, 1.1],
    ['客气', 1716, 398, 1.6],
    ['请请请', 800, 292, 2.1],
    ['哈哈哈', 1136, 300, 2.6],
    ['叨扰', 626, 380, 3.2],
  ];
  phrases.forEach(([txt, bx, by, ph], i) => {
    const cycle = (t * 0.55 + ph) % 3.2;
    const a = Math.sin(clamp(cycle / 2.4) * Math.PI);
    if (a <= 0.02) return;
    const yy = by - cycle * 11;
    const xx = bx + Math.sin(t * 1.2 + i) * 9;
    ctx.save();
    ctx.globalAlpha = a * 0.86;
    ctx.font = font(i === 4 ? 33 : 35, 400, FONT.brush);
    const tw = ctx.measureText(txt).width;
    const bw = tw + 46;
    // soft shadow
    ctx.fillStyle = 'rgba(8,4,3,0.4)';
    ctx.beginPath();
    ctx.roundRect(xx - bw / 2 + 4, yy - 31 + 5, bw, 54, 25);
    ctx.fill();
    // bubble with warm translucent fill and gold rim
    ctx.fillStyle = linear(ctx, 0, yy - 34, 0, yy + 22, [
      [0, 'rgba(46,26,15,0.86)'],
      [1, 'rgba(20,10,7,0.82)'],
    ]);
    ctx.beginPath();
    ctx.roundRect(xx - bw / 2, yy - 36, bw, 54, 25);
    ctx.fill();
    ctx.strokeStyle = 'rgba(245,214,160,0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();
    // little tail
    ctx.fillStyle = 'rgba(26,14,9,0.86)';
    ctx.beginPath();
    ctx.moveTo(xx - 9, yy + 16);
    ctx.lineTo(xx + 2, yy + 31);
    ctx.lineTo(xx + 11, yy + 16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f8e8c8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(txt, xx, yy - 8);
    ctx.restore();
  });

  // ambient gold dust
  dots(ctx, t, 42, 30, { x0: 120, x1: 1800, y0: 210, y1: 760, color: '#ffd08a', alpha: 0.34, minR: 0.7, maxR: 2.4, driftX: 5, driftY: -12, twinkle: 0.8 });
  // vignette
  ctx.fillStyle = radial(ctx, 960, 540, 360, 960, 560, 1240, [
    [0, 'rgba(0,0,0,0)'],
    [0.7, 'rgba(4,2,2,0.22)'],
    [1, 'rgba(4,2,2,0.78)'],
  ]);
  ctx.fillRect(0, 0, 1920, 1080);
  ctx.restore();
}

// ---------------------------------------------------------------------------
// P3: the edict outweighs the Nine Yin Manual
// ---------------------------------------------------------------------------
function edictScene(ctx: CanvasRenderingContext2D, t: number, alpha: number): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  fullGradient(ctx, [
    [0, '#0d0507'],
    [0.34, '#240b0b'],
    [0.62, '#4a1711'],
    [0.82, '#30110d'],
    [1, '#110706'],
  ]);
  // distant court columns
  for (const px of [120, 470, 1450, 1800]) {
    const pg = ctx.createLinearGradient(px - 38, 0, px + 38, 0);
    pg.addColorStop(0, '#0d0606');
    pg.addColorStop(0.5, '#451713');
    pg.addColorStop(1, '#100707');
    ctx.fillStyle = pg;
    ctx.fillRect(px - 36, 0, 72, 1080);
    ctx.fillStyle = 'rgba(222,168,84,0.35)';
    ctx.fillRect(px - 42, 86, 84, 12);
    ctx.fillRect(px - 42, 420, 84, 12);
  }
  // warm haze
  const desc = ease.outCubic(clamp((t - 70.42) / 1.7)); // scroll descends
  glow(ctx, 1180, 380, 700, '#ffca6a', 0.2 + desc * 0.18);
  rays(ctx, 1180, desc * 300 + 80, 1250, 15, '#ffd98f', 0.1 * desc + 0.04, t * 0.09, 0.1, 7, 0.34);

  // floor
  ctx.fillStyle = linear(ctx, 0, 790, 0, 1080, [
    [0, '#37150f'],
    [0.5, '#1c0a08'],
    [1, '#0a0404'],
  ]);
  ctx.fillRect(0, 790, 1920, 290);
  // ornate floor pattern lines
  ctx.strokeStyle = 'rgba(227,178,101,0.1)';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 8; i++) {
    ctx.beginPath();
    ctx.moveTo(1180, 800);
    ctx.lineTo(-300 + i * 380, 1080);
    ctx.stroke();
  }

  // ghostly true/false seals behind the edict
  sealStamp(ctx, 742, 286, 136, '真', { rot: -0.08, alpha: 0.36 + 0.24 * Math.sin(t * 2.3), color: '#a03026', seed: 3, fontScale: 0.6 });
  sealStamp(ctx, 1628, 318, 136, '假', { rot: 0.06, alpha: 0.36 + 0.24 * Math.sin(t * 2.3 + Math.PI), color: '#a03026', seed: 6, fontScale: 0.6 });
  // ghostly columns of the decree floating in the dark between the manual and the scroll
  verticalText(ctx, '天下武功', 598, 286, 64, 20, 'rgba(240,202,132,0.24)', { font: font(64, 700, FONT.serif) });
  verticalText(ctx, '莫若歸順', 704, 286, 64, 20, 'rgba(240,202,132,0.16)', { font: font(64, 700, FONT.serif) });
  // faint enormous 詔 seal watermark in the centre
  ctx.save();
  ctx.translate(1000, 560);
  ctx.font = font(520, 700, FONT.brush);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(210,70,44,0.05)';
  ctx.fillText('詔', 0, 0);
  ctx.restore();

  // Nine Yin Manual on a low stand, lower left
  const dim = 1 - desc * 0.72;
  ctx.save();
  ctx.translate(356, 700);
  ctx.scale(1.22, 1.22);
  // pedestal
  ctx.fillStyle = '#160b09';
  ctx.beginPath();
  ctx.roundRect(-170, 78, 340, 34, 8);
  ctx.fill();
  ctx.fillStyle = '#28120e';
  ctx.fillRect(-120, 112, 240, 90);
  ctx.strokeStyle = 'rgba(222,173,94,0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-154, 80);
  ctx.lineTo(154, 80);
  ctx.stroke();
  // blue-white glow (fading as the edict descends)
  glow(ctx, 0, -8, 310, '#8cc9ef', (0.34 + 0.2 * dim) * (0.8 + 0.2 * Math.sin(t * 2)));
  glow(ctx, 0, -8, 150, '#d3ecf9', 0.26 * dim);
  // open book
  ctx.save();
  ctx.rotate(-0.08);
  // pages
  ctx.fillStyle = '#e5e6dd';
  ctx.beginPath();
  ctx.moveTo(-132, -6);
  ctx.quadraticCurveTo(-64, -42, 0, -18);
  ctx.quadraticCurveTo(64, -42, 132, -6);
  ctx.quadraticCurveTo(66, 28, 0, 14);
  ctx.quadraticCurveTo(-66, 28, -132, -6);
  ctx.closePath();
  ctx.fill();
  // page lines
  ctx.strokeStyle = 'rgba(40,52,62,0.35)';
  ctx.lineWidth = 2;
  for (let k = 0; k < 4; k++) {
    ctx.beginPath();
    ctx.moveTo(-106 + k * 5, -8 + k * 6);
    ctx.quadraticCurveTo(-58, -30 + k * 7, -14, -12 + k * 6);
    ctx.moveTo(14, -12 + k * 6);
    ctx.quadraticCurveTo(58, -30 + k * 7, 106 - k * 5, -8 + k * 6);
    ctx.stroke();
  }
  ctx.strokeStyle = '#5b6d79';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.lineTo(0, 14);
  ctx.stroke();
  // yin-yang emblem floating above book
  const yy = -118 + Math.sin(t * 1.8) * 6;
  glow(ctx, 0, yy, 98, '#bfe4fa', 0.5 * dim);
  ctx.fillStyle = 'rgba(230,244,252,0.92)';
  ctx.beginPath();
  ctx.arc(0, yy, 38, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#25465d';
  ctx.beginPath();
  ctx.arc(0, yy, 38, -Math.PI / 2, Math.PI / 2);
  ctx.arc(0, yy + 19, 19, Math.PI / 2, -Math.PI / 2, true);
  ctx.arc(0, yy - 19, 19, Math.PI / 2, -Math.PI / 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8f3f9';
  ctx.beginPath();
  ctx.arc(0, yy - 19, 6, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#25465d';
  ctx.beginPath();
  ctx.arc(0, yy + 19, 6, 0, TAU);
  ctx.fill();
  // title text
  ctx.font = font(38, 700, FONT.serif);
  ctx.fillStyle = `rgba(236,244,248,${0.9 * dim})`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  tracked(ctx, '九阴真经', 0, 78, 10, { align: 'center' });
  ctx.restore();
  ctx.restore();
  // blue motes fading
  dots(ctx, t, 55, 18, { x0: 180, x1: 560, y0: 520, y1: 850, color: '#bfe4fa', alpha: 0.42 * dim, minR: 0.8, maxR: 2.6, driftY: -18, twinkle: 0.9 });

  // The great edict scroll, unrolling from above
  const scX = 1190;
  const scW = 540;
  const maxH = 730;
  const scH = Math.max(0, maxH * desc);
  const scY = 62;
  if (scH > 4) {
    // heavy shadow
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(scX - scW / 2 + 18, scY + 20, scW, scH);
    // scroll paper
    const paper = ctx.createLinearGradient(scX - scW / 2, 0, scX + scW / 2, 0);
    paper.addColorStop(0, '#8a5c2f');
    paper.addColorStop(0.08, '#e5c37e');
    paper.addColorStop(0.2, '#f2dca8');
    paper.addColorStop(0.55, '#f7e6bc');
    paper.addColorStop(0.86, '#e7c481');
    paper.addColorStop(1, '#7d5129');
    ctx.fillStyle = paper;
    ctx.fillRect(scX - scW / 2, scY, scW, scH);
    // top/bottom rollers
    ctx.fillStyle = '#5e3214';
    ctx.beginPath();
    ctx.roundRect(scX - scW / 2 - 34, scY - 12, scW + 68, 26, 12);
    ctx.fill();
    ctx.fillStyle = '#d5a24e';
    ctx.beginPath();
    ctx.roundRect(scX - scW / 2 - 34, scY - 8, scW + 68, 8, 4);
    ctx.fill();
    ctx.fillStyle = '#4e2710';
    ctx.beginPath();
    ctx.roundRect(scX - scW / 2 - 34, scY + scH - 14, scW + 68, 28, 12);
    ctx.fill();
    ctx.fillStyle = '#e0b05b';
    ctx.beginPath();
    ctx.roundRect(scX - scW / 2 - 34, scY + scH - 10, scW + 68, 8, 4);
    ctx.fill();
    // roller finials
    ctx.fillStyle = '#a42e23';
    for (const fx of [scX - scW / 2 - 40, scX + scW / 2 + 40]) {
      ctx.beginPath();
      ctx.arc(fx, scY, 17, 0, TAU);
      ctx.arc(fx, scY + scH, 17, 0, TAU);
      ctx.fill();
    }
    // jade & gold end caps + red tassels swaying from the lower roller
    for (const fx of [scX - scW / 2 - 40, scX + scW / 2 + 40]) {
      ctx.fillStyle = C.goldBright;
      ctx.beginPath();
      ctx.arc(fx - 12, scY + scH, 8, 0, TAU);
      ctx.fill();
      const sw = Math.sin(t * 1.6 + fx) * 10;
      ctx.strokeStyle = '#b3352a';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(fx, scY + scH + 14);
      ctx.quadraticCurveTo(fx + sw * 0.4, scY + scH + 56, fx + sw, scY + scH + 96);
      ctx.moveTo(fx + 5, scY + scH + 14);
      ctx.quadraticCurveTo(fx + 6 + sw * 0.5, scY + scH + 56, fx + 7 + sw, scY + scH + 90);
      ctx.stroke();
      ctx.fillStyle = C.goldBright;
      ctx.beginPath();
      ctx.arc(fx + 2, scY + scH + 18, 7, 0, TAU);
      ctx.fill();
    }
    // inner border
    ctx.strokeStyle = 'rgba(147,45,29,0.72)';
    ctx.lineWidth = 5;
    ctx.strokeRect(scX - scW / 2 + 30, scY + 30, scW - 60, scH - 60);
    ctx.strokeStyle = 'rgba(147,45,29,0.36)';
    ctx.lineWidth = 2;
    ctx.strokeRect(scX - scW / 2 + 42, scY + 42, scW - 84, scH - 84);
    // gold corner fretwork (回纹) on the inner frame
    ctx.strokeStyle = 'rgba(188,126,48,0.7)';
    ctx.lineWidth = 3.4;
    for (const [cxs, cys, dx, dy] of [
      [scX - scW / 2 + 48, scY + 48, 1, 1],
      [scX + scW / 2 - 48, scY + 48, -1, 1],
      [scX - scW / 2 + 48, scY + scH - 48, 1, -1],
      [scX + scW / 2 - 48, scY + scH - 48, -1, -1],
    ] as Array<[number, number, number, number]>) {
      ctx.beginPath();
      ctx.moveTo(cxs + dx * 44, cys);
      ctx.lineTo(cxs, cys);
      ctx.lineTo(cxs, cys + dy * 44);
      ctx.moveTo(cxs + dx * 22, cys + dy * 12);
      ctx.lineTo(cxs + dx * 12, cys + dy * 12);
      ctx.lineTo(cxs + dx * 12, cys + dy * 22);
      ctx.stroke();
    }
    // top title band inside the scroll
    if (scH > 150) {
      ctx.fillStyle = 'rgba(178,52,34,0.1)';
      ctx.fillRect(scX - scW / 2 + 44, scY + 44, scW - 88, 44);
      ctx.fillStyle = 'rgba(240,214,160,0.2)';
      ctx.fillRect(scX - scW / 2 + 44, scY + 44, scW - 88, 44);
    }
    // hidden content clipped by height
    ctx.save();
    ctx.beginPath();
    ctx.rect(scX - scW / 2, scY + 20, scW, scH - 36);
    ctx.clip();
    // dragon / cloud pattern watermark
    ctx.strokeStyle = 'rgba(182,115,41,0.3)';
    ctx.lineWidth = 4;
    for (let k = 0; k < 4; k++) {
      ctx.beginPath();
      ctx.arc(scX - 160 + k * 104, scY + 140 + (k % 2) * 330, 64, 0.2, Math.PI * 1.5);
      ctx.stroke();
    }
    // columns of decree text
    ctx.fillStyle = 'rgba(70,28,18,0.86)';
    ctx.font = font(38, 700, FONT.serif);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const cols = ['奉天承運', '皇帝詔曰', '天下武功', '莫若歸順', '欽此'];
    cols.forEach((col, ci) => {
      const cx = scX + 152 - ci * 74;
      const chars = Array.from(col);
      chars.forEach((ch, i) => {
        const cy = scY + 114 + i * 56;
        if (cy < scY + scH - 40) {
          ctx.fillStyle = ci === 2 ? 'rgba(133,36,27,0.92)' : 'rgba(74,31,19,0.88)';
          ctx.fillText(ch, cx, cy);
        }
      });
    });
    // large seal 詔
    if (scH > 420) {
      ctx.save();
      ctx.translate(scX + 106, scY + scH - 142);
      ctx.rotate(-0.04);
      sealStamp(ctx, 0, 0, 116, '詔', { alpha: 0.92, color: '#a22e23', seed: 9, fontScale: 0.62 });
      ctx.restore();
    }
    ctx.restore();
    // gold light spill
    ctx.fillStyle = linear(ctx, scX - scW / 2 - 160, 0, scX - scW / 2, 0, [
      [0, 'rgba(255,205,112,0)'],
      [1, 'rgba(255,205,112,0.42)'],
    ]);
    ctx.fillRect(scX - scW / 2 - 160, scY + 20, 160, scH - 40);
    ctx.fillStyle = linear(ctx, scX + scW / 2, 0, scX + scW / 2 + 160, 0, [
      [0, 'rgba(255,205,112,0.42)'],
      [1, 'rgba(255,205,112,0)'],
    ]);
    ctx.fillRect(scX + scW / 2, scY + 20, 160, scH - 40);
  }
  // shadowy hands holding the rollers from above
  ctx.fillStyle = '#090404';
  for (const hx of [scX - scW / 2 - 30, scX + scW / 2 + 30]) {
    ctx.beginPath();
    ctx.ellipse(hx, scY - 16, 24, 15, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#090404';
    ctx.lineWidth = 26;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(hx, scY - 22);
    ctx.quadraticCurveTo(hx + (hx < scX ? -50 : 50), 20, hx + (hx < scX ? -90 : 90), -20);
    ctx.stroke();
  }
  // court silhouettes watching
  crowd(ctx, {
    x0: 600,
    x1: 1760,
    yBase: 998,
    count: 16,
    seed: 88,
    color: '#080405',
    alpha: 0.82,
    minH: 130,
    maxH: 190,
    bow: 0.3,
    hats: 0.62,
    t,
    bob: 1.2,
    rim: '#eab86d',
    rimAlpha: 0.24,
  });
  // heavy golden dust descending with the scroll
  dots(ctx, t, 65, 44, { x0: 820, x1: 1600, y0: 80, y1: 840, color: '#ffdc93', alpha: 0.4, minR: 0.8, maxR: 3, driftY: 22, driftX: 6, twinkle: 0.7 });

  // red silk beginning to stream across frame (transition to marriage contest)
  const silkA = smoothstep(73.65, 74.1, t);
  if (silkA > 0.01) {
    ctx.save();
    ctx.globalAlpha = silkA;
    for (let k = 0; k < 3; k++) {
      ctx.strokeStyle = k === 1 ? '#f05b3d' : '#c33b2d';
      ctx.lineWidth = 30 - k * 6;
      ctx.lineCap = 'round';
      const p = clamp((t - 73.65) / 0.62);
      ctx.beginPath();
      ctx.moveTo(-60, 250 + k * 240);
      ctx.bezierCurveTo(400, 80 + k * 290, 800 + p * 260, 620 - k * 140, 1600 + p * 300, 420 + k * 120);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,203,130,0.5)';
      ctx.lineWidth = 5;
      ctx.stroke();
    }
    ctx.restore();
  }
  // vignette
  ctx.fillStyle = radial(ctx, 1000, 520, 360, 1000, 540, 1260, [
    [0, 'rgba(0,0,0,0)'],
    [0.68, 'rgba(5,2,3,0.24)'],
    [1, 'rgba(5,2,3,0.82)'],
  ]);
  ctx.fillRect(0, 0, 1920, 1080);
  ctx.restore();
}

// ---------------------------------------------------------------------------
// P4: 比武招亲 — all martial arts broken by one move of marriage
// ---------------------------------------------------------------------------
function drawWeapon(ctx: CanvasRenderingContext2D, kind: number, x: number, y: number, ang: number, len: number, color: string, alpha: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.globalAlpha *= alpha;
  ctx.lineCap = 'round';
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  if (kind === 0) {
    // straight sword
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-len * 0.5, 0);
    ctx.lineTo(len * 0.5, 0);
    ctx.stroke();
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(-len * 0.5, -20);
    ctx.lineTo(-len * 0.5, 20);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-len * 0.5 - 18, 0, 9, 0, TAU);
    ctx.fill();
  } else if (kind === 1) {
    // saber
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(-len * 0.5, 0);
    ctx.quadraticCurveTo(0, -26, len * 0.52, -6);
    ctx.stroke();
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(-len * 0.5 + 12, 0);
    ctx.lineTo(-len * 0.5 + 18, 24);
    ctx.stroke();
  } else if (kind === 2) {
    // spear
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-len * 0.52, 0);
    ctx.lineTo(len * 0.42, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(len * 0.6, 0);
    ctx.lineTo(len * 0.38, -14);
    ctx.lineTo(len * 0.41, 0);
    ctx.lineTo(len * 0.38, 14);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#b53228';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(len * 0.36, 0);
    ctx.quadraticCurveTo(len * 0.28, 24, len * 0.24, 34);
    ctx.stroke();
  } else if (kind === 3) {
    // staff
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(-len * 0.52, 0);
    ctx.lineTo(len * 0.52, 0);
    ctx.stroke();
    ctx.strokeStyle = '#d7ad63';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-len * 0.52, 0);
    ctx.lineTo(-len * 0.36, 0);
    ctx.moveTo(len * 0.36, 0);
    ctx.lineTo(len * 0.52, 0);
    ctx.stroke();
  } else if (kind === 4) {
    // folding fan
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-len * 0.42, 0);
    ctx.arc(-len * 0.42, 0, len * 0.72, -0.62, 0.62);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(80,40,20,0.5)';
    ctx.lineWidth = 3;
    for (let k = -2; k <= 2; k++) {
      ctx.beginPath();
      ctx.moveTo(-len * 0.42, 0);
      ctx.lineTo(-len * 0.42 + Math.cos(k * 0.28) * len * 0.7, Math.sin(k * 0.28) * len * 0.7);
      ctx.stroke();
    }
  } else {
    // twin hooks / daggers
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-len * 0.4, -14);
    ctx.lineTo(len * 0.42, -14);
    ctx.moveTo(-len * 0.4, 14);
    ctx.lineTo(len * 0.42, 14);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(len * 0.46, -4, 17, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-len * 0.44, 4, 17, Math.PI / 2, Math.PI * 1.5);
    ctx.stroke();
  }
  ctx.restore();
}

function contestScene(ctx: CanvasRenderingContext2D, t: number, alpha: number): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  fullGradient(ctx, [
    [0, '#1c0507'],
    [0.28, '#4e0e0e'],
    [0.58, '#8e1f16'],
    [0.8, '#b53a22'],
    [1, '#39100d'],
  ]);
  // huge warm disc backdrop
  glow(ctx, 960, 480, 760, '#ffc265', 0.32);
  ctx.fillStyle = radial(ctx, 960, 480, 60, 960, 480, 460, [
    [0, 'rgba(255,211,130,0.28)'],
    [0.62, 'rgba(211,70,41,0.24)'],
    [1, 'rgba(80,12,10,0)'],
  ]);
  ctx.fillRect(0, 0, 1920, 1080);

  // pavilion pillars
  for (const px of [96, 420, 1500, 1824]) {
    const pg = ctx.createLinearGradient(px - 26, 0, px + 26, 0);
    pg.addColorStop(0, '#27080a');
    pg.addColorStop(0.48, '#7d1d17');
    pg.addColorStop(0.66, '#a62f1f');
    pg.addColorStop(1, '#220709');
    ctx.fillStyle = pg;
    ctx.fillRect(px - 25, 0, 50, 1080);
    ctx.fillStyle = '#d9ac62';
    ctx.fillRect(px - 32, 86, 64, 20);
    ctx.fillRect(px - 32, 760, 64, 20);
  }
  // drapes at top
  ctx.fillStyle = '#3a0a0c';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(-60 + i * 530, 0);
    ctx.lineTo(420 + i * 530, 0);
    ctx.quadraticCurveTo(250 + i * 530, 150, -60 + i * 530, 130);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(240,193,111,0.36)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-60 + i * 530, 130);
    ctx.quadraticCurveTo(250 + i * 530, 150, 420 + i * 530, 0);
    ctx.stroke();
  }
  // hanging lanterns
  for (let i = 0; i < 6; i++) {
    const lx = 150 + i * 324;
    const ly = 130 + (i % 2) * 26 + Math.sin(t * 1.5 + i) * 5;
    ctx.strokeStyle = '#1c0707';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(lx, 0);
    ctx.lineTo(lx, ly - 30);
    ctx.stroke();
    glow(ctx, lx, ly, 110, '#ffb356', 0.44);
    ctx.fillStyle = '#e0923e';
    ctx.beginPath();
    ctx.ellipse(lx, ly, 22, 32, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,237,186,0.7)';
    ctx.beginPath();
    ctx.ellipse(lx - 4, ly, 8, 16, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#6d2214';
    ctx.fillRect(lx - 13, ly - 35, 26, 6);
    ctx.fillRect(lx - 13, ly + 29, 26, 6);
  }

  // title plaque 比武招亲
  ctx.save();
  ctx.translate(960, 166);
  ctx.fillStyle = 'rgba(24,6,6,0.86)';
  ctx.strokeStyle = '#e2b86b';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(-330, -58, 660, 116, 5);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(226,184,107,0.38)';
  ctx.lineWidth = 2;
  ctx.strokeRect(-314, -44, 628, 88);
  ctx.font = font(80, 700, FONT.brush);
  ctx.fillStyle = '#f8dfad';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  tracked(ctx, '比武招亲', 0, 4, 22, { align: 'center' });
  // corner ornaments
  ctx.fillStyle = '#b5372a';
  ctx.beginPath();
  ctx.arc(-346, 0, 13, 0, TAU);
  ctx.arc(346, 0, 13, 0, TAU);
  ctx.fill();
  ctx.restore();

  // crowd in the background, sides
  crowd(ctx, { x0: 160, x1: 700, yBase: 892, count: 13, seed: 31, color: '#220909', alpha: 0.86, minH: 130, maxH: 200, arms: 0.25, hats: 0.3, t, bob: 2.2, lanterns: 0.16, rim: '#f3b36b', rimAlpha: 0.22 });
  crowd(ctx, { x0: 1220, x1: 1780, yBase: 892, count: 13, seed: 37, color: '#220909', alpha: 0.86, minH: 130, maxH: 200, arms: 0.25, hats: 0.3, t, bob: 2.2, lanterns: 0.16, rim: '#f3b36b', rimAlpha: 0.22 });

  // rotating mandala of weapons
  const cx = 960;
  const cy = 486;
  const spin = t * (1.1 + 0.45 * smoothstep(74.8, 75.6, t));
  const wrapP = smoothstep(75.45, 76.25, t); // red silk tangles the weapons
  for (let ring = 0; ring < 2; ring++) {
    const count = ring === 0 ? 6 : 8;
    const rad = ring === 0 ? 310 : 235;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * TAU + spin * (ring === 0 ? 1 : -1.25) + ring * 0.4;
      const squeeze = 1 - wrapP * 0.35;
      const wx = cx + Math.cos(ang) * rad * squeeze;
      const wy = cy + Math.sin(ang) * rad * 0.56 * squeeze;
      // orbit line
      ctx.strokeStyle = 'rgba(255,224,169,0.13)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rad * squeeze, rad * 0.56 * squeeze, 0, 0, TAU);
      ctx.stroke();
      const wAng = ang + Math.PI / 2 + Math.sin(t * 3 + i) * 0.2;
      drawWeapon(ctx, (i + ring * 2) % 6, wx, wy, wAng, ring === 0 ? 176 : 138, ring === 0 ? '#f4e7ce' : '#e9c785', 0.84 * (1 - wrapP * 0.94));
    }
  }
  // motion arcs
  ctx.save();
  ctx.globalAlpha = 0.3 * (1 - wrapP * 0.95);
  ctx.strokeStyle = '#ffe7b8';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (let k = 0; k < 3; k++) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, 330 - k * 34, 186 - k * 16, k * 0.7 + spin * 0.25, 0.2, 1.6);
    ctx.stroke();
  }
  ctx.restore();

  // gold 囍 appears as the marriage motif
  const xiA = smoothstep(76.45, 77.0, t);
  if (xiA > 0.01) {
    ctx.save();
    ctx.globalAlpha = xiA * 0.92;
    const sc = lerp(1.35, 1, ease.outCubic(clamp((t - 76.45) / 0.5)));
    ctx.translate(cx, cy - 84);
    ctx.scale(sc, sc);
    glow(ctx, 0, 0, 430, '#ffd27d', 0.46);
    rays(ctx, 0, 0, 800, 18, '#ffe4a8', 0.14, t * 0.2, 0.1, 9, 0.32);
    ctx.font = font(400, 900, FONT.serif);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(30,6,6,0.55)';
    ctx.fillText('囍', 12, 16);
    ctx.fillStyle = linear(ctx, 0, -220, 0, 220, [
      [0, '#fff0c2'],
      [0.45, '#f2c768'],
      [1, '#b87c2e'],
    ]);
    ctx.fillText('囍', 0, 0);
    ctx.strokeStyle = 'rgba(255,243,208,0.34)';
    ctx.lineWidth = 3;
    ctx.strokeText('囍', 0, 0);
    ctx.restore();
  }

  // Mu Nianci (red-clad martial maiden) — uses the graceful figure with a crimson palette
  const brideA = smoothstep(76.25, 76.8, t);
  ctx.save();
  // red veil drops over her after the 'marriage'
  huangRong(ctx, 790, 932, 1.24, {
    color: '#b13a2c',
    color2: '#5a1516',
    rim: '#ffd796',
    rimAlpha: 0.85,
    t,
    phase: 0.4,
    flip: true,
    hairFlow: 1.2,
  });
  if (brideA > 0.01) {
    ctx.save();
    ctx.globalAlpha = brideA;
    // bridal veil: a translucent red gauze draped from the coronet to the shoulders (the gown stays opaque below)
    const sway = Math.sin(t * 1.7) * 6;
    ctx.fillStyle = linear(ctx, 0, 548, 0, 790, [
      [0, 'rgba(196,48,36,0.86)'],
      [0.55, 'rgba(172,38,30,0.72)'],
      [1, 'rgba(142,28,24,0.6)'],
    ]);
    ctx.beginPath();
    ctx.moveTo(790 - 74, 566);
    ctx.bezierCurveTo(790 - 132, 620 + sway * 0.3, 790 - 126, 706, 790 - 148 + sway, 786);
    ctx.quadraticCurveTo(790 - 70, 806, 790, 792);
    ctx.quadraticCurveTo(790 + 74, 806, 790 + 118 + sway * 0.6, 786);
    ctx.bezierCurveTo(790 + 104, 706, 790 + 100, 620 + sway * 0.2, 790 + 52, 566);
    ctx.quadraticCurveTo(790 - 10, 536, 790 - 74, 566);
    ctx.closePath();
    ctx.fill();
    // gauze weave lines
    ctx.strokeStyle = 'rgba(255,184,140,0.2)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      const xx = 790 - 70 + i * 36;
      ctx.beginPath();
      ctx.moveTo(xx, 580);
      ctx.quadraticCurveTo(xx - 12 + i * 5, 680, xx - 18 + i * 8 + sway * 0.6, 788);
      ctx.stroke();
    }
    // gold hem + embroidered roundels
    ctx.strokeStyle = rgba(C.goldBright, 0.88);
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(790 - 148 + sway, 786);
    ctx.quadraticCurveTo(790 - 70, 804, 790, 790);
    ctx.quadraticCurveTo(790 + 74, 804, 790 + 118 + sway * 0.6, 786);
    ctx.stroke();
    ctx.strokeStyle = rgba(C.goldPale, 0.72);
    ctx.lineWidth = 2.4;
    for (const [dx, dy] of [[-82, 716], [-44, 760], [0, 744], [46, 762], [84, 718]] as Array<[number, number]>) {
      ctx.beginPath();
      ctx.arc(790 + dx + sway * 0.4, dy, 11, 0, TAU);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(790 + dx + sway * 0.4, dy, 4.5, 0, TAU);
      ctx.stroke();
      for (let k = 0; k < 4; k++) {
        const a2 = (k / 4) * TAU + 0.6;
        ctx.beginPath();
        ctx.arc(790 + dx + sway * 0.4 + Math.cos(a2) * 11, dy + Math.sin(a2) * 11, 2.6, 0, TAU);
        ctx.stroke();
      }
    }
    // phoenix coronet resting over the veil
    ctx.save();
    ctx.translate(790, 560);
    ctx.fillStyle = C.goldDark;
    ctx.beginPath();
    ctx.roundRect(-58, -14, 116, 18, 6);
    ctx.fill();
    ctx.fillStyle = linear(ctx, 0, -64, 0, 4, [[0, '#fff0bd'], [0.5, '#e2b356'], [1, '#96622a']]);
    ctx.beginPath();
    ctx.moveTo(-54, 2);
    ctx.quadraticCurveTo(-58, -30, -44, -44);
    ctx.quadraticCurveTo(-30, -30, -22, -8);
    ctx.quadraticCurveTo(-18, -46, 0, -58);
    ctx.quadraticCurveTo(18, -46, 22, -8);
    ctx.quadraticCurveTo(30, -30, 44, -44);
    ctx.quadraticCurveTo(58, -30, 54, 2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = rgba(C.goldPale, 0.9);
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-54, 2);
    ctx.quadraticCurveTo(-58, -30, -44, -44);
    ctx.quadraticCurveTo(-30, -30, -22, -8);
    ctx.quadraticCurveTo(-18, -46, 0, -58);
    ctx.quadraticCurveTo(18, -46, 22, -8);
    ctx.quadraticCurveTo(30, -30, 44, -44);
    ctx.quadraticCurveTo(58, -30, 54, 2);
    ctx.stroke();
    // gems and pearls
    ctx.fillStyle = C.vermilionBright;
    ctx.beginPath();
    ctx.arc(0, -12, 7, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#8cc7b5';
    ctx.beginPath();
    ctx.arc(-32, -8, 4.6, 0, TAU);
    ctx.arc(32, -8, 4.6, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#fff6dc';
    for (const [px, py] of [[-44, -46], [0, -60], [44, -46], [-20, -30], [20, -30]] as Array<[number, number]>) {
      ctx.beginPath();
      ctx.arc(px, py, 4, 0, TAU);
      ctx.fill();
    }
    // bead tassels hanging beside the cheeks
    ctx.strokeStyle = C.goldBright;
    ctx.lineWidth = 2.4;
    for (const sd of [-1, 1]) {
      const sw = Math.sin(t * 1.8 + sd) * 4;
      ctx.beginPath();
      ctx.moveTo(sd * 58, 2);
      ctx.quadraticCurveTo(sd * 66 + sw * 0.5, 36, sd * 60 + sw, 70);
      ctx.stroke();
      ctx.fillStyle = C.vermilionBright;
      ctx.beginPath();
      ctx.arc(sd * 60 + sw, 76, 5, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#fff6dc';
      ctx.beginPath();
      ctx.arc(sd * 62 + sw * 0.6, 46, 3.4, 0, TAU);
      ctx.arc(sd * 61 + sw * 0.8, 60, 3, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
    ctx.restore();
  }
  ctx.restore();

  // Yang Kang enters with a golden fan sweep
  const enterP = ease.outCubic(clamp((t - 75.25) / 0.72));
  const yx = lerp(1640, 1160, enterP);
  const sweepA = smoothstep(75.55, 75.9, t);
  if (sweepA > 0.01) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = (1 - smoothstep(76.35, 76.85, t)) * 0.9;
    const rr = 380 + (t - 75.55) * 520;
    ctx.strokeStyle = 'rgba(255,224,152,0.86)';
    ctx.lineWidth = 18;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(1160, 560, rr, Math.PI * 0.6, Math.PI * 1.42);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,247,224,0.92)';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.restore();
  }
  if (enterP > 0.001) {
    halo(ctx, 1160, 616, 230, '#ffd483', 0.42 * enterP, t, true);
    yangKang(ctx, yx, 934, 1.36, {
      t,
      phase: 0.9,
      fan: true,
      crown: true,
      rim: '#fff2c4',
      rimAlpha: 0.9,
      alpha: enterP,
    });
  }

  // red silk ribbons flying across the pavilion, now settling around the couple
  const silkA = smoothstep(75.45, 75.9, t);
  const settle = ease.inOutCubic(clamp((t - 76.05) / 0.95));
  const flutter = (seed: number) => Math.sin(t * 2.3 + seed) * 12;
  if (silkA > 0.01) {
    ctx.save();
    ctx.globalAlpha = silkA;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // --- background streamers crossing behind the 囍 (slimmer and fading as the knot takes over)
    const bgA = 1 - settle * 0.72;
    const streamers: Array<[number, number, number, number, number, number, number]> = [
      [-60, 330, 420, 120, 900, 520, 15],
      [1980, 300, 1540, 100, 1060, 560, 13],
      [-80, 700, 380, 520, 760, 760, 12],
    ];
    streamers.forEach(([sx, sy, c1x, c1y, c2x, c2y, w], k) => {
      const p = ease.outCubic(clamp((t - 75.45 - k * 0.07) / 1.0));
      const ex = cx + (k % 2 === 0 ? -1 : 1) * (250 - 110 * settle);
      const ey = cy + (k < 2 ? -20 : 86) + flutter(k) * 0.5;
      // shade stroke, body, highlight
      ctx.globalAlpha = silkA * bgA;
      const drawPartial = (col: string, lineW: number, ox: number, oy: number) => {
        ctx.strokeStyle = col;
        ctx.lineWidth = lineW;
        ctx.beginPath();
        const n = 26;
        for (let i = 0; i <= n; i++) {
          const u = (i / n) * p;
          const q = 1 - u;
          const xx = q * q * q * sx + 3 * q * q * u * c1x + 3 * q * u * u * c2x + u * u * u * ex;
          const yy = q * q * q * sy + 3 * q * q * u * c1y + 3 * q * u * u * c2y + u * u * u * ey;
          if (i === 0) ctx.moveTo(xx + ox, yy + oy);
          else ctx.lineTo(xx + ox, yy + oy);
        }
        ctx.stroke();
      };
      drawPartial('rgba(60,10,10,0.5)', w + 4, 3, 5);
      drawPartial(k % 2 ? '#d94a34' : '#b9342a', w, 0, 0);
      drawPartial('rgba(255,206,146,0.5)', Math.max(2.5, w * 0.2), -1.5, -2.5);
    });

    // --- wedding sash: two ribbons sweep in and tie the couple's hands together
    const knotX = 992 + Math.sin(t * 2.0) * 3;
    const knotY = 716 + Math.sin(t * 1.6) * 2.5;
    const sashA = smoothstep(76.0, 76.6, t);
    if (sashA > 0.01) {
      ctx.globalAlpha = silkA * sashA;
      // helper: thick satin ribbon with darker edge, lighter body, bright highlight
      const satin = (path: () => void, w: number, light = '#e0523a', body = '#c2362b', dark = '#7c1c1a') => {
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = dark;
        ctx.lineWidth = w + 6;
        path();
        ctx.stroke();
        ctx.strokeStyle = body;
        ctx.lineWidth = w;
        path();
        ctx.stroke();
        ctx.strokeStyle = light;
        ctx.lineWidth = Math.max(3, w * 0.34);
        path();
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,228,186,0.55)';
        ctx.lineWidth = Math.max(1.6, w * 0.1);
        ctx.save();
        ctx.translate(-w * 0.16, -w * 0.16);
        path();
        ctx.stroke();
        ctx.restore();
      };
      const sw1 = flutter(1);
      const sw2 = flutter(2.4);
      // left ribbon: from the upper left, dipping under the 囍, into the knot
      satin(() => {
        ctx.beginPath();
        ctx.moveTo(-70, 420 + sw1 * 0.4);
        ctx.bezierCurveTo(240, 260, 520 + sw1, 640, knotX, knotY);
      }, 24);
      // right ribbon: from the upper right, sweeping down into the knot
      satin(() => {
        ctx.beginPath();
        ctx.moveTo(1990, 400 + sw2 * 0.4);
        ctx.bezierCurveTo(1680, 250, 1400 + sw2, 640, knotX, knotY);
      }, 22, '#ea5a3e', '#c93b2d');
      // two tails falling from the knot, fluttering to the right
      const tailLen = 170 + settle * 130;
      satin(() => {
        ctx.beginPath();
        ctx.moveTo(knotX, knotY);
        ctx.bezierCurveTo(knotX - 24 + sw1 * 0.3, knotY + tailLen * 0.35, knotX + 30 + sw1, knotY + tailLen * 0.72, knotX - 10 + sw1 * 1.4, knotY + tailLen);
      }, 19);
      satin(() => {
        ctx.beginPath();
        ctx.moveTo(knotX, knotY);
        ctx.bezierCurveTo(knotX + 34 + sw2 * 0.3, knotY + tailLen * 0.32, knotX + 86 + sw2, knotY + tailLen * 0.68, knotX + 62 + sw2 * 1.3, knotY + tailLen * 0.96);
      }, 17, '#ea5a3e', '#c93b2d');

      // --- the bow itself at the wrists
      const kp = ease.outBack(clamp((t - 76.05) / 0.55));
      ctx.save();
      ctx.translate(knotX, knotY);
      ctx.rotate(-0.06);
      ctx.scale(kp, kp);
      glow(ctx, 0, 0, 100, '#ffd27d', 0.36);
      // two loops
      for (const sd of [-1, 1]) {
        ctx.fillStyle = '#c2362b';
        ctx.beginPath();
        ctx.ellipse(sd * 48, -6, 50, 28, sd * -0.22, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = '#7c1c1a';
        ctx.lineWidth = 6;
        ctx.stroke();
        ctx.strokeStyle = '#e35a40';
        ctx.lineWidth = 415 - 400;
        ctx.beginPath();
        ctx.ellipse(sd * 48, -6, 42, 21, sd * -0.22, 0, TAU);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,218,170,0.5)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(sd * 48, -8, 34, 15, sd * -0.22, Math.PI * 1.05, Math.PI * 1.9);
        ctx.stroke();
      }
      // centre knot
      ctx.fillStyle = '#a52a23';
      ctx.beginPath();
      ctx.ellipse(0, 0, 24, 20, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#7c1c1a';
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.strokeStyle = '#ffcf88';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(0, 0, 16, 13, 0, 0, TAU);
      ctx.stroke();
      ctx.fillStyle = '#ffe2a8';
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, TAU);
      ctx.fill();
      ctx.restore();
      // tiny gold sparkles around the bow
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * TAU + t * 0.3;
        const rr = 64 + Math.sin(t * 3 + i) * 14 + settle * 22;
        const tw = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * 4 + i * 1.7));
        glow(ctx, knotX + Math.cos(a) * rr * 1.5, knotY + Math.sin(a) * rr * 0.8, 12, '#ffe2a8', 0.5 * tw * sashA);
      }
    }
    ctx.restore();
  }

  // Guo Jing watching from the left edge, fists clenched
  ctx.save();
  ctx.translate(172, 990);
  const tremble = Math.sin(t * 28) * 1.2;
  ctx.translate(tremble, 0);
  guoJing(ctx, 0, 0, 1.05, {
    color: '#263444',
    color2: '#0e151d',
    rim: '#ffbf78',
    rimAlpha: 0.78,
    cloak: false,
    t,
    phase: 0.5,
    flip: true,
  });
  ctx.restore();

  // falling red/gold confetti and petals
  for (let i = 0; i < 40; i++) {
    const ph = (t * (0.16 + rand(51, i) * 0.24) + rand(52, i)) % 1;
    const px = rand(53, i) * 1920 + Math.sin(t * 1.1 + i) * 26;
    const py = ph * 920 - 20;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(t * (0.5 + rand(54, i)) + i);
    ctx.globalAlpha = 0.3 + rand(55, i) * 0.55;
    ctx.fillStyle = i % 3 === 0 ? '#f4d287' : i % 3 === 1 ? '#c73e2e' : '#f2b9a4';
    ctx.beginPath();
    ctx.ellipse(0, 0, 8 + rand(56, i) * 8, 3.5 + rand(57, i) * 3, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  // vignette
  ctx.fillStyle = radial(ctx, 960, 500, 380, 960, 520, 1260, [
    [0, 'rgba(0,0,0,0)'],
    [0.68, 'rgba(10,3,3,0.22)'],
    [1, 'rgba(10,3,3,0.82)'],
  ]);
  ctx.fillRect(0, 0, 1920, 1080);
  ctx.restore();
}

export function drawJianghu(f: Frame, t: number): void {
  const ctx = f.ctx;
  fillAll(ctx, '#05070b');
  // P1: 62.596–66.70
  if (t < 66.9) {
    const out = smoothstep(66.45, 66.86, t);
    entryScene(ctx, t, 1 - out);
  }
  // P2: 66.70–70.27
  if (t > 66.4 && t < 70.5) {
    const a = smoothstep(66.45, 66.86, t) * (1 - smoothstep(70.04, 70.4, t));
    tavernScene(ctx, t, a);
  }
  // P3: 70.27–74.14
  if (t > 70.0 && t < 74.4) {
    const a = smoothstep(70.04, 70.4, t) * (1 - smoothstep(73.92, 74.24, t));
    edictScene(ctx, t, a);
  }
  // P4: 74.14–77.978
  if (t > 73.9) {
    const a = smoothstep(73.92, 74.24, t);
    contestScene(ctx, t, a);
  }
}
