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
  flame,
  roof,
  inkMountains,
} from '../art/common';
import { guoJing, drawBow, farBirds } from '../art/figures';
import { getHookState, giantChar, hookWords, stampBurst, type HookState } from '../art/lyrics';
import { dawnBattlefield, wallWalk, enemyHost } from './battleShared';

const ANCHOR_X = 1312;
const ANCHOR_Y = 986;
const ANCHOR_S = 1.46;

// ===========================================================================
// Pair 0 — 不提我天資平庸: the clumsy child in the sand
// ===========================================================================
function memoryMediocrity(ctx: CanvasRenderingContext2D, t: number): void {
  fullGradient(ctx, [
    [0, '#030c1a'],
    [0.3, '#0a223d'],
    [0.56, '#173b58'],
    [0.76, '#4c4a47'],
    [0.86, '#2d241d'],
    [1, '#0e0a08'],
  ]);
  stars(ctx, t, 17, 150, 500, 0.82);
  // crescent moon
  glow(ctx, 1580, 188, 230, '#c0d9f0', 0.28);
  ctx.fillStyle = 'rgba(236,242,240,0.86)';
  ctx.beginPath();
  ctx.arc(1580, 188, 44, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(5,15,29,0.94)';
  ctx.beginPath();
  ctx.arc(1600, 174, 40, 0, TAU);
  ctx.fill();
  cloudBand(ctx, 140, 270, 600, 86, '#9ebbd4', 0.16, 4);
  cloudBand(ctx, 860, 230, 560, 84, '#9ebbd4', 0.12, 9);
  // five bright stars overhead, as if the Five Greats were watching
  for (let i = 0; i < 5; i++) {
    const sx = 690 + i * 144;
    const sy = 130 + Math.sin(i * 1.9) * 34;
    glow(ctx, sx, sy, 46, '#ffe9b8', 0.52);
    ctx.fillStyle = 'rgba(255,246,222,0.92)';
    ctx.beginPath();
    ctx.arc(sx, sy, 4.6, 0, TAU);
    ctx.fill();
  }
  // far ridge
  inkMountains(ctx, {
    baseY: 760,
    layers: [
      { height: 260, color: 'rgba(18,38,58,0.72)', roughness: 0.8, peaks: 5, seed: 21 },
      { height: 150, color: 'rgba(15,28,42,0.9)', roughness: 0.68, peaks: 4, seed: 31 },
    ],
  });
  // camp tent on the left
  ctx.save();
  ctx.translate(360, 792);
  ctx.fillStyle = '#0b131e';
  ctx.beginPath();
  ctx.moveTo(-190, 0);
  ctx.quadraticCurveTo(-182, -130, 0, -172);
  ctx.quadraticCurveTo(182, -130, 190, 0);
  ctx.closePath();
  ctx.fill();
  glow(ctx, 0, -20, 110, '#ffb057', 0.34);
  ctx.fillStyle = 'rgba(238,165,82,0.86)';
  ctx.beginPath();
  ctx.moveTo(-30, 0);
  ctx.lineTo(-22, -88);
  ctx.quadraticCurveTo(0, -102, 22, -88);
  ctx.lineTo(30, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // dunes
  dunes(ctx, [
    { y: 772, amp: 30, freq: 0.0023, phase: 0.6, color: '#1b222a' },
    { y: 842, amp: 44, freq: 0.0029, phase: 1.8, color: '#2f2820' },
    { y: 930, amp: 48, freq: 0.0025, phase: 2.7, color: '#1b130d' },
    { y: 1028, amp: 42, freq: 0.0031, phase: 0.9, color: '#090605' },
  ]);
  glow(ctx, 950, 860, 380, '#ffb85f', 0.16);

  // seven masters looming behind, like seven dark peaks
  crowd(ctx, {
    x0: 630,
    x1: 1240,
    yBase: 876,
    count: 7,
    seed: 41,
    color: '#070c13',
    alpha: 0.96,
    minH: 222,
    maxH: 286,
    t,
    bob: 2,
    arms: 0.22,
    hats: 0.2,
    spears: 0.3,
    rim: '#e6b97d',
    rimAlpha: 0.36,
  });
  // small campfire
  glow(ctx, 648, 850, 200, '#ffb15a', 0.32);
  flame(ctx, 648, 862, 26, t, 3, ['#ffe2a6', '#ff893a']);

  // little Guo Jing, fallen in the sand, getting back up
  const up = smoothstep(179.713, 180.9, t);
  ctx.save();
  ctx.translate(944, 950);
  ctx.rotate(-0.24 + up * 0.16);
  // dust puff
  for (let i = 0; i < 6; i++) {
    glow(ctx, -44 + i * 34, 12 + (i % 2) * 8, 62, '#d9b486', 0.14);
  }
  guoJing(ctx, 0, 0, 1.0, {
    color: '#2c3b4a',
    color2: '#0d141d',
    rim: '#ffd18b',
    rimAlpha: 0.7,
    cloak: false,
    pose: up > 0.6 ? 'kneel' : 'stand',
    t,
    phase: 0.4,
    hideArms: true,
  });
  // arms bracing on the ground
  ctx.strokeStyle = '#2a3847';
  ctx.lineWidth = 30;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-14, -210);
  ctx.quadraticCurveTo(-46, -150, -62, -26 + up * 44);
  ctx.moveTo(16, -208);
  ctx.quadraticCurveTo(54, -150, 72, -20 + up * 40);
  ctx.stroke();
  ctx.fillStyle = '#bd906b';
  ctx.beginPath();
  ctx.ellipse(-64, -22 + up * 44, 16, 12, 0.3, 0, TAU);
  ctx.ellipse(74, -16 + up * 40, 16, 12, -0.3, 0, TAU);
  ctx.fill();
  ctx.restore();
  // dropped wooden staff lying in the sand
  ctx.save();
  ctx.translate(1084, 944);
  ctx.rotate(0.08);
  ctx.strokeStyle = '#7b5736';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-120, 0);
  ctx.lineTo(132, -8);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,226,170,0.4)';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-118, -4);
  ctx.lineTo(130, -12);
  ctx.stroke();
  ctx.restore();

  // scattered loud mnemonic characters (his best effort)
  const chars = ['气', '沉', '丹', '田', '气', '沉'];
  chars.forEach((ch, i) => {
    const ph = (t * 0.16 + i * 0.17) % 1;
    const px = 900 + i * 76 + Math.sin(t * 0.8 + i) * 14;
    const py = 650 - (i % 3) * 54 + Math.sin(t * 1.1 + i * 1.6) * 16;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate((rand(31, i) - 0.5) * 0.4 + Math.sin(t * 0.7 + i) * 0.08);
    ctx.globalAlpha = (0.6 - (i % 3) * 0.12) * (0.75 + 0.25 * Math.sin(t * 1.4 + i));
    ctx.font = font(64 + (i % 3) * 12, 400, FONT.brush);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(8,8,10,0.5)';
    ctx.fillText(ch, 4, 5);
    ctx.fillStyle = '#f0d7a8';
    ctx.fillText(ch, 0, 0);
    ctx.restore();
    void ph;
  });

  // sand streaks
  for (let i = 0; i < 9; i++) {
    const y = 760 + rand(51, i) * 240;
    const x = ((t * (140 + rand(52, i) * 100) + rand(53, i) * 2000) % 2300) - 250;
    ctx.strokeStyle = rgba('#ffe4bb', 0.12 + rand(54, i) * 0.12);
    ctx.lineWidth = 2 + rand(55, i) * 1.6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 120, y - 14, x + 240 + i * 20, y - 4);
    ctx.stroke();
  }
  // cold vignette
  ctx.fillStyle = radial(ctx, 940, 540, 360, 940, 540, 1260, [
    [0, 'rgba(0,0,0,0)'],
    [0.7, 'rgba(2,5,9,0.2)'],
    [1, 'rgba(2,5,9,0.82)'],
  ]);
  ctx.fillRect(0, 0, 1920, 1080);
}

// ===========================================================================
// Pair 1 — 否認我遍身苦痛: snow, mother, the graves
// ===========================================================================
function motherInSnow(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, t: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // snow mound / shadow
  ctx.fillStyle = 'rgba(6,12,20,0.4)';
  ctx.beginPath();
  ctx.ellipse(0, 6, 170, 24, 0, 0, TAU);
  ctx.fill();
  // kneeling robe
  const robe = ctx.createLinearGradient(-150, -200, 130, 20);
  robe.addColorStop(0, '#4b403d');
  robe.addColorStop(0.5, '#2c2628');
  robe.addColorStop(1, '#100d11');
  ctx.fillStyle = robe;
  ctx.beginPath();
  ctx.moveTo(-164, 4);
  ctx.bezierCurveTo(-172, -46, -130, -104, -64, -132);
  ctx.bezierCurveTo(-22, -150, 36, -144, 80, -112);
  ctx.bezierCurveTo(122, -78, 150, -34, 158, 4);
  ctx.quadraticCurveTo(0, 24, -164, 4);
  ctx.closePath();
  ctx.fill();
  // torso leaning right, one arm reaching out
  ctx.fillStyle = robe;
  ctx.beginPath();
  ctx.moveTo(-66, -96);
  ctx.bezierCurveTo(-84, -160, -54, -222, -4, -236);
  ctx.bezierCurveTo(40, -246, 82, -218, 86, -168);
  ctx.bezierCurveTo(88, -124, 62, -88, 40, -70);
  ctx.quadraticCurveTo(-16, -66, -66, -96);
  ctx.closePath();
  ctx.fill();
  // snow on shoulders
  ctx.strokeStyle = 'rgba(219,231,240,0.7)';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-52, -210);
  ctx.quadraticCurveTo(-6, -240, 42, -218);
  ctx.stroke();
  // reaching arm to the right (toward her son, unsaid goodbye)
  ctx.strokeStyle = '#3d3535';
  ctx.lineWidth = 34;
  ctx.beginPath();
  ctx.moveTo(40, -178);
  ctx.quadraticCurveTo(104, -196 - Math.sin(t * 1.6) * 6, 148, -164 - Math.sin(t * 1.6) * 8);
  ctx.stroke();
  ctx.fillStyle = '#d0ab8e';
  ctx.beginPath();
  ctx.ellipse(160, -158 - Math.sin(t * 1.6) * 8, 20, 16, -0.2, 0, TAU);
  ctx.fill();
  // arm supporting her on the ground
  ctx.strokeStyle = '#342d2e';
  ctx.lineWidth = 30;
  ctx.beginPath();
  ctx.moveTo(-44, -136);
  ctx.quadraticCurveTo(-88, -80, -108, -20);
  ctx.stroke();
  ctx.fillStyle = '#c8a489';
  ctx.beginPath();
  ctx.ellipse(-112, -14, 20, 14, 0.2, 0, TAU);
  ctx.fill();
  // head with bun, bowed toward the right
  ctx.save();
  ctx.translate(28, -268);
  ctx.rotate(0.24);
  ctx.fillStyle = '#0c0b0e';
  ctx.beginPath();
  ctx.ellipse(26, -22, 21, 18, 0.2, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, -4, 35, 38, 0.06, 0, TAU);
  ctx.fill();
  // face
  ctx.fillStyle = '#bb947a';
  ctx.beginPath();
  ctx.ellipse(-6, 0, 27, 31, 0.05, 0, TAU);
  ctx.fill();
  // hairline + loose strands
  ctx.fillStyle = '#0c0b0e';
  ctx.beginPath();
  ctx.moveTo(-34, -8);
  ctx.quadraticCurveTo(-20, -38, 18, -32);
  ctx.quadraticCurveTo(2, -22, -8, -18);
  ctx.quadraticCurveTo(-20, -18, -34, -8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(12,11,14,0.8)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-28, 2);
  ctx.quadraticCurveTo(-54, 18 + Math.sin(t * 2.4) * 8, -60, 46);
  ctx.stroke();
  // closed eyes, pressed lips
  ctx.strokeStyle = '#201513';
  ctx.lineWidth = 2.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-22, -4);
  ctx.quadraticCurveTo(-15, 1, -8, -3);
  ctx.moveTo(4, -4);
  ctx.quadraticCurveTo(10, 0, 16, -4);
  ctx.moveTo(-15, 16);
  ctx.quadraticCurveTo(-8, 18, -1, 15);
  ctx.stroke();
  ctx.restore();
  // red thread of fate snapping from her wrist
  const snap = smoothstep(181.1, 183.2, t);
  ctx.strokeStyle = `rgba(190,52,42,${0.85 - snap * 0.4})`;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(174, -156);
  ctx.bezierCurveTo(228, -144 + Math.sin(t * 2.2) * 12, 270 + snap * 30, -88, 322 + snap * 60, -106 - snap * 44 + Math.sin(t * 2.8) * 16);
  ctx.stroke();
  // frayed broken end
  ctx.lineWidth = 3;
  for (let k = 0; k < 3; k++) {
    ctx.beginPath();
    ctx.moveTo(322 + snap * 60, -106 - snap * 44);
    ctx.lineTo(340 + snap * 68 + k * 4, -122 - snap * 50 + k * 12);
    ctx.stroke();
  }
  // cold rim light + snow settled on her back
  ctx.strokeStyle = 'rgba(184,216,244,0.6)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-66, -96);
  ctx.bezierCurveTo(-84, -160, -54, -222, -4, -236);
  ctx.moveTo(-164, 0);
  ctx.bezierCurveTo(-170, -44, -130, -102, -68, -130);
  ctx.stroke();
  ctx.restore();
}

function memoryPain(ctx: CanvasRenderingContext2D, t: number): void {
  fullGradient(ctx, [
    [0, '#040b18'],
    [0.3, '#0e233d'],
    [0.58, '#29425c'],
    [0.8, '#6e7d89'],
    [1, '#141b24'],
  ]);
  stars(ctx, t, 23, 100, 420, 0.42);
  cloudBand(ctx, 100, 260, 700, 96, '#9db3c8', 0.2, 4);
  cloudBand(ctx, 1060, 230, 700, 100, '#9db3c8', 0.16, 9);
  // distant yurt / home silhouette in the snow
  ctx.save();
  ctx.translate(480, 772);
  ctx.fillStyle = '#0b1724';
  ctx.beginPath();
  ctx.moveTo(-260, 0);
  ctx.quadraticCurveTo(-250, -148, 0, -196);
  ctx.quadraticCurveTo(250, -148, 260, 0);
  ctx.closePath();
  ctx.fill();
  glow(ctx, 0, -18, 150, '#ffad55', 0.22);
  ctx.fillStyle = 'rgba(228,148,74,0.6)';
  ctx.beginPath();
  ctx.moveTo(-34, 0);
  ctx.lineTo(-24, -96);
  ctx.quadraticCurveTo(0, -112, 24, -96);
  ctx.lineTo(34, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // snowfield
  ctx.fillStyle = linear(ctx, 0, 744, 0, 1080, [
    [0, '#516579'],
    [0.3, '#334659'],
    [0.68, '#1b2837'],
    [1, '#090e15'],
  ]);
  ctx.beginPath();
  ctx.moveTo(0, 810);
  ctx.quadraticCurveTo(460, 752, 960, 800);
  ctx.quadraticCurveTo(1460, 840, 1920, 776);
  ctx.lineTo(1920, 1080);
  ctx.lineTo(0, 1080);
  ctx.closePath();
  ctx.fill();
  // snow ridges
  ctx.strokeStyle = 'rgba(223,235,244,0.24)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(80 + i * 400, 884 + (i % 2) * 28);
    ctx.quadraticCurveTo(300 + i * 400, 850 + (i % 2) * 28, 560 + i * 400, 888 + (i % 2) * 28);
    ctx.stroke();
  }

  // five small graves of his masters under the snow (桃花的记忆)
  for (let i = 0; i < 5; i++) {
    const gx2 = 640 + i * 58;
    const gy2 = 892 + (i % 2) * 8;
    ctx.fillStyle = 'rgba(205,222,236,0.8)';
    ctx.beginPath();
    ctx.ellipse(gx2, gy2, 34, 16, 0, Math.PI, TAU);
    ctx.fill();
    // tiny sword planted in the mound
    ctx.save();
    ctx.translate(gx2 + 6, gy2 - 10);
    ctx.rotate((i - 2) * 0.08 + 0.06);
    ctx.strokeStyle = '#9fb0bd';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -56);
    ctx.stroke();
    ctx.strokeStyle = '#6f5636';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-14, -38);
    ctx.lineTo(14, -38);
    ctx.stroke();
    ctx.strokeStyle = '#8d2d26';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(0, -52);
    ctx.quadraticCurveTo(12, -72, 4 + Math.sin(t * 2 + i) * 4, -86);
    ctx.stroke();
    ctx.restore();
    // peach petals blown from the island
    if (i % 2 === 0) {
      glow(ctx, gx2 - 12, gy2 - 18, 26, '#ffc4bd', 0.28);
      for (let k = 0; k < 4; k++) {
        ctx.fillStyle = k % 2 ? '#fbe1da' : '#f2aaa5';
        ctx.beginPath();
        ctx.ellipse(gx2 - 12 + Math.cos(k * 1.57 + t * 0.3) * 7, gy2 - 18 + Math.sin(k * 1.57) * 6, 7, 4.5, k * 1.57, 0, TAU);
        ctx.fill();
      }
    }
  }

  // Khan's golden edict planted in the snow, a blade beside it
  ctx.save();
  ctx.translate(1230, 876);
  ctx.rotate(0.18);
  ctx.fillStyle = '#c9a363';
  ctx.fillRect(-44, -110, 88, 124);
  ctx.fillStyle = '#7d4e20';
  ctx.fillRect(-54, -120, 108, 14);
  ctx.fillRect(-54, 6, 108, 14);
  ctx.fillStyle = 'rgba(64,30,18,0.64)';
  for (let k = 0; k < 4; k++) ctx.fillRect(-26, -92 + k * 24, 52, 6);
  sealStamp(ctx, 16, -24, 40, '令', { alpha: 0.86, color: '#9f2b21', seed: 4, fontScale: 0.58 });
  ctx.restore();

  // mother, sinking into the snow
  motherInSnow(ctx, 1032, 956, 1.42, t);
  // her warm breath / spirit light fading
  glow(ctx, 1040, 640, 170, '#ffce8f', 0.14 * (1 - smoothstep(181.2, 184.2, t)));

  // heavy snow
  snow(ctx, t, 83, 150, { alpha: 0.86, speed: 72, wind: 30, size: 2.5 });
  // pale petals mixed with the snow
  petals(ctx, t, 87, 26, { x0: 500, x1: 1500, y0: -40, y1: 1000, color: '#fae3dd', color2: '#f1aba6', alpha: 0.62, fall: 40, wind: 34, size: 9 });
  // cold vignette
  ctx.fillStyle = radial(ctx, 960, 540, 380, 960, 540, 1280, [
    [0, 'rgba(0,0,0,0)'],
    [0.7, 'rgba(3,6,10,0.22)'],
    [1, 'rgba(3,6,10,0.84)'],
  ]);
  ctx.fillRect(0, 0, 1920, 1080);
}

// ===========================================================================
// Pair 2 — 杜撰出魔道邪功: the ink demon painted into the sky
// ===========================================================================
function spectralBrush(ctx: CanvasRenderingContext2D, x: number, y: number, len: number, ang: number, alpha: number, t: number): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.globalAlpha *= alpha;
  // handle
  ctx.strokeStyle = '#8b5e2c';
  ctx.lineWidth = 30;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(len, 0);
  ctx.lineTo(70, 0);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,224,154,0.5)';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(len, -7);
  ctx.lineTo(74, -7);
  ctx.stroke();
  // ferrule
  ctx.fillStyle = '#c29858';
  ctx.beginPath();
  ctx.roundRect(58, -28, 36, 56, 8);
  ctx.fill();
  // ink brush head
  const wob = Math.sin(t * 2.2 + ang * 6) * 12;
  ctx.fillStyle = '#070508';
  ctx.beginPath();
  ctx.moveTo(60, -32);
  ctx.bezierCurveTo(10, -52 + wob, -46, -24, -92, 0);
  ctx.bezierCurveTo(-44, 26 + wob * 0.4, 8, 44, 60, 32);
  ctx.closePath();
  ctx.fill();
  // wet ink shine
  ctx.fillStyle = 'rgba(190,58,42,0.4)';
  ctx.beginPath();
  ctx.ellipse(-36, -6, 24, 8, -0.1, 0, TAU);
  ctx.fill();
  // ink drips
  for (let k = 0; k < 4; k++) {
    const ph = (t * 0.9 + k * 0.3) % 1;
    ctx.fillStyle = rgba('#08060a', 0.8 * (1 - ph));
    ctx.beginPath();
    ctx.ellipse(-66 - k * 12, 28 + ph * 70, 5, 13, 0.1, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function memoryDemon(ctx: CanvasRenderingContext2D, t: number): void {
  fullGradient(ctx, [
    [0, '#100508'],
    [0.3, '#360b0e'],
    [0.58, '#741b15'],
    [0.78, '#341014'],
    [1, '#090608'],
  ]);
  // storm clouds
  cloudBand(ctx, 60, 230, 700, 110, '#2a080c', 0.7, 4);
  cloudBand(ctx, 900, 160, 820, 130, '#23070a', 0.76, 9);
  cloudBand(ctx, 300, 520, 900, 140, '#3c0c10', 0.6, 12);
  cloudBand(ctx, 1200, 520, 760, 120, '#25080b', 0.68, 15);
  // red storm glow / lightning pulses
  const flash = Math.pow(Math.max(0, Math.sin(t * 2.4 - 0.6)), 12) + Math.pow(Math.max(0, Math.sin(t * 3.7 + 1.1)), 16);
  ctx.fillStyle = `rgba(255,96,64,${0.08 + flash * 0.18})`;
  ctx.fillRect(0, 0, 1920, 1080);
  glow(ctx, 1100, 420, 700, '#e23122', 0.26 + flash * 0.14);

  // sweeping black brush strokes that "write" the demon into existence
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const ph = (t * 0.28 + i * 0.19) % 1;
    const x0 = 700 + i * 150;
    ctx.strokeStyle = `rgba(5,4,7,${0.52 + 0.24 * Math.sin(i * 1.7)})`;
    ctx.lineWidth = 52 - i * 7;
    const cx = 1230 + Math.sin(t * 0.9 + i) * 40;
    ctx.beginPath();
    ctx.moveTo(x0, 770 - i * 30);
    ctx.bezierCurveTo(x0 + 74, 560, cx - 160, 420 + i * 30, cx + 340, 520 - i * 46 + Math.sin(t * 1.1 + i) * 24);
    ctx.stroke();
    void ph;
  }
  ctx.restore();

  // the ink demon
  ctx.save();
  const sway = Math.sin(t * 1.2) * 14;
  ctx.translate(1120 + sway * 0.4, 332 + Math.sin(t * 1.7) * 9);
  // ink mass / mane
  const blobs: Array<[number, number, number, number]> = [
    [-54, 28, 170, 0.92], [110, 70, 210, 0.88], [270, 110, 250, 0.84], [430, 76, 220, 0.8],
    [30, -104, 130, 0.84], [200, -50, 180, 0.82], [-140, 110, 130, 0.76], [330, 240, 190, 0.76],
  ];
  for (const [bx, by, br, ba] of blobs) {
    inkBlob(ctx, bx, by, br, '#070509', ba, 13 + Math.round(bx), 9);
  }
  // horned head (facing left)
  ctx.fillStyle = '#060408';
  ctx.beginPath();
  ctx.moveTo(30, -70);
  ctx.bezierCurveTo(-50, -128, -150, -118, -206, -64);
  ctx.bezierCurveTo(-252, -24, -274, 22, -258, 64);
  ctx.bezierCurveTo(-224, 50, -200, 58, -170, 82);
  ctx.bezierCurveTo(-118, 120, -36, 128, 34, 96);
  ctx.bezierCurveTo(96, 64, 108, -24, 30, -70);
  ctx.closePath();
  ctx.fill();
  // horns
  ctx.strokeStyle = '#060408';
  ctx.lineWidth = 38;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-24, -108);
  ctx.quadraticCurveTo(-86, -220, -184, -214);
  ctx.moveTo(40, -88);
  ctx.quadraticCurveTo(78, -216, 178, -228);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(228,80,54,0.45)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-30, -122);
  ctx.quadraticCurveTo(-92, -216, -182, -216);
  ctx.stroke();
  // open jaw / red maw
  const jaw = 0.5 + 0.5 * Math.sin(t * 2.6);
  ctx.fillStyle = 'rgba(180,34,24,0.84)';
  ctx.beginPath();
  ctx.moveTo(-254, 56 + jaw * 16);
  ctx.quadraticCurveTo(-180, 90 + jaw * 36, -84, 96 + jaw * 26);
  ctx.quadraticCurveTo(-170, 118 + jaw * 12, -236, 80 + jaw * 18);
  ctx.closePath();
  ctx.fill();
  // teeth
  ctx.fillStyle = '#e9e1d2';
  for (let i = 0; i < 5; i++) {
    const tx = -228 + i * 30;
    const ty = 70 + jaw * 16 + i * 5;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(tx + 10, ty + 25 + (i % 2) * 8);
    ctx.lineTo(tx + 20, ty + 6);
    ctx.closePath();
    ctx.fill();
  }
  // burning red eyes
  for (const [ex, ey, er] of [[-128, -28, 28], [-28, -34, 24]] as Array<[number, number, number]>) {
    const pulse = 0.75 + 0.25 * Math.sin(t * 4.2 + ex);
    glow(ctx, ex, ey, 90, '#ff3b26', 0.6 * pulse);
    ctx.save();
    ctx.translate(ex, ey);
    ctx.rotate(-0.32);
    ctx.fillStyle = '#ff5a3a';
    ctx.beginPath();
    ctx.ellipse(0, 0, er, er * 0.42, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#ffe0a0';
    ctx.beginPath();
    ctx.ellipse(0, 0, er * 0.58, er * 0.2, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#2a0708';
    ctx.beginPath();
    ctx.ellipse(0, 0, er * 0.16, er * 0.32, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  // glowing cracks along the face
  ctx.strokeStyle = 'rgba(255,98,58,0.5)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-72, -62);
  ctx.lineTo(-52, -18);
  ctx.lineTo(-68, 14);
  ctx.moveTo(-160, 4);
  ctx.lineTo(-138, 30);
  ctx.stroke();
  ctx.restore();

  // giant claw reaching down toward the wall
  ctx.save();
  const reach = 0.5 + 0.5 * Math.sin(t * 1.4 - 0.8);
  ctx.strokeStyle = '#060408';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 96;
  ctx.beginPath();
  ctx.moveTo(1400, 520);
  ctx.quadraticCurveTo(1340, 650 + reach * 24, 1200, 660 + reach * 30);
  ctx.stroke();
  ctx.lineWidth = 56;
  for (let k = 0; k < 4; k++) {
    const a = -0.34 + k * 0.3;
    ctx.beginPath();
    ctx.moveTo(1200 - k * 8, 672 + reach * 30);
    ctx.quadraticCurveTo(1200 - Math.cos(a) * 90, 672 + Math.sin(a) * 108 + reach * 34, 1200 - Math.cos(a) * 150, 672 + Math.sin(a) * 140 + reach * 40);
    ctx.stroke();
  }
  // red haze around claw
  glow(ctx, 1160, 668, 240, '#e13824', 0.18 + 0.08 * reach);
  ctx.restore();

  // spectral brushes "painting" the demon from the edges
  spectralBrush(ctx, 1900, 170, 520, -1.0 + Math.sin(t * 1.1) * 0.06, 0.9, t);
  spectralBrush(ctx, 1890, 710, 470, 0.55 + Math.sin(t * 1.4 + 1) * 0.06, 0.76, t);
  // floating dark ink strokes / smudges
  for (let i = 0; i < 26; i++) {
    const ph = (t * (0.14 + rand(41, i) * 0.12) + rand(42, i)) % 1;
    const px = 760 + rand(43, i) * 900 + Math.sin(t * 0.8 + i) * 40;
    const py = 130 + rand(44, i) * 520 - ph * 100;
    ctx.fillStyle = rgba(i % 4 === 0 ? '#e14a30' : '#09060a', (1 - ph) * 0.62);
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(i + t * 0.5);
    ctx.beginPath();
    ctx.ellipse(0, 0, 12 + rand(45, i) * 24, 4 + rand(46, i) * 7, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  // the real battlefield, distant and small beneath the myth
  glow(ctx, 900, 782, 600, '#ff7e3e', 0.18);
  enemyHost(ctx, t, 0.7, 800);
  // wall & ground
  ctx.fillStyle = linear(ctx, 0, 836, 0, 1080, [
    [0, '#1d1a22'],
    [0.34, '#121017'],
    [1, '#060508'],
  ]);
  ctx.fillRect(0, 842, 1920, 240);
  ctx.fillStyle = 'rgba(255,160,100,0.18)';
  ctx.fillRect(0, 842, 1920, 4);
  // embers
  for (let i = 0; i < 30; i++) {
    const ph = (t * (0.3 + rand(51, i) * 0.34) + rand(52, i)) % 1;
    const px = 560 + rand(53, i) * 1200 + Math.sin(t * 2 + i) * 28;
    const py = 860 - ph * 620;
    ctx.fillStyle = rgba(i % 3 === 0 ? '#ffe0a0' : '#ff7a3a', (1 - ph) * 0.72);
    ctx.beginPath();
    ctx.arc(px, py, 1.6 + rand(54, i) * 2.8, 0, TAU);
    ctx.fill();
  }
  sideShade(ctx, 'left', 960, '#050306', 0.92);
  ctx.fillStyle = linear(ctx, 0, 780, 0, 1080, [
    [0, 'rgba(4,3,5,0)'],
    [1, 'rgba(4,3,5,0.86)'],
  ]);
  ctx.fillRect(0, 760, 1920, 320);
  // vignette
  ctx.fillStyle = radial(ctx, 980, 530, 400, 980, 530, 1300, [
    [0, 'rgba(0,0,0,0)'],
    [0.7, 'rgba(3,2,4,0.22)'],
    [1, 'rgba(3,2,4,0.86)'],
  ]);
  ctx.fillRect(0, 0, 1920, 1080);
}

// ===========================================================================
// Pair 3 — 便只對蒼穹出弓: clear sky, raised bow, the arrow waiting
// ===========================================================================
function paperEagleTarget(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, t: number, seed: number): void {
  ctx.save();
  ctx.translate(x, y);
  // pole
  ctx.strokeStyle = '#2a1a10';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 410);
  ctx.lineTo(0, 0);
  ctx.stroke();
  // paper-cut white eagle on the pole, fluttering like a target effigy
  ctx.translate(0, -28);
  ctx.rotate(Math.sin(t * 4 + seed) * 0.16 + 0.1);
  ctx.scale(s, s);
  // thin paper-cut stand
  ctx.strokeStyle = '#f5eddc';
  ctx.lineWidth = 3;
  ctx.strokeRect(-56, -52, 112, 104);
  ctx.strokeStyle = 'rgba(182,57,44,0.8)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, 0, 34, 0, TAU);
  ctx.stroke();
  eagle(ctx, 0, 0, 118, { color: '#f8f1e2', glowAlpha: 0, flap: 0.5, alpha: 0.96, rot: -0.08 });
  // small red target mark
  ctx.fillStyle = '#b6392c';
  ctx.beginPath();
  ctx.arc(4, -2, 6, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawArcher(ctx: CanvasRenderingContext2D, gx: number, gy: number, s: number, aim: number, t: number): void {
  const aimE = ease.inOutCubic(clamp(aim));
  // body without arms; we pose the arms ourselves
  guoJing(ctx, gx, gy, s, {
    color: '#2d4258',
    color2: '#0c1621',
    rim: '#fff0c9',
    rimAlpha: 0.94,
    cloak: true,
    hideArms: true,
    t,
    phase: 0.6,
  });
  // interpolated bow pose: from a diagonal ready pose up to the sky
  const lowX = gx - 112 * s;
  const lowY = gy - 232 * s;
  const highX = gx - 130 * s;
  const highY = gy - 326 * s;
  const bx = lerp(lowX, highX, aimE);
  const by = lerp(lowY, highY, aimE);
  const rot = lerp(-1.1, -1.7, aimE);
  const bowS = 1.38;
  // nock point on drawn string
  const nockDist = (4 + 58) * bowS;
  const nx = bx - Math.cos(rot) * nockDist;
  const ny = by - Math.sin(rot) * nockDist;
  // shoulders
  const slx = gx - 40 * s;
  const sly = gy - 238 * s;
  const srx = gx + 36 * s;
  const sry = gy - 234 * s;
  // --- drawing arm (right, behind bow): shoulder → elbow → nock
  const elbowX = lerp(srx - 140, srx - 100, aimE);
  const elbowY = lerp(sry + 58, sry - 48, aimE);
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#24374b';
  ctx.lineWidth = 38;
  ctx.beginPath();
  ctx.moveTo(srx, sry);
  ctx.quadraticCurveTo(elbowX, elbowY, nx + 10, ny + 4);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,232,190,0.34)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(srx + 6, sry - 8);
  ctx.quadraticCurveTo(elbowX + 4, elbowY - 8, nx + 12, ny - 2);
  ctx.stroke();
  ctx.restore();

  // --- bow with nocked arrow
  const aimingNow = aimE > 0.72;
  // tension glow around arrowhead
  if (aimingNow) {
    const tipX = bx + Math.cos(rot) * 152 * bowS;
    const tipY = by + Math.sin(rot) * 152 * bowS;
    glow(ctx, tipX, tipY, 40 + 18 * Math.sin(t * 5), '#fff3d4', 0.34 * smoothstep(0.72, 1, aimE));
  }
  drawBow(ctx, bx, by, bowS, rot, 1, '#6d4627', '#f7eedb', 0.9, true, '#fcf5e7');
  // glint on the string when fully drawn
  if (aimE > 0.8) {
    glow(ctx, nx, ny, 26, '#fff0c8', 0.45 * Math.sin(t * 4) * 0.5 + 0.2);
  }

  // --- bow arm (left, in front): shoulder → grip
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#2d4258';
  ctx.lineWidth = 44;
  ctx.beginPath();
  ctx.moveTo(slx, sly);
  ctx.quadraticCurveTo((slx + bx) / 2 - 14, (sly + by) / 2 - 22, bx + 6, by + 8);
  ctx.stroke();
  // rim highlight on the raised sleeve
  ctx.strokeStyle = 'rgba(255,238,200,0.62)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(slx - 2, sly - 20);
  ctx.quadraticCurveTo((slx + bx) / 2 - 18, (sly + by) / 2 - 34, bx - 2, by - 8);
  ctx.stroke();
  // sleeve cuff
  ctx.strokeStyle = 'rgba(244,228,196,0.45)';
  ctx.lineWidth = 5;
  const cuffAng = Math.atan2(by - sly, bx - slx);
  const cxp = bx + Math.cos(cuffAng - Math.PI / 2) * 26;
  const cyp = by + Math.sin(cuffAng - Math.PI / 2) * 26;
  ctx.beginPath();
  ctx.moveTo(cxp, cyp);
  ctx.lineTo(bx - Math.cos(cuffAng - Math.PI / 2) * 26, by - Math.sin(cuffAng - Math.PI / 2) * 26);
  ctx.stroke();
  ctx.restore();

  // --- hands
  ctx.save();
  // bow hand around grip
  ctx.fillStyle = '#c19169';
  ctx.beginPath();
  ctx.ellipse(bx + 6, by + 8, 22, 19, rot, 0, TAU);
  ctx.fill();
  // draw hand at the nock
  ctx.beginPath();
  ctx.ellipse(nx + 6, ny + 4, 19, 16, 0.2, 0, TAU);
  ctx.fill();
  // fingertips hooking the string
  ctx.strokeStyle = '#c19169';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(nx + 14, ny + 8);
  ctx.lineTo(nx - 4, ny - 2);
  ctx.stroke();
  ctx.restore();
}

function memoryArrow(ctx: CanvasRenderingContext2D, t: number): void {
  fullGradient(ctx, [
    [0, '#041228'],
    [0.28, '#0b2c56'],
    [0.56, '#1c568c'],
    [0.76, '#6c9ec0'],
    [0.86, '#c9c3af'],
    [1, '#172630'],
  ]);
  // dawn glow and rays
  glow(ctx, 620, 780, 720, '#ffd795', 0.42);
  rays(ctx, 620, 800, 1350, 22, '#ffe5b2', 0.15, t * 0.05, 0.06, 13, 0.32);
  // clouds parting
  cloudBand(ctx, 80, 300, 700, 92, '#d3e2ef', 0.26, 4);
  cloudBand(ctx, 920, 240, 620, 86, '#d3e2ef', 0.2, 9);
  cloudBand(ctx, 1440, 400, 480, 76, '#d3e2ef', 0.16, 12);
  // horizon & far mountains
  ctx.fillStyle = 'rgba(14,34,55,0.72)';
  ctx.beginPath();
  ctx.moveTo(0, 742);
  for (let x = 0; x <= 1920; x += 26) {
    ctx.lineTo(x, 742 - 64 * Math.abs(Math.sin(x * 0.0022 + 0.8)) ** 1.3 - 22 * Math.sin(x * 0.008));
  }
  ctx.lineTo(1920, 850);
  ctx.lineTo(0, 850);
  ctx.closePath();
  ctx.fill();
  // enemy host, small and far below
  enemyHost(ctx, t, 0.62, 804);

  // wall top
  wallWalk(ctx, t, { warm: 0.86 });

  // white eagle, free, in the upper right of the sky (not the target)
  const ep = clamp((t - 188.8) / 5.0);
  const ex = lerp(1440, 1228, ease.inOutSine(ep)) + Math.sin(t * 0.6) * 20;
  const ey = 176 + Math.sin(t * 0.9) * 10;
  glow(ctx, ex + 16, ey + 8, 250, '#fff1d8', 0.28);
  eagle(ctx, ex, ey, 186, { flap: t * 1.8, rot: -0.08, color: '#fffdf6', glow: '#eaf4ff', glowAlpha: 0.5, alpha: smoothstep(188.8, 190.2, t) });

  // crowd below/left, holding up paper eagles as targets — they expect a show
  crowd(ctx, { x0: -20, x1: 780, yBase: 1092, count: 15, seed: 231, color: '#0a1119', alpha: 0.94, minH: 190, maxH: 256, t, bob: 4, arms: 0.72, hats: 0.26, spears: 0.14, rim: '#ffe0a8', rimAlpha: 0.4 });
  paperEagleTarget(ctx, 610, 632, 1.02, t, 1);
  paperEagleTarget(ctx, 424, 698, 0.82, t, 2);

  // golden fragments of the shattered 俠 blowing away (the title is losing its power)
  for (let i = 0; i < 24; i++) {
    const ph = (t * (0.22 + rand(61, i) * 0.22) + rand(62, i)) % 1;
    const px = 1460 + ph * 620 - 80;
    const py = 240 + rand(63, i) * 480 - ph * 180 + Math.sin(t * 2 + i) * 30;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(t * 2.4 + i);
    ctx.globalAlpha = (1 - ph) * 0.74;
    ctx.fillStyle = i % 3 === 0 ? '#ffe7ad' : i % 3 === 1 ? '#dca74b' : '#fff4d0';
    ctx.fillRect(-14 - (i % 3) * 4, -5, 28 + (i % 4) * 5, 9 + (i % 2) * 3);
    ctx.restore();
  }

  // the archer
  const aim = 0.16 + 0.84 * smoothstep(189.5, 191.9, t);
  glow(ctx, 1220, 560, 380, '#ffe2aa', 0.22);
  drawArcher(ctx, 1230, 986, 1.82, aim, t);

  // sun rim on him
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  glow(ctx, 1060, 600, 170, '#ffca7c', 0.16);
  ctx.restore();

  // floating dust / gold flecks
  dots(ctx, t, 73, 44, { x0: 80, x1: 1860, y0: 120, y1: 880, color: '#ffedc8', alpha: 0.42, minR: 0.8, maxR: 2.8, driftX: 18, driftY: -12, twinkle: 0.8 });

  // left & bottom scrims for type
  sideShade(ctx, 'left', 950, '#04070d', 0.9);
  ctx.fillStyle = linear(ctx, 0, 760, 0, 1080, [
    [0, 'rgba(4,8,15,0)'],
    [1, 'rgba(4,8,15,0.86)'],
  ]);
  ctx.fillRect(0, 760, 1920, 320);
  // vignette
  ctx.fillStyle = radial(ctx, 1000, 530, 420, 1000, 530, 1320, [
    [0, 'rgba(0,0,0,0)'],
    [0.72, 'rgba(3,7,13,0.16)'],
    [1, 'rgba(3,7,13,0.78)'],
  ]);
  ctx.fillRect(0, 0, 1920, 1080);
}

const MEMORY_FNS = [memoryMediocrity, memoryPain, memoryDemon, memoryArrow];

/** Draw the adult Guo Jing anchor standing on the right, in front of the cracked glyph. */
function adultAnchor(ctx: CanvasRenderingContext2D, t: number, pair: number, alpha: number): void {
  if (pair === 3 || alpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  // rim from memory side
  const rimCol = pair === 0 ? '#cddff0' : pair === 1 ? '#c3dcf3' : '#ffb27a';
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.beginPath();
  ctx.ellipse(ANCHOR_X + 14, ANCHOR_Y - 2, 138, 22, 0, 0, TAU);
  ctx.fill();
  guoJing(ctx, ANCHOR_X, ANCHOR_Y, ANCHOR_S, {
    color: '#25384b',
    color2: '#0a121b',
    rim: rimCol,
    rimAlpha: 0.62,
    cloak: true,
    bow: false,
    t,
    phase: 0.4,
  });
  // small warm heart light still alive
  glow(ctx, ANCHOR_X - 16 * ANCHOR_S, ANCHOR_Y - 150 * ANCHOR_S, 42, '#ffb052', 0.36 + 0.08 * Math.sin(t * 3));
  ctx.restore();
}

export function drawHook3(f: Frame, t: number): void {
  const ctx = f.ctx;
  fillAll(ctx, '#05080d');
  const st = getHookState(t, 56, 63);
  if (!st) return;
  const cur = st.pair;
  const pIn = smoothstep(st.pairStart, st.pairStart + 0.22, t);

  // pair backgrounds (with crossfades)
  if (cur > 0 && pIn < 0.999) {
    const prev = getHookState(st.pairStart - 0.02, 56, 63);
    if (prev) {
      ctx.save();
      ctx.globalAlpha = 1 - pIn;
      MEMORY_FNS[prev.pair](ctx, t);
      ctx.restore();
    }
  }
  ctx.save();
  ctx.globalAlpha = pIn;
  MEMORY_FNS[cur](ctx, t);
  ctx.restore();

  // For memory pairs, the cracked giant 俠 sits behind the adult anchor.
  if (f.captions && cur < 3) {
    const prev = cur > 0 && pIn < 0.999 ? getHookState(st.pairStart - 0.02, 56, 63) : null;
    const drawXia = (pp: number, aa: number, pairStart: number) => {
      const crackBase = [0.3, 0.6, 0.88][pp] ?? 0.3;
      const crackProg = pp === 0 ? 0.12 * smoothstep(pairStart, pairStart + 3.4, t) : pp === 1 ? 0.14 * smoothstep(pairStart, pairStart + 3.2, t) : 0.1 * smoothstep(pairStart, pairStart + 2.2, t);
      const reveal = clamp((t - pairStart) / 0.3);
      ctx.save();
      ctx.globalAlpha = aa * 0.9;
      giantChar(ctx, '俠', 1510, 436, 436, {
        palette: 'cracked',
        alpha: 0.95,
        reveal,
        glow: 0.42,
        cracks: crackBase + crackProg,
        t,
        seed: 8,
        rot: pp === 1 ? 0.012 : -0.008,
      });
      ctx.restore();
      stampBurst(ctx, 1510, 436, t, pairStart + 0.02, 430, '#f6d493', 21 + pp);
    };
    if (prev) drawXia(prev.pair, 1 - pIn, prev.pairStart);
    drawXia(cur, pIn, st.pairStart);
  }

  // adult Guo Jing anchor on the right for memory pairs (in front of the giant glyph)
  if (cur < 3) {
    if (cur > 0 && pIn < 0.999) {
      const prev = getHookState(st.pairStart - 0.02, 56, 63);
      if (prev) adultAnchor(ctx, t, prev.pair, 1 - pIn);
    }
    adultAnchor(ctx, t, cur, pIn);
  }

  // typography
  if (f.captions) {
    if (cur === 3) {
      // 俠 shatters and goes out, the glyph 弓 takes its place on the final line
      const fadeXia = smoothstep(188.85, 190.3, t);
      if (fadeXia < 0.995) {
        giantChar(ctx, '俠', 1510, 436, 436, {
          palette: 'cracked',
          alpha: 1 - fadeXia,
          reveal: 1,
          glow: 0.3 * (1 - fadeXia),
          cracks: 1,
          t,
          seed: 8,
        });
      }
      if (t >= 191.1) {
        const finalStart = 191.224;
        const rv = clamp((t - finalStart) / 0.34);
        giantChar(ctx, '弓', 1600, 396, 380, {
          palette: 'gold',
          alpha: 0.95,
          reveal: rv,
          glow: 0.58,
          cracks: 0,
          t,
          seed: 12,
          rot: -0.05,
        });
        stampBurst(ctx, 1600, 396, t, finalStart + 0.02, 372, '#f9df9e', 33);
      }
    }
    hookWords(ctx, st, t, {
      x: 112,
      y: 436,
      size: 88,
      secondSize: 60,
      color: '#fbf1de',
      accent: cur === 0 ? '#e8d6b3' : cur === 1 ? '#e6c9b8' : cur === 2 ? '#f2b07a' : '#f6d48f',
    });
  }
}
