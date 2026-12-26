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
} from '../art/common';
import { guoJing, horseAndRider, huangRong, yangKang, farBirds } from '../art/figures';

// ---------------------------------------------------------------------------
// P1: entering Jianghu — the sky closes in
// ---------------------------------------------------------------------------
function entryScene(ctx: CanvasRenderingContext2D, t: number, alpha: number): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  fullGradient(ctx, [
    [0, '#1b436b'],
    [0.32, '#4e84a9'],
    [0.56, '#b9d1d5'],
    [0.72, '#f3d4a2'],
    [0.82, '#c99a68'],
    [1, '#593a25'],
  ]);
  glow(ctx, 1480, 290, 420, '#ffe2ab', 0.46);
  ctx.fillStyle = 'rgba(255,243,214,0.9)';
  ctx.beginPath();
  ctx.arc(1480, 290, 54, 0, TAU);
  ctx.fill();
  cloudBand(ctx, 160, 300, 560, 88, '#f2e5cf', 0.24, 3);
  cloudBand(ctx, 860, 230, 520, 80, '#f2e5cf', 0.2, 8);
  inkMountains(ctx, {
    baseY: 760,
    layers: [
      { height: 360, color: 'rgba(60,91,108,0.55)', roughness: 0.85, peaks: 6, seed: 5 },
      { height: 220, color: 'rgba(45,72,87,0.7)', roughness: 0.7, peaks: 5, seed: 11 },
    ],
  });
  cloudBand(ctx, 200, 650, 700, 96, '#e5ece6', 0.28, 4);
  cloudBand(ctx, 1040, 690, 760, 104, '#e5ece6', 0.26, 9);
  farBirds(ctx, t, 420, 310, 1.0, 5, 'rgba(30,48,65,0.45)');

  // town gate in the middle distance
  const gateX = 960;
  ctx.save();
  ctx.translate(gateX, 760);
  // wall wings
  ctx.fillStyle = '#5e6e6e';
  ctx.fillRect(-380, -126, 760, 126);
  ctx.fillStyle = 'rgba(24,34,36,0.45)';
  for (let i = 0; i < 12; i++) {
    ctx.fillRect(-370 + i * 64, -118, 34, 16);
  }
  // gate opening
  ctx.fillStyle = '#131b1e';
  ctx.beginPath();
  ctx.moveTo(-92, 0);
  ctx.lineTo(-86, -106);
  ctx.quadraticCurveTo(0, -148, 86, -106);
  ctx.lineTo(92, 0);
  ctx.closePath();
  ctx.fill();
  roof(ctx, 0, -124, 680, 136, '#162326', { ridge: '#c6a465', tiles: true, curve: 0.34 });
  roof(ctx, 0, -226, 420, 100, '#18282b', { ridge: '#c6a465', tiles: true, curve: 0.32 });
  // plaque
  ctx.fillStyle = '#2a1410';
  ctx.strokeStyle = '#dcb573';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(-132, -160, 264, 78, 4);
  ctx.fill();
  ctx.stroke();
  ctx.font = font(48, 700, FONT.brush);
  ctx.fillStyle = '#f2d594';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  tracked(ctx, '江湖', 0, -120, 26, { align: 'center' });
  ctx.restore();
  // road leading to gate
  ctx.fillStyle = linear(ctx, 0, 760, 0, 1080, [
    [0, '#b78f64'],
    [0.5, '#77573c'],
    [1, '#2b1c13'],
  ]);
  ctx.beginPath();
  ctx.moveTo(760, 760);
  ctx.lineTo(1160, 760);
  ctx.lineTo(1640, 1080);
  ctx.lineTo(280, 1080);
  ctx.closePath();
  ctx.fill();

  // Guo Jing on Xiao Hong Ma, small, arriving
  const close = ease.inOutCubic(clamp((t - 63.05) / 2.05));
  const rideX = lerp(700, 650, ease.outCubic(clamp((t - 62.6) / 2.6)));
  ctx.save();
  ctx.translate(0, 0);
  horseAndRider(ctx, rideX, 884 - close * 20, 0.94 - close * 0.08, t, {
    color: '#8b2f21',
    rim: '#ffe2aa',
    phase: 0.2,
    bundle: true,
    flip: true,
  });
  ctx.restore();

  // walls of the town / Jianghu closing in from both sides
  if (close > 0.001) {
    const sideW = close * 690;
    // left facade
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, sideW, 1080);
    ctx.clip();
    ctx.fillStyle = linear(ctx, 0, 0, 700, 0, [
      [0, '#100c0b'],
      [0.55, '#2f1c13'],
      [1, '#5b351d'],
    ]);
    ctx.fillRect(0, 0, 760, 1080);
    // roofs / beams
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = 'rgba(8,6,5,0.5)';
      ctx.fillRect(0, 70 + i * 180, 760, 22);
    }
    // lattice windows with warm interior light
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 2; c++) {
        const wx = 70 + c * 300;
        const wy = 140 + r * 250;
        glow(ctx, wx + 100, wy + 80, 180, '#ffb45a', 0.2);
        ctx.fillStyle = '#1a100b';
        ctx.fillRect(wx, wy, 200, 142);
        ctx.strokeStyle = 'rgba(235,178,94,0.7)';
        ctx.lineWidth = 5;
        ctx.strokeRect(wx, wy, 200, 142);
        ctx.lineWidth = 3;
        for (let k = 1; k < 4; k++) {
          ctx.beginPath();
          ctx.moveTo(wx + (k * 200) / 4, wy);
          ctx.lineTo(wx + (k * 200) / 4, wy + 142);
          ctx.moveTo(wx, wy + (k * 142) / 4);
          ctx.lineTo(wx + 200, wy + (k * 142) / 4);
          ctx.stroke();
        }
        // window glow
        ctx.fillStyle = 'rgba(240,172,84,0.16)';
        ctx.fillRect(wx + 6, wy + 6, 188, 130);
      }
    }
    // hanging vertical signs
    const signs: Array<[number, number, string, string]> = [
      [540, 150, '酒', '#7f2318'],
      [590, 470, '侠', '#2a1410'],
      [420, 640, '茶', '#31453a'],
    ];
    signs.forEach(([sx, sy, ch, bg], i) => {
      const sw = 68;
      const sh = 104;
      ctx.save();
      ctx.translate(sx, sy + Math.sin(t * 1.2 + i) * 5);
      ctx.fillStyle = bg;
      ctx.strokeStyle = 'rgba(236,197,128,0.7)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(-sw / 2, 0, sw, sh, 3);
      ctx.fill();
      ctx.stroke();
      ctx.font = font(52, 700, FONT.brush);
      ctx.fillStyle = '#f2d696';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(ch, 0, sh / 2 + 3);
      ctx.restore();
    });
    // lanterns
    for (let i = 0; i < 4; i++) {
      const lx = 120 + (i % 2) * 380;
      const ly = 330 + i * 170 + Math.sin(t * 1.4 + i) * 6;
      glow(ctx, lx, ly, 110, '#ffb35b', 0.42);
      ctx.fillStyle = '#cf492e';
      ctx.beginPath();
      ctx.ellipse(lx, ly, 23, 32, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,226,160,0.7)';
      ctx.beginPath();
      ctx.ellipse(lx - 4, ly, 8, 16, 0, 0, TAU);
      ctx.fill();
    }
    // right facade (mirror-ish)
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.rect(1920 - sideW, 0, sideW, 1080);
    ctx.clip();
    ctx.fillStyle = linear(ctx, 1920, 0, 1220, 0, [
      [0, '#100c0b'],
      [0.55, '#2f1c13'],
      [1, '#5b351d'],
    ]);
    ctx.fillRect(1160, 0, 760, 1080);
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = 'rgba(8,6,5,0.5)';
      ctx.fillRect(1160, 70 + i * 180, 760, 22);
    }
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 2; c++) {
        const wx = 1850 - 300 - c * 300;
        const wy = 140 + r * 250;
        glow(ctx, wx + 100, wy + 80, 180, '#ffb45a', 0.2);
        ctx.fillStyle = '#1a100b';
        ctx.fillRect(wx, wy, 200, 142);
        ctx.strokeStyle = 'rgba(235,178,94,0.7)';
        ctx.lineWidth = 5;
        ctx.strokeRect(wx, wy, 200, 142);
        ctx.lineWidth = 3;
        for (let k = 1; k < 4; k++) {
          ctx.beginPath();
          ctx.moveTo(wx + (k * 200) / 4, wy);
          ctx.lineTo(wx + (k * 200) / 4, wy + 142);
          ctx.moveTo(wx, wy + (k * 142) / 4);
          ctx.lineTo(wx + 200, wy + (k * 142) / 4);
          ctx.stroke();
        }
        ctx.fillStyle = 'rgba(240,172,84,0.16)';
        ctx.fillRect(wx + 6, wy + 6, 188, 130);
      }
    }
    const signsR: Array<[number, number, string, string]> = [
      [1370, 180, '武', '#2a1410'],
      [1298, 500, '面', '#3b3320'],
      [1510, 610, '侠', '#7f2318'],
    ];
    signsR.forEach(([sx, sy, ch, bg], i) => {
      ctx.save();
      ctx.translate(sx, sy + Math.sin(t * 1.25 + i * 1.7) * 5);
      ctx.fillStyle = bg;
      ctx.strokeStyle = 'rgba(236,197,128,0.7)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(-34, 0, 68, 104, 3);
      ctx.fill();
      ctx.stroke();
      ctx.font = font(52, 700, FONT.brush);
      ctx.fillStyle = '#f2d696';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(ch, 0, 55);
      ctx.restore();
    });
    for (let i = 0; i < 4; i++) {
      const lx = 1800 - (i % 2) * 380;
      const ly = 360 + i * 160 + Math.sin(t * 1.3 + i) * 6;
      glow(ctx, lx, ly, 110, '#ffb35b', 0.42);
      ctx.fillStyle = '#cf492e';
      ctx.beginPath();
      ctx.ellipse(lx, ly, 23, 32, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,226,160,0.7)';
      ctx.beginPath();
      ctx.ellipse(lx - 4, ly, 8, 16, 0, 0, TAU);
      ctx.fill();
    }
    ctx.restore();

    // roof / beam pressing down from above
    ctx.save();
    ctx.fillStyle = '#0e0907';
    const topH = close * 240;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(1920, 0);
    ctx.lineTo(1920, topH * 0.6);
    ctx.quadraticCurveTo(1500, topH, 1100, topH * 0.84);
    ctx.quadraticCurveTo(960, topH * 1.05, 820, topH * 0.84);
    ctx.quadraticCurveTo(420, topH, 0, topH * 0.6);
    ctx.closePath();
    ctx.fill();
    // tile lines on eave
    ctx.strokeStyle = 'rgba(224,186,116,0.26)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 16; i++) {
      ctx.beginPath();
      ctx.moveTo(80 + i * 118, 0);
      ctx.lineTo(50 + i * 122, topH * 0.78);
      ctx.stroke();
    }
    ctx.restore();

    // crowd below, gathering around the newcomer
    crowd(ctx, {
      x0: 520,
      x1: 1400,
      yBase: 1070,
      count: 24,
      seed: 23,
      color: '#130d0b',
      alpha: close * 0.86,
      minH: 130,
      maxH: 200,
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
    [1, 'rgba(2,4,8,0.7)'],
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

  // wine pour arcs / clinks sparks
  for (let i = 0; i < 3; i++) {
    const ph = (t * 0.8 + i * 0.3) % 1;
    const ax = tx - 220 + i * 100;
    ctx.strokeStyle = rgba('#ffdca6', (1 - ph) * 0.55);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(px - 70, py + 30 - i * 14);
    ctx.quadraticCurveTo(px - 180 - i * 50, py + 4 - i * 20 - ph * 10, ax, ty - 12 + i * 10);
    ctx.stroke();
  }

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

  // floating speech bubbles / motto words
  const phrases: Array<[string, number, number, number]> = [
    ['久仰', 720, 410, 0.0],
    ['幸会', 1180, 380, 0.5],
    ['海量', 500, 480, 1.1],
    ['客气', 1460, 500, 1.6],
    ['请请请', 960, 370, 2.1],
    ['哈哈哈', 1320, 460, 2.6],
    ['叨扰', 840, 500, 3.2],
  ];
  phrases.forEach(([txt, bx, by, ph], i) => {
    const cycle = (t * 0.55 + ph) % 3.2;
    const a = Math.sin(clamp(cycle / 2.4) * Math.PI);
    if (a <= 0.02) return;
    const yy = by - cycle * 20;
    const xx = bx + Math.sin(t * 1.2 + i) * 12;
    ctx.save();
    ctx.globalAlpha = a * 0.72;
    ctx.font = font(i === 4 ? 34 : 36, 400, FONT.brush);
    const tw = ctx.measureText(txt).width;
    ctx.fillStyle = 'rgba(18,10,7,0.46)';
    ctx.beginPath();
    ctx.roundRect(xx - tw / 2 - 22, yy - 36, tw + 44, 54, 24);
    ctx.fill();
    ctx.strokeStyle = 'rgba(245,223,184,0.3)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#f4e3c3';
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
  sealStamp(ctx, 760, 260, 102, '真', { rot: -0.08, alpha: 0.26 + 0.22 * Math.sin(t * 2.3), color: '#a03026', seed: 3, fontScale: 0.58 });
  sealStamp(ctx, 1600, 320, 102, '假', { rot: 0.06, alpha: 0.26 + 0.22 * Math.sin(t * 2.3 + Math.PI), color: '#a03026', seed: 6, fontScale: 0.58 });

  // Nine Yin Manual on a low stand, lower left
  const dim = 1 - desc * 0.72;
  ctx.save();
  ctx.translate(366, 706);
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
    // inner border
    ctx.strokeStyle = 'rgba(147,45,29,0.72)';
    ctx.lineWidth = 5;
    ctx.strokeRect(scX - scW / 2 + 30, scY + 30, scW - 60, scH - 60);
    ctx.strokeStyle = 'rgba(147,45,29,0.36)';
    ctx.lineWidth = 2;
    ctx.strokeRect(scX - scW / 2 + 42, scY + 42, scW - 84, scH - 84);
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
      drawWeapon(ctx, (i + ring * 2) % 6, wx, wy, wAng, ring === 0 ? 176 : 138, ring === 0 ? '#f4e7ce' : '#e9c785', 0.84 * (1 - wrapP * 0.5));
    }
  }
  // motion arcs
  ctx.save();
  ctx.globalAlpha = 0.3 * (1 - wrapP * 0.6);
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
    ctx.translate(cx, cy + 12);
    ctx.scale(sc, sc);
    glow(ctx, 0, 0, 430, '#ffd27d', 0.46);
    rays(ctx, 0, 0, 800, 18, '#ffe4a8', 0.14, t * 0.2, 0.1, 9, 0.32);
    ctx.font = font(440, 900, FONT.serif);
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
    ctx.globalAlpha = brideA;
    // translucent red veil with gold edge
    ctx.fillStyle = 'rgba(188,45,34,0.82)';
    ctx.beginPath();
    ctx.moveTo(790 - 76, 932 - 372);
    ctx.bezierCurveTo(790 - 150, 932 - 230, 790 - 126, 932 - 90, 790 - 152, 932 - 20);
    ctx.lineTo(790 + 114, 932 - 20);
    ctx.bezierCurveTo(790 + 86, 932 - 120, 790 + 102, 932 - 240, 790 + 48, 932 - 366);
    ctx.quadraticCurveTo(790 - 14, 932 - 406, 790 - 76, 932 - 372);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,212,136,0.8)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(790 - 142, 932 - 34);
    ctx.lineTo(790 + 106, 932 - 34);
    ctx.stroke();
    // gold pattern dots
    ctx.fillStyle = 'rgba(255,217,145,0.7)';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(790 - 70 + i * 36, 932 - 300 + i * 42, 5, 0, TAU);
      ctx.fill();
    }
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

  // red silk ribbons flying and wrapping the scene
  const silkA = smoothstep(75.45, 75.9, t);
  if (silkA > 0.01) {
    ctx.save();
    ctx.globalAlpha = silkA;
    ctx.lineCap = 'round';
    const ribbons: Array<[number, number, number, number, number, number, number]> = [
      [-40, 232, 480, 70, 1420, 500, 24],
      [1960, 282, 1480, 96, 540, 640, 20],
      [-60, 810, 560, 570, 1340, 770, 26],
    ];
    ribbons.forEach(([sx, sy, c1x, c1y, c2x, c2y, w], k) => {
      const p = ease.outCubic(clamp((t - 75.45 - k * 0.07) / 0.95));
      const ex = cx + (k % 2 === 0 ? -1 : 1) * (180 - 70 * p);
      const ey = cy + (k < 2 ? -40 : 80);
      ctx.strokeStyle = k % 2 ? '#e54f38' : '#bd3028';
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.bezierCurveTo(lerp(sx, c1x, p), lerp(sy, c1y, p), lerp(sx, c2x, p), lerp(sy, c2y, p), lerp(sx, ex, p), lerp(sy, ey, p));
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,205,140,0.55)';
      ctx.lineWidth = 4;
      ctx.stroke();
    });
    // knot / bow at center on top
    if (t > 76.3) {
      const ka = smoothstep(76.3, 76.6, t);
      ctx.save();
      ctx.translate(960, 300);
      ctx.globalAlpha *= ka;
      ctx.fillStyle = '#d84330';
      ctx.beginPath();
      ctx.ellipse(-42, 0, 46, 26, -0.25, 0, TAU);
      ctx.ellipse(42, 0, 46, 26, 0.25, 0, TAU);
      ctx.arc(0, 0, 21, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,210,140,0.75)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(-42, 0, 39, 20, -0.25, 0, TAU);
      ctx.ellipse(42, 0, 39, 20, 0.25, 0, TAU);
      ctx.stroke();
      // ribbons hanging
      ctx.strokeStyle = '#c63a2d';
      ctx.lineWidth = 15;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-12, 16);
      ctx.quadraticCurveTo(-84, 92, -54, 176);
      ctx.moveTo(12, 18);
      ctx.quadraticCurveTo(92, 102, 56, 194);
      ctx.stroke();
      ctx.restore();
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
