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
  snow,
  windLines,
  inkMountains,
  petals,
  ripples,
  feather,
  pine,
  steam,
  embers,
  mistBand,
} from '../art/common';
import { guoJing, yinZhiping, yangKang, huangRong as gracefulFigure } from '../art/figures';

// ===========================================================================
// Y1: Yin Zhiping — a bright road, a red silk
// ===========================================================================
function yinBright(ctx: CanvasRenderingContext2D, t: number): void {
  fullGradient(ctx, [
    [0, '#071a2b'],
    [0.3, '#1b4a62'],
    [0.56, '#55848f'],
    [0.76, '#c7bd97'],
    [1, '#26302e'],
  ]);
  // radiant dawn sun ahead of him
  const sunX = 1170;
  const sunY = 300;
  const eclipse = smoothstep(133.2, 135.3, t);
  glow(ctx, sunX, sunY, 560, '#ffe4aa', 0.5 - eclipse * 0.16);
  rays(ctx, sunX, sunY, 1100, 20, '#ffe9b8', 0.17, t * 0.06, 0.08, 5, 0.3);
  ctx.fillStyle = linear(ctx, 0, sunY - 90, 0, sunY + 90, [
    [0, `rgba(255,241,207,${0.94 - eclipse * 0.2})`],
    [1, `rgba(255,214,146,${0.9 - eclipse * 0.2})`],
  ]);
  ctx.beginPath();
  ctx.arc(sunX, sunY, 86, 0, TAU);
  ctx.fill();
  cloudBand(ctx, 160, 280, 640, 92, '#d6e3e0', 0.2, 4);
  cloudBand(ctx, 820, 220, 560, 82, '#d6e3e0', 0.16, 9);
  // far mountains
  inkMountains(ctx, {
    baseY: 760,
    layers: [
      { height: 470, color: 'rgba(25,70,88,0.62)', roughness: 0.85, peaks: 6, seed: 23 },
      { height: 300, color: 'rgba(22,55,68,0.8)', roughness: 0.7, peaks: 5, seed: 37 },
    ],
  });
  cloudBand(ctx, 80, 680, 760, 110, '#d3e2df', 0.26, 4);
  cloudBand(ctx, 980, 700, 860, 120, '#d3e2df', 0.22, 8);
  // clean sun disc sitting above the semi-transparent peaks
  glow(ctx, sunX, sunY, 300, '#ffe6ae', 0.28 * (1 - eclipse * 0.35));
  ctx.fillStyle = linear(ctx, 0, sunY - 90, 0, sunY + 90, [
    [0, `rgba(255,244,214,${0.94 - eclipse * 0.22})`],
    [1, `rgba(255,214,146,${0.9 - eclipse * 0.22})`],
  ]);
  ctx.beginPath();
  ctx.arc(sunX, sunY, 82, 0, TAU);
  ctx.fill();

  // Quanzhen temple gate on the left hillside
  ctx.save();
  ctx.translate(370, 728);
  glow(ctx, 0, 20, 300, '#ffd58c', 0.34);
  // stone wall + steps
  ctx.fillStyle = '#0f222b';
  ctx.fillRect(-210, -70, 420, 180);
  ctx.fillStyle = 'rgba(160,196,200,0.1)';
  ctx.fillRect(-210, -70, 420, 6);
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i % 2 ? '#18303a' : '#1e3a44';
    ctx.fillRect(-228 - i * 16, 110 + i * 13, 456 + i * 32, 11);
    ctx.fillStyle = 'rgba(226,236,220,0.2)';
    ctx.fillRect(-228 - i * 16, 110 + i * 13, 456 + i * 32, 2.4);
  }
  // warm lattice windows
  for (const wx of [-148, 148]) {
    glow(ctx, wx, 8, 70, '#ffc470', 0.34);
    ctx.fillStyle = linear(ctx, 0, -28, 0, 34, [[0, '#f8ce83'], [1, '#c9833d']]);
    ctx.fillRect(wx - 24, -28, 48, 60);
    ctx.strokeStyle = 'rgba(24,14,10,0.75)';
    ctx.lineWidth = 4;
    ctx.strokeRect(wx - 24, -28, 48, 60);
    ctx.beginPath();
    ctx.moveTo(wx, -28);
    ctx.lineTo(wx, 32);
    ctx.moveTo(wx - 24, 2);
    ctx.lineTo(wx + 24, 2);
    ctx.stroke();
  }
  // doors with warm interior glow
  glow(ctx, 0, 44, 120, '#ffcf82', 0.32);
  ctx.fillStyle = linear(ctx, 0, -36, 0, 102, [[0, '#f4cf8c'], [0.6, '#c38a44'], [1, '#6d4523']]);
  ctx.beginPath();
  ctx.roundRect(-54, -38, 108, 140, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(40,25,15,0.62)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, -36);
  ctx.lineTo(0, 100);
  ctx.moveTo(-54, 26);
  ctx.lineTo(54, 26);
  ctx.stroke();
  // plaque 全真 over the door
  ctx.fillStyle = '#2a1710';
  ctx.beginPath();
  ctx.roundRect(-38, -74, 76, 40, 4);
  ctx.fill();
  ctx.strokeStyle = rgba(C.goldBright, 0.72);
  ctx.lineWidth = 3;
  ctx.strokeRect(-35, -71, 70, 34);
  ctx.font = font(28, 700, FONT.serif);
  ctx.fillStyle = '#f1d291';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('全真', 0, -53);
  // lower roof with a muted ridge, upper hall & gilded top roof
  roof(ctx, 0, -70, 500, 114, '#0c1d26', { ridge: '#27414a', tiles: true, curve: 0.3 });
  ctx.fillStyle = '#14303a';
  ctx.fillRect(-94, -166, 188, 84);
  for (const wx of [-46, 0, 46]) {
    glow(ctx, wx, -124, 30, '#ffc470', 0.3);
    ctx.fillStyle = 'rgba(244,198,116,0.86)';
    ctx.beginPath();
    ctx.roundRect(wx - 13, -142, 26, 38, 9);
    ctx.fill();
  }
  roof(ctx, 0, -164, 320, 92, '#0d2029', { ridge: '#c9a666', tiles: true, curve: 0.32 });
  ctx.restore();

  // bright ascending path from foreground to the gate / sun
  const pathGlow = 1 - eclipse * 0.55;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(380, 1080);
  ctx.quadraticCurveTo(700, 860, 780, 706);
  ctx.lineTo(910, 706);
  ctx.quadraticCurveTo(980, 880, 1400, 1080);
  ctx.closePath();
  const pg = ctx.createLinearGradient(0, 700, 0, 1080);
  pg.addColorStop(0, `rgba(252,231,182,${0.8 * pathGlow})`);
  pg.addColorStop(0.45, `rgba(197,180,133,${0.64 * pathGlow})`);
  pg.addColorStop(1, 'rgba(52,47,38,0.86)');
  ctx.fillStyle = pg;
  ctx.fill();
  // path flagstones
  ctx.strokeStyle = `rgba(62,46,28,${0.32 * pathGlow})`;
  ctx.lineWidth = 3;
  for (let i = 0; i < 9; i++) {
    const y = 740 + i * 40;
    const w = 40 + i * 24;
    ctx.beginPath();
    ctx.moveTo(846 - w, y);
    ctx.quadraticCurveTo(846, y + 10, 846 + w, y);
    ctx.stroke();
  }
  // cracks spreading as the red silk wraps him
  if (eclipse > 0.05) {
    ctx.strokeStyle = `rgba(24,14,14,${0.8 * eclipse})`;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    for (let i = 0; i < 7; i++) {
      let px = 650 + i * 72;
      let py = 1040 - i * 26;
      ctx.beginPath();
      ctx.moveTo(px, py);
      for (let k = 0; k < 5; k++) {
        px += (rand(41 + i, k) - 0.5) * 90;
        py -= 28 + rand(51 + i, k) * 28;
        ctx.lineTo(px, py);
      }
      ctx.stroke();
      if (i % 2 === 0) {
        // glow through the crack
        ctx.strokeStyle = `rgba(196,46,34,${0.65 * eclipse})`;
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.strokeStyle = `rgba(24,14,14,${0.8 * eclipse})`;
        ctx.lineWidth = 6;
      }
    }
  }
  ctx.restore();
  // ink pines framing the road
  pine(ctx, 104, 892, 1.12, '#0a1c24', { seed: 5, lean: 0.2, highlight: 'rgba(214,226,200,0.36)' });
  pine(ctx, 648, 772, 0.62, '#0b2029', { seed: 9, lean: -0.1, highlight: 'rgba(214,226,200,0.3)' });
  pine(ctx, 1856, 878, 1.02, '#0a1c24', { seed: 13, lean: -0.22, highlight: 'rgba(214,226,200,0.32)' });

  // Yin Zhiping walking the bright road
  const stepX = lerp(770, 840, smoothstep(131.73, 135.2, t));
  glow(ctx, stepX, 700, 230, '#d8f0ff', 0.24);
  halo(ctx, stepX, 560, 240, '#fff0c4', 0.24, t, false);
  yinZhiping(ctx, stepX, 896, 1.5, {
    color: '#eef3ef',
    color2: '#86a6b8',
    rim: '#fff2cc',
    rimAlpha: 0.88,
    t,
    phase: 0.4,
    tilt: Math.sin(t * 2.2) * 0.008,
  });

  // the "red beauty" — a crimson silk figure entering from the right
  const wrap = smoothstep(132.3, 134.35, t);
  const womanA = smoothstep(132.2, 133.0, t);
  if (womanA > 0.01) {
    ctx.save();
    ctx.globalAlpha = womanA * 0.94;
    gracefulFigure(ctx, 1618, 928, 1.24, {
      color: '#b83a2d',
      color2: '#56131a',
      rim: '#ffd79a',
      rimAlpha: 0.72,
      t,
      phase: 1.1,
      flip: true,
      hairFlow: 1.6,
    });
    ctx.restore();
  }
  // red silk ribbons curling around him like a soft snare: slimmer satin streamers
  if (wrap > 0.001) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const drawSilk = (k: number) => {
      const p = ease.inOutCubic(clamp(wrap * (1.16 + k * 0.05) - k * 0.055));
      const sx = 1520 - k * 30;
      const sy = 588 + k * 36;
      const ex = 836 + (k === 1 ? -74 : 26 + k * 24);
      const ey = 700 + (k % 2 === 0 ? -118 + k * 56 : 54 + k * 12);
      const c1x = 1280 - k * 24;
      const c1y = 498 - k * 42;
      const c2x = 1010 + k * 14;
      const c2y = 470 + k * 118;
      const sample = (u: number): [number, number] => {
        const q = 1 - u;
        return [
          q * q * q * sx + 3 * q * q * u * c1x + 3 * q * u * u * c2x + u * u * u * ex,
          q * q * q * sy + 3 * q * q * u * c1y + 3 * q * u * u * c2y + u * u * u * ey,
        ];
      };
      const trace = (ox: number, oy: number, from: number, to: number) => {
        ctx.beginPath();
        const n = 30;
        for (let i = 0; i <= n; i++) {
          const u = from + (to - from) * (i / n);
          const [px, py] = sample(u);
          if (i === 0) ctx.moveTo(px + ox, py + oy);
          else ctx.lineTo(px + ox, py + oy);
        }
      };
      const w = 19 - k * 2.4;
      const main = k % 2 === 0 ? '#c8352c' : '#e0523a';
      // shadow edge
      ctx.strokeStyle = 'rgba(52,10,12,0.6)';
      ctx.lineWidth = w + 5;
      trace(2, 4, 0, p);
      ctx.stroke();
      // body
      ctx.strokeStyle = main;
      ctx.lineWidth = w;
      trace(0, 0, 0, p);
      ctx.stroke();
      // lit centre
      ctx.strokeStyle = 'rgba(255,188,140,0.62)';
      ctx.lineWidth = Math.max(3, w * 0.26);
      trace(-1.5, -2.5, 0, p);
      ctx.stroke();
      // small curl at the tip
      if (p > 0.84) {
        const q = (p - 0.84) / 0.16;
        const [tx, ty] = sample(1);
        ctx.strokeStyle = main;
        ctx.lineWidth = 11 - k * 1.6;
        ctx.beginPath();
        ctx.ellipse(tx + 20, ty - 4, 54 * q, 18 * q, -0.3, 0, Math.PI * 1.6);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,196,150,0.5)';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(tx + 20, ty - 6, 50 * q, 15 * q, -0.3, Math.PI * 0.15, Math.PI * 1.3);
        ctx.stroke();
      }
    };
    for (let k = 0; k < 4; k++) drawSilk(k);
    ctx.restore();
  }
  // red petals drifting in with the silk
  petals(ctx, t, 41, 26, { x0: 700, x1: 2000, y0: -40, y1: 1050, color: '#f2b6ae', color2: '#cc4b3e', alpha: 0.8, fall: 46, wind: 60, size: 11 });
  void eclipse;
  // tint shifts red toward the end
  ctx.fillStyle = linear(ctx, 900, 0, 1920, 0, [
    [0, 'rgba(140,28,24,0)'],
    [1, `rgba(140,28,24,${0.24 * wrap})`],
  ]);
  ctx.fillRect(900, 0, 1020, 1080);
  ctx.fillStyle = radial(ctx, 960, 520, 380, 960, 520, 1260, [
    [0, 'rgba(0,0,0,0)'],
    [0.7, 'rgba(3,7,10,0.18)'],
    [1, 'rgba(3,7,10,0.76)'],
  ]);
  ctx.fillRect(0, 0, 1920, 1080);
}

// ===========================================================================
// Y2: the fall — kneeling in the dark, red silk sinking
// ===========================================================================
function kneelingTaoist(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, t: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  const breathe = Math.sin(t * 1.2) * 1.4;
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.beginPath();
  ctx.ellipse(0, 12, 196, 30, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.36)';
  ctx.beginPath();
  ctx.ellipse(0, 8, 158, 23, 0, 0, TAU);
  ctx.fill();

  // ===== pooled robe on the ground =====
  const robe = ctx.createLinearGradient(-170, -170, 140, 22);
  robe.addColorStop(0, '#dfe7e8');
  robe.addColorStop(0.32, '#a8bac8');
  robe.addColorStop(0.68, '#5c7388');
  robe.addColorStop(1, '#1a2938');
  const poolPath = () => {
    ctx.beginPath();
    ctx.moveTo(-178, 12);
    ctx.bezierCurveTo(-184, -38, -124, -92, -48, -122);
    ctx.bezierCurveTo(-8, -146, 58, -140, 104, -100);
    ctx.bezierCurveTo(148, -60, 172, -12, 168, 12);
    ctx.quadraticCurveTo(0, 30, -178, 12);
    ctx.closePath();
  };
  ctx.fillStyle = robe;
  poolPath();
  ctx.fill();
  ctx.save();
  poolPath();
  ctx.clip();
  // hem trim (blue-grey band with waves)
  ctx.fillStyle = 'rgba(60,90,114,0.72)';
  ctx.beginPath();
  ctx.moveTo(-184, -2);
  ctx.quadraticCurveTo(-80, 16, 20, 8);
  ctx.quadraticCurveTo(110, 4, 176, -4);
  ctx.lineTo(184, 34);
  ctx.lineTo(-190, 34);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = rgba(C.goldPale, 0.5);
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-178, -3);
  ctx.quadraticCurveTo(-80, 14, 20, 6);
  ctx.quadraticCurveTo(110, 2, 174, -6);
  ctx.stroke();
  // folds radiating to the hem
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(18,30,44,0.4)';
  ctx.lineWidth = 4;
  const folds: Array<[number, number, number, number]> = [
    [-30, -70, -104, 0],
    [10, -64, 16, 10],
    [48, -74, 104, 4],
    [-60, -104, -150, 6],
    [70, -96, 148, -2],
  ];
  folds.forEach(([ax, ay, bx, by]) => {
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.quadraticCurveTo((ax + bx) / 2 + 12, (ay + by) / 2, bx, by);
    ctx.stroke();
  });
  ctx.strokeStyle = 'rgba(255,255,255,0.34)';
  ctx.lineWidth = 2.4;
  [[-42, -74, -122, -2], [0, -66, -4, 6], [34, -74, 80, 2]].forEach(([ax, ay, bx, by]) => {
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.quadraticCurveTo((ax + bx) / 2 + 8, (ay + by) / 2, bx, by);
    ctx.stroke();
  });
  ctx.restore();

  // ===== torso bent forward (facing left) =====
  const torsoPath = () => {
    ctx.beginPath();
    ctx.moveTo(-66, -58);
    ctx.bezierCurveTo(-98, -116, -86, -180, -36, -202 + breathe);
    ctx.bezierCurveTo(8, -216 + breathe, 56, -194 + breathe, 72, -150);
    ctx.bezierCurveTo(88, -110, 78, -64, 68, -36);
    ctx.quadraticCurveTo(2, -18, -66, -58);
    ctx.closePath();
  };
  ctx.fillStyle = robe;
  torsoPath();
  ctx.fill();
  ctx.save();
  torsoPath();
  ctx.clip();
  // back lit by the moon, belly in shadow
  ctx.fillStyle = linear(ctx, 10, -200, 80, -40, [
    [0, 'rgba(255,255,255,0.4)'],
    [0.5, 'rgba(30,48,66,0.1)'],
    [1, 'rgba(14,26,40,0.55)'],
  ]);
  ctx.fillRect(0, -220, 100, 200);
  // blue-grey inner robe panel & sash
  ctx.strokeStyle = 'rgba(48,78,104,0.6)';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-22, -190 + breathe);
  ctx.quadraticCurveTo(4, -150, 26, -100);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.68)';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-15, -195 + breathe);
  ctx.quadraticCurveTo(12, -152, 34, -102);
  ctx.stroke();
  // folds across the back
  ctx.strokeStyle = 'rgba(20,34,50,0.36)';
  ctx.lineWidth = 3.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-44, -164 + breathe);
  ctx.quadraticCurveTo(6, -128, 38, -58);
  ctx.moveTo(-56, -136 + breathe);
  ctx.quadraticCurveTo(-10, -104, 22, -34);
  ctx.stroke();
  // sash around waist
  ctx.strokeStyle = '#42657f';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(28, -86);
  ctx.quadraticCurveTo(50, -74, 74, -76);
  ctx.stroke();
  ctx.strokeStyle = rgba(C.goldPale, 0.72);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(30, -90);
  ctx.quadraticCurveTo(50, -79, 72, -81);
  ctx.stroke();
  ctx.restore();

  // ===== arms folded forward on the ground, hands resting in the snow =====
  // far sleeve (under)
  ctx.strokeStyle = '#3f576e';
  ctx.lineWidth = 34;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(22, -140 + breathe);
  ctx.quadraticCurveTo(-44, -94, -98, -20);
  ctx.stroke();
  // near sleeve (over) with folds & cuff
  const sleeveG = ctx.createLinearGradient(-20, -150, -130, -10);
  sleeveG.addColorStop(0, '#d5e0e4');
  sleeveG.addColorStop(0.5, '#9cb0c1');
  sleeveG.addColorStop(1, '#5c7388');
  ctx.strokeStyle = sleeveG;
  ctx.lineWidth = 36;
  ctx.beginPath();
  ctx.moveTo(-18, -132 + breathe);
  ctx.quadraticCurveTo(-80, -100, -128, -26);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(244,248,248,0.5)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-24, -144 + breathe);
  ctx.quadraticCurveTo(-86, -112, -134, -38);
  ctx.stroke();
  // cuff band
  ctx.strokeStyle = '#40617b';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-118, -46);
  ctx.lineTo(-142, -30);
  ctx.stroke();
  // near hand
  ctx.fillStyle = '#d0b093';
  ctx.beginPath();
  ctx.ellipse(-142, -16, 23, 15, 0.3, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(110,72,48,0.5)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-158, -14);
  ctx.quadraticCurveTo(-150, -8, -138, -10);
  ctx.moveTo(-154, -22);
  ctx.quadraticCurveTo(-144, -16, -132, -16);
  ctx.stroke();
  // red thread tangled around his wrist
  const tw = Math.sin(t * 1.8) * 6;
  ctx.strokeStyle = '#b5302b';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-128, -22);
  ctx.quadraticCurveTo(-118, -8, -128, 4);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-128, -14);
  ctx.bezierCurveTo(-90, 20, -20, 26 + tw, 60, 16 + tw * 0.6);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,170,140,0.4)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-128, -16);
  ctx.bezierCurveTo(-90, 18, -20, 24 + tw, 60, 14 + tw * 0.6);
  ctx.stroke();

  // ===== bowed head =====
  ctx.save();
  ctx.translate(-56, -212 + breathe);
  ctx.rotate(-0.46);
  // neck
  ctx.fillStyle = '#c2a68d';
  ctx.beginPath();
  ctx.roundRect(-22, 18, 36, 24, 8);
  ctx.fill();
  // back hair + topknot
  ctx.fillStyle = '#101218';
  ctx.beginPath();
  ctx.ellipse(10, -36, 17, 14.5, 0.1, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#0f1016';
  ctx.beginPath();
  ctx.ellipse(2, -2, 34, 35, -0.05, 0, TAU);
  ctx.fill();
  // lotus crown + hairpin
  ctx.fillStyle = C.goldDark;
  ctx.beginPath();
  ctx.moveTo(-14, -40);
  ctx.quadraticCurveTo(-12, -54, -2, -57);
  ctx.lineTo(3, -50);
  ctx.lineTo(8, -57);
  ctx.quadraticCurveTo(16, -53, 18, -40);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(226,194,126,0.8)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-10, -36);
  ctx.lineTo(34, -28);
  ctx.stroke();
  // face (3/4 looking down-left), pale and drawn
  const faceG = ctx.createLinearGradient(-36, -12, 22, 24);
  faceG.addColorStop(0, '#e5d0ba');
  faceG.addColorStop(0.55, '#cab098');
  faceG.addColorStop(1, '#93725c');
  ctx.fillStyle = faceG;
  ctx.beginPath();
  ctx.moveTo(-24, -8);
  ctx.bezierCurveTo(-18, -26, 8, -28, 22, -12);
  ctx.bezierCurveTo(28, 2, 24, 20, 10, 28);
  ctx.bezierCurveTo(-2, 34, -18, 28, -25, 15);
  ctx.lineTo(-32, 6);
  ctx.quadraticCurveTo(-36, 2, -29, 0);
  ctx.closePath();
  ctx.fill();
  // cheek shadow
  ctx.fillStyle = 'rgba(90,62,48,0.26)';
  ctx.beginPath();
  ctx.ellipse(8, 12, 8, 11, -0.25, 0, TAU);
  ctx.fill();
  // hairline & side lock
  ctx.fillStyle = '#0f1016';
  ctx.beginPath();
  ctx.moveTo(-25, -8);
  ctx.bezierCurveTo(-18, -30, 12, -32, 25, -12);
  ctx.quadraticCurveTo(8, -20, -4, -18);
  ctx.quadraticCurveTo(-15, -15, -25, -8);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(16, -16);
  ctx.quadraticCurveTo(25, -4, 21, 12);
  ctx.quadraticCurveTo(15, 0, 10, -8);
  ctx.closePath();
  ctx.fill();
  // brows drawn together in grief, closed eyes, nose, pale lips
  ctx.strokeStyle = '#2a1d18';
  ctx.lineWidth = 2.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-22, -5);
  ctx.quadraticCurveTo(-14, -9, -6, -5);
  ctx.moveTo(4, -5);
  ctx.quadraticCurveTo(11, -8, 19, -4);
  ctx.stroke();
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-22, 3);
  ctx.quadraticCurveTo(-15, 7, -8, 3);
  ctx.moveTo(5, 3);
  ctx.quadraticCurveTo(11, 6, 17, 2.6);
  ctx.stroke();
  // lashes
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-17, 6);
  ctx.lineTo(-19, 9.6);
  ctx.moveTo(-12, 6.4);
  ctx.lineTo(-12.6, 10);
  ctx.stroke();
  // nose
  ctx.strokeStyle = 'rgba(120,80,58,0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-27, 2);
  ctx.quadraticCurveTo(-32, 8, -27.4, 10.4);
  ctx.stroke();
  // lips
  ctx.fillStyle = '#a87872';
  ctx.beginPath();
  ctx.moveTo(-22, 17.4);
  ctx.quadraticCurveTo(-16, 15.4, -10, 17);
  ctx.quadraticCurveTo(-16, 20.6, -22, 17.4);
  ctx.fill();
  // ear
  ctx.fillStyle = '#bfa188';
  ctx.beginPath();
  ctx.ellipse(20, 3, 5, 8, 0.2, 0, TAU);
  ctx.fill();
  // tear glint at the closed eye
  glow(ctx, -13, 8, 9, '#cfe6ff', 0.5 + 0.2 * Math.sin(t * 2));
  ctx.restore();

  // ===== broken sword lying in the foreground =====
  ctx.save();
  ctx.translate(-196, 16);
  ctx.rotate(0.14);
  // blade
  ctx.strokeStyle = '#2a3742';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-62, 0);
  ctx.lineTo(112, -7);
  ctx.stroke();
  ctx.strokeStyle = '#c3d0d8';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-58, -1);
  ctx.lineTo(110, -8);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-52, -3.4);
  ctx.lineTo(106, -10.4);
  ctx.stroke();
  // jagged broken end
  ctx.fillStyle = '#b9c7d0';
  ctx.beginPath();
  ctx.moveTo(110, -12);
  ctx.lineTo(126, -8);
  ctx.lineTo(116, -4);
  ctx.lineTo(124, 0);
  ctx.lineTo(108, -3);
  ctx.closePath();
  ctx.fill();
  // guard + grip + tassel
  ctx.strokeStyle = C.goldDark;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(-68, -18);
  ctx.lineTo(-56, 14);
  ctx.stroke();
  ctx.strokeStyle = '#3a2a1c';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(-70, 0);
  ctx.lineTo(-98, 6);
  ctx.stroke();
  ctx.fillStyle = C.goldBright;
  ctx.beginPath();
  ctx.arc(-102, 7, 6.5, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#8e2b23';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-104, 12);
  ctx.quadraticCurveTo(-128, 30, -110, 46);
  ctx.stroke();
  ctx.restore();

  // ===== cold moon rim light along back, shoulder and head =====
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(200,228,250,0.62)';
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(-66, -58);
  ctx.bezierCurveTo(-98, -116, -86, -180, -36, -202 + breathe);
  ctx.moveTo(-178, 4);
  ctx.bezierCurveTo(-166, -42, -118, -88, -52, -120);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(200,228,250,0.44)';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(-62, -216 + breathe, 39, -2.3, -0.9);
  ctx.stroke();
  ctx.restore();
}

function yinFallen(ctx: CanvasRenderingContext2D, t: number): void {
  fullGradient(ctx, [
    [0, '#040912'],
    [0.36, '#0c1a2a'],
    [0.66, '#162b3c'],
    [0.86, '#0d1721'],
    [1, '#05080d'],
  ]);
  stars(ctx, t, 17, 130, 470, 0.7);
  // pale broken moon / karmic mirror
  const mx = 1360;
  const my = 300;
  glow(ctx, mx, my, 360, '#a9c9e8', 0.22);
  ctx.save();
  ctx.beginPath();
  ctx.arc(mx, my, 112, 0, TAU);
  ctx.fillStyle = 'rgba(214,230,244,0.82)';
  ctx.fill();
  // cracks
  ctx.strokeStyle = 'rgba(12,26,42,0.82)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  const cracks: Array<Array<[number, number]>> = [
    [[mx - 20, my - 112], [mx - 4, my - 46], [mx - 28, my - 2], [mx + 6, my + 34], [mx - 8, my + 112]],
    [[mx - 4, my - 46], [mx - 58, my - 22], [mx - 78, my - 48]],
    [[mx - 28, my - 2], [mx + 26, my - 16], [mx + 64, my + 12]],
    [[mx + 6, my + 34], [mx + 46, my + 66]],
  ];
  for (const path of cracks) {
    ctx.beginPath();
    path.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
    ctx.stroke();
  }
  ctx.restore();
  cloudBand(ctx, 940, 360, 560, 86, '#9dbbd4', 0.18, 5);
  cloudBand(ctx, 120, 300, 520, 80, '#9dbbd4', 0.14, 9);
  // dark water / shore
  ctx.fillStyle = linear(ctx, 0, 760, 0, 1080, [
    [0, '#132331'],
    [0.4, '#0a131d'],
    [1, '#04070c'],
  ]);
  ctx.beginPath();
  ctx.moveTo(0, 800);
  ctx.quadraticCurveTo(500, 742, 1020, 790);
  ctx.quadraticCurveTo(1500, 826, 1920, 764);
  ctx.lineTo(1920, 1080);
  ctx.lineTo(0, 1080);
  ctx.closePath();
  ctx.fill();
  // water sheen
  ctx.strokeStyle = 'rgba(151,188,218,0.16)';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 10; i++) {
    const yy = 840 + (i % 5) * 34;
    const xx = 1050 + (i * 190) % 760;
    ctx.beginPath();
    ctx.moveTo(xx, yy);
    ctx.quadraticCurveTo(xx + 60, yy - 5, xx + 130 + (i % 3) * 30, yy);
    ctx.stroke();
  }

  // quiet ruined temple on the far shore (left)
  ctx.save();
  ctx.translate(350, 786);
  glow(ctx, 0, -10, 230, '#9cc0dd', 0.12);
  // stone platform & steps
  ctx.fillStyle = '#0a1620';
  ctx.fillRect(-230, -20, 460, 170);
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i % 2 ? '#0f1f2b' : '#0c1a24';
    ctx.fillRect(-246 - i * 14, 150 + i * 12, 492 + i * 28, 11);
  }
  // hall wall & faint cold window
  ctx.fillStyle = '#0e1d29';
  ctx.fillRect(-150, -130, 300, 118);
  glow(ctx, 0, -74, 90, '#9cc0dd', 0.16);
  ctx.fillStyle = 'rgba(150,186,214,0.26)';
  ctx.fillRect(-26, -112, 52, 64);
  ctx.strokeStyle = 'rgba(8,14,20,0.8)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, -112);
  ctx.lineTo(0, -48);
  ctx.moveTo(-26, -80);
  ctx.lineTo(26, -80);
  ctx.stroke();
  // upturned roofs (muted ridges)
  roof(ctx, 0, -14, 520, 118, '#0a1620', { ridge: '#33495b', tiles: true, curve: 0.34 });
  roof(ctx, 0, -126, 350, 92, '#0c1b27', { ridge: '#5d768c', tiles: true, curve: 0.32 });
  // leaning pillar + broken plaque
  ctx.save();
  ctx.translate(196, 138);
  ctx.rotate(0.12);
  ctx.fillStyle = '#0d1c27';
  ctx.fillRect(-21, -300, 42, 300);
  ctx.fillStyle = 'rgba(205,170,108,0.24)';
  ctx.fillRect(-21, -268, 42, 14);
  ctx.restore();
  ctx.restore();
  sealStamp(ctx, 520, 700, 72, '全真', { rot: 0.12, alpha: 0.68, color: '#1c303e', textColor: '#c5d2dd', seed: 4, fontScale: 0.52 });
  pine(ctx, 64, 806, 0.86, '#08131c', { seed: 9, lean: 0.2, alpha: 0.9, highlight: 'rgba(170,200,224,0.3)' });
  mistBand(ctx, 760, 120, '#8fb0ca', 0.16, 5);

  // red silk sinking in the dark water on the right
  const sink = smoothstep(135.6, 138.8, t);
  ctx.save();
  ctx.lineCap = 'round';
  for (let k = 0; k < 3; k++) {
    const a = 0.86 * (1 - sink * 0.58);
    const yy = 852 + k * 22 + sink * (26 + k * 12);
    const path = () => {
      ctx.beginPath();
      ctx.moveTo(1560 - k * 60, yy);
      ctx.bezierCurveTo(1320, yy - 84 + k * 20 + sink * 26, 1040, yy + 20 + k * 14, 860 + k * 40, yy - 24 + sink * 14);
    };
    ctx.strokeStyle = rgba('#4a1214', a);
    ctx.lineWidth = 26 - k * 5;
    path();
    ctx.stroke();
    ctx.strokeStyle = rgba('#9d2b25', a);
    ctx.lineWidth = 18 - k * 4;
    path();
    ctx.stroke();
    ctx.strokeStyle = `rgba(240,170,140,${0.34 * (1 - sink * 0.6)})`;
    ctx.lineWidth = 3.6;
    ctx.save();
    ctx.translate(-1.5, -2.5);
    path();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
  ripples(ctx, 1540, 884, 210, t, '#b8d0e6', 0.28, 4, 0.16, 0.22);
  ripples(ctx, 1100, 892, 120, t + 1.2, '#b8d0e6', 0.2, 3, 0.2, 0.22);

  // kneeling Yin Zhiping
  glow(ctx, 760, 760, 280, '#a9c9e8', 0.14);
  kneelingTaoist(ctx, 790, 920, 1.72, t);

  // grey petals / ash
  petals(ctx, t, 53, 36, { x0: -40, x1: 1960, y0: -40, y1: 1000, color: '#b9c7d3', color2: '#7f8fa0', alpha: 0.56, fall: 34, wind: 18, size: 9, kind: 'petal' });
  dots(ctx, t, 57, 34, { x0: 200, x1: 1800, y0: 420, y1: 900, color: '#a9c3da', alpha: 0.24, minR: 0.8, maxR: 2.6, driftY: -8, twinkle: 0.8 });

  ctx.fillStyle = radial(ctx, 900, 560, 380, 900, 560, 1260, [
    [0, 'rgba(0,0,0,0)'],
    [0.72, 'rgba(2,4,8,0.26)'],
    [1, 'rgba(2,4,8,0.84)'],
  ]);
  ctx.fillRect(0, 0, 1920, 1080);
}

// ===========================================================================
// Y3: Yang Kang — the golden palace and the old spear
// ===========================================================================
function yangChoice(ctx: CanvasRenderingContext2D, t: number): void {
  // Left: the humble birthplace, cold ink & snow
  ctx.fillStyle = linear(ctx, 0, 0, 900, 0, [
    [0, '#0c1820'],
    [0.55, '#1c2e36'],
    [1, '#3d3c32'],
  ]);
  ctx.fillRect(0, 0, 980, 1080);
  // Right: Zhao Prince's palace, gold & crimson
  ctx.fillStyle = linear(ctx, 860, 0, 1920, 0, [
    [0, '#3d1a10'],
    [0.35, '#7a2c16'],
    [0.7, '#bb6a2b'],
    [1, '#3e140d'],
  ]);
  ctx.fillRect(860, 0, 1060, 1080);
  const goldFlood = smoothstep(140.4, 142.4, t);
  glow(ctx, 1480, 440, 640, '#ffc361', 0.34 + goldFlood * 0.14);
  rays(ctx, 1450, 480, 1100, 18, '#ffe2a2', 0.14 + goldFlood * 0.08, t * 0.08, 0.09, 6, 0.34);

  // cold left background mountains + old home silhouette
  inkMountains(ctx, {
    baseY: 780,
    x0: -40,
    x1: 960,
    layers: [
      { height: 380, color: 'rgba(22,42,52,0.8)', roughness: 0.85, peaks: 4, seed: 61 },
      { height: 240, color: 'rgba(14,30,38,0.9)', roughness: 0.7, peaks: 3, seed: 67 },
    ],
  });
  // snow ground on left
  ctx.fillStyle = linear(ctx, 0, 790, 0, 1080, [
    [0, '#394b55'],
    [0.3, '#24343e'],
    [1, '#080d12'],
  ]);
  ctx.beginPath();
  ctx.moveTo(0, 832);
  ctx.quadraticCurveTo(420, 782, 960, 830);
  ctx.lineTo(960, 1080);
  ctx.lineTo(0, 1080);
  ctx.closePath();
  ctx.fill();
  // humble gate & wall
  ctx.save();
  ctx.translate(240, 800);
  ctx.fillStyle = '#14242c';
  ctx.fillRect(-160, -110, 320, 170);
  roof(ctx, 0, -116, 400, 92, '#102029', { ridge: '#77858a', tiles: true, curve: 0.3 });
  ctx.fillStyle = '#0e1a20';
  ctx.beginPath();
  ctx.roundRect(-48, -70, 96, 130, 4);
  ctx.fill();
  ctx.fillStyle = '#738088';
  ctx.beginPath();
  ctx.arc(24, -8, 5, 0, TAU);
  ctx.fill();
  ctx.restore();

  // the old spear planted by the door, faded blue cloth / a broken toy
  ctx.save();
  ctx.translate(512, 886);
  ctx.rotate(0.15 - goldFlood * 0.08);
  ctx.strokeStyle = '#6c5a44';
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 30);
  ctx.lineTo(-8, -350);
  ctx.stroke();
  ctx.fillStyle = '#aeb9bf';
  ctx.beginPath();
  ctx.moveTo(-8, -394);
  ctx.lineTo(-26, -346);
  ctx.lineTo(-8, -352);
  ctx.lineTo(10, -346);
  ctx.closePath();
  ctx.fill();
  // faded red tassel
  ctx.strokeStyle = '#8f3c34';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-8, -342);
  ctx.quadraticCurveTo(28, -320, 24, -276);
  ctx.moveTo(-8, -342);
  ctx.quadraticCurveTo(-34, -326, -32, -292);
  ctx.stroke();
  ctx.restore();
  // folded blue cloth on a rock
  ctx.save();
  ctx.translate(680, 858);
  ctx.fillStyle = '#3a5a70';
  ctx.beginPath();
  ctx.moveTo(-78, 20);
  ctx.quadraticCurveTo(-66, -34, -12, -36);
  ctx.lineTo(70, -22);
  ctx.quadraticCurveTo(92, 4, 70, 24);
  ctx.quadraticCurveTo(0, 42, -78, 20);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(205,225,236,0.3)';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-50, -8);
  ctx.quadraticCurveTo(2, -22, 52, -6);
  ctx.stroke();
  ctx.restore();

  // golden palace on the right
  ctx.save();
  ctx.beginPath();
  ctx.rect(880, 0, 1040, 1080);
  ctx.clip();
  // palace roofs
  roof(ctx, 1350, 600, 900, 160, '#3b130d', { ridge: '#6b2e1a', tiles: true, curve: 0.34 });
  ctx.fillStyle = '#4a160f';
  ctx.fillRect(940, 600, 800, 260);
  roof(ctx, 1380, 430, 500, 112, '#45140e', { ridge: '#f4ca7b', tiles: true, curve: 0.34 });
  ctx.fillStyle = '#541810';
  ctx.fillRect(1180, 430, 400, 100);
  roof(ctx, 1750, 650, 380, 130, '#3b130d', { ridge: '#5a2616', tiles: true, curve: 0.3 });
  // red pillars
  for (const px of [1000, 1150, 1580, 1730, 1870]) {
    const pg = ctx.createLinearGradient(px - 22, 0, px + 22, 0);
    pg.addColorStop(0, '#270b09');
    pg.addColorStop(0.5, '#8d2f1a');
    pg.addColorStop(1, '#260a08');
    ctx.fillStyle = pg;
    ctx.fillRect(px - 21, 250, 42, 650);
    ctx.fillStyle = '#d6a85d';
    ctx.fillRect(px - 28, 270, 56, 18);
  }
  // floor
  ctx.fillStyle = linear(ctx, 0, 820, 0, 1080, [
    [0, '#8f3a1b'],
    [0.35, '#5c2413'],
    [1, '#1b0907'],
  ]);
  ctx.fillRect(900, 852, 1020, 240);
  // lanterns
  for (let i = 0; i < 4; i++) {
    const lx = 1110 + i * 236;
    const ly = 230 + (i % 2) * 40 + Math.sin(t * 1.4 + i) * 5;
    ctx.strokeStyle = '#1a0907';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(lx, 150);
    ctx.lineTo(lx, ly - 32);
    ctx.stroke();
    glow(ctx, lx, ly, 120, '#ffb55a', 0.42);
    ctx.fillStyle = '#e39b45';
    ctx.beginPath();
    ctx.ellipse(lx, ly, 25, 36, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,242,202,0.7)';
    ctx.beginPath();
    ctx.ellipse(lx - 4, ly, 9, 18, 0, 0, TAU);
    ctx.fill();
  }
  // piles of gold ingots & royal gifts at the far right
  for (let i = 0; i < 7; i++) {
    const ix = 1660 + (i % 3) * 74 + (i > 3 ? 28 : 0);
    const iy = 836 - Math.floor(i / 3) * 42;
    glow(ctx, ix, iy, 64, '#ffd27d', 0.26);
    ctx.fillStyle = i % 2 ? '#f1c465' : '#dca744';
    ctx.beginPath();
    ctx.ellipse(ix, iy, 40, 20, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#fff0bf';
    ctx.beginPath();
    ctx.ellipse(ix - 6, iy - 6, 20, 9, 0, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
  ctx.restore();

  // seam brush line
  ctx.save();
  ctx.globalAlpha = 1 - goldFlood * 0.36;
  brushStroke(ctx, 868, -20, 884, 1100, 30, '#07090c', 0.9, 17, 12);
  ctx.restore();

  // Yang Kang, stepping from the old home toward the gold
  const turnP = smoothstep(139.9, 141.2, t);
  const step = smoothstep(140.6, 142.6, t);
  const yx = lerp(902, 1020, step);
  ctx.save();
  glow(ctx, yx + 20, 640, 300, '#ffd07d', 0.22 + turnP * 0.2);
  halo(ctx, yx, 590, 220, '#ffe1a1', 0.26 * turnP, t, false);
  yangKang(ctx, yx, 942, 1.56, {
    color: '#e8b750',
    color2: '#86501d',
    rim: '#fff3c9',
    rimAlpha: 0.9,
    flip: true,
    fan: true,
    crown: false,
    t,
    phase: 0.6,
  });

  // the golden sleeve of Prince Zhao lowering a crown onto his head
  const place = ease.outCubic(clamp((t - 140.1) / 1.7));
  const headTopY = 942 - 330 * 1.56;
  const crownX = lerp(yx + 320, yx, place);
  const crownY = lerp(150, headTopY - 16, place);
  const armA = 1 - smoothstep(142.05, 142.72, t);
  if (armA > 0.01) {
    const handX = crownX + 62;
    const handY = crownY - 16;
    const p0: [number, number] = [2000, 20];
    const p1: [number, number] = [lerp(1820, handX + 340, place), lerp(120, handY - 110, place)];
    const p2: [number, number] = [lerp(1790, handX + 170, place), lerp(160, handY - 10, place)];
    const p3: [number, number] = [handX + 26, handY + 2];
    const sample = (u: number): [number, number, number, number] => {
      const q = 1 - u;
      const x = q * q * q * p0[0] + 3 * q * q * u * p1[0] + 3 * q * u * u * p2[0] + u * u * u * p3[0];
      const y = q * q * q * p0[1] + 3 * q * q * u * p1[1] + 3 * q * u * u * p2[1] + u * u * u * p3[1];
      const dx = 3 * q * q * (p1[0] - p0[0]) + 6 * q * u * (p2[0] - p1[0]) + 3 * u * u * (p3[0] - p2[0]);
      const dy = 3 * q * q * (p1[1] - p0[1]) + 6 * q * u * (p2[1] - p1[1]) + 3 * u * u * (p3[1] - p2[1]);
      const l = Math.hypot(dx, dy) || 1;
      return [x, y, dx / l, dy / l];
    };
    const widthAt = (u: number) => lerp(124, 64, ease.inOutSine(u)) + Math.sin(u * Math.PI) * 14;
    ctx.save();
    ctx.globalAlpha *= armA;
    // ribbon geometry
    const topEdge: Array<[number, number]> = [];
    const botEdge: Array<[number, number]> = [];
    const N = 34;
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      const [x, y, tx, ty] = sample(u);
      const w = widthAt(u) / 2;
      const nx = -ty;
      const ny = tx;
      topEdge.push([x - nx * w * 0.95, y - ny * w * 0.95]);
      botEdge.push([x + nx * w, y + ny * w]);
    }
    const ribbon = () => {
      ctx.beginPath();
      topEdge.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      for (let i = botEdge.length - 1; i >= 0; i--) ctx.lineTo(botEdge[i][0], botEdge[i][1]);
      ctx.closePath();
    };
    // soft shadow under the sleeve
    ctx.save();
    ctx.translate(14, 24);
    ctx.fillStyle = 'rgba(30,8,6,0.34)';
    ribbon();
    ctx.fill();
    ctx.restore();
    // brocade fill: gold gradient across the sleeve (top lit, bottom in shade)
    const sg = ctx.createLinearGradient(0, 40, 0, 520);
    sg.addColorStop(0, '#fff0bd');
    sg.addColorStop(0.3, '#f2c76d');
    sg.addColorStop(0.62, '#d79a3f');
    sg.addColorStop(1, '#96601f');
    ctx.fillStyle = sg;
    ribbon();
    ctx.fill();
    ctx.strokeStyle = 'rgba(86,44,14,0.8)';
    ctx.lineWidth = 4;
    ctx.stroke();
    // folds & shadow along the lower edge (clipped to sleeve)
    ctx.save();
    ribbon();
    ctx.clip();
    ctx.fillStyle = 'rgba(84,40,12,0.36)';
    ctx.beginPath();
    botEdge.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    for (let i = botEdge.length - 1; i >= 0; i--) ctx.lineTo(botEdge[i][0] - 20, botEdge[i][1] - 46);
    ctx.closePath();
    ctx.fill();
    // long fold lines following the arm
    ctx.lineCap = 'round';
    for (const [off, w, al] of [[-0.34, 5, 0.42], [0.02, 7, 0.34], [0.38, 4.5, 0.3]] as Array<[number, number, number]>) {
      ctx.strokeStyle = `rgba(104,56,18,${al})`;
      ctx.lineWidth = w;
      ctx.beginPath();
      for (let i = 0; i <= N; i++) {
        const u = i / N;
        const [x, y, tx, ty] = sample(u);
        const w2 = widthAt(u) / 2;
        const px = x + -ty * w2 * off;
        const py = y + tx * w2 * off;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    // lit ridge along the top
    ctx.strokeStyle = 'rgba(255,248,220,0.62)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      const [x, y, tx, ty] = sample(u);
      const w2 = widthAt(u) / 2;
      const px = x - -ty * w2 * 0.8;
      const py = y - tx * w2 * 0.8;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    // embroidered roundels along the sleeve
    ctx.strokeStyle = 'rgba(150,86,26,0.55)';
    ctx.fillStyle = 'rgba(255,232,170,0.4)';
    for (const u of [0.34, 0.52, 0.7, 0.86]) {
      const [x, y, tx, ty] = sample(u);
      const cxr = x - ty * 6;
      const cyr = y + tx * 6;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cxr, cyr, 17, 0, TAU);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cxr, cyr, 6, 0, TAU);
      ctx.fill();
      for (let k = 0; k < 4; k++) {
        const a2 = (k / 4) * TAU + 0.5;
        ctx.beginPath();
        ctx.arc(cxr + Math.cos(a2) * 17, cyr + Math.sin(a2) * 17, 3.4, 0, TAU);
        ctx.stroke();
      }
    }
    ctx.restore();
    // crimson cuff band + gold border near the wrist
    const cuffA = sample(0.9);
    const cuffB = sample(1.0);
    for (const [cu, ww, col, lw] of [[0.9, 0.52, '#8c211c', 26], [0.875, 0.5, '#e7b75e', 7], [0.985, 0.48, '#e7b75e', 6]] as Array<[number, number, string, number]>) {
      const [x, y, tx, ty] = cu === 1.0 ? cuffB : cu === 0.9 ? cuffA : sample(cu);
      const w2 = widthAt(cu) / 2 * ww;
      ctx.strokeStyle = col;
      ctx.lineWidth = lw;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x + ty * w2, y - tx * w2);
      ctx.lineTo(x - ty * w2, y + tx * w2);
      ctx.stroke();
    }
    // hand emerging from the cuff, fingers curling over the crown
    ctx.fillStyle = '#e3bf9f';
    ctx.beginPath();
    ctx.ellipse(handX + 6, handY + 2, 30, 23, 0.2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,238,214,0.45)';
    ctx.beginPath();
    ctx.ellipse(handX + 2, handY - 4, 17, 9, 0.25, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#e3bf9f';
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    for (let k = 0; k < 3; k++) {
      ctx.beginPath();
      ctx.moveTo(handX - 6 - k * 4, handY + 2 + k * 5);
      ctx.quadraticCurveTo(handX - 26 - k * 4, handY + 8 + k * 6, handX - 32 - k * 3, handY + 20 + k * 5);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(132,84,54,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(handX + 8, handY + 6, 17, 0.2, 1.5);
    ctx.stroke();
    ctx.restore();
  }
  // the crown (hovering, lowered, then worn)
  ctx.save();
  ctx.translate(crownX, crownY);
  ctx.rotate(lerp(0.22, 0, place));
  ctx.scale(0.92, 0.92);
  glow(ctx, 0, 0, 140, '#ffd37f', 0.5);
  // base band
  ctx.fillStyle = C.goldDark;
  ctx.beginPath();
  ctx.roundRect(-56, 8, 112, 20, 7);
  ctx.fill();
  // five peaks
  ctx.fillStyle = linear(ctx, 0, -58, 0, 24, [[0, '#fff1c2'], [0.45, '#f0c25e'], [1, '#a8722c']]);
  ctx.beginPath();
  ctx.moveTo(-50, 16);
  ctx.lineTo(-42, -20);
  ctx.lineTo(-24, -2);
  ctx.lineTo(-12, -34);
  ctx.lineTo(0, -6);
  ctx.lineTo(12, -34);
  ctx.lineTo(24, -2);
  ctx.lineTo(42, -20);
  ctx.lineTo(50, 16);
  ctx.quadraticCurveTo(0, 4, -50, 16);
  ctx.closePath();
  ctx.fill();
  // lit facets
  ctx.fillStyle = 'rgba(255,248,220,0.55)';
  ctx.beginPath();
  ctx.moveTo(-42, -20);
  ctx.lineTo(-24, -2);
  ctx.lineTo(-30, 8);
  ctx.lineTo(-48, -4);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, -6);
  ctx.lineTo(12, -34);
  ctx.lineTo(18, -4);
  ctx.lineTo(6, 8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = rgba(C.goldPale, 0.92);
  ctx.lineWidth = 3.4;
  ctx.lineJoin = 'round';
  ctx.stroke();
  // band highlight + gems
  ctx.strokeStyle = rgba(C.goldBright, 0.9);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-54, 12);
  ctx.quadraticCurveTo(0, 22, 54, 12);
  ctx.stroke();
  ctx.fillStyle = C.vermilionBright;
  ctx.beginPath();
  ctx.arc(0, 2, 8, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#8cc7b5';
  ctx.beginPath();
  ctx.arc(-28, 4, 5, 0, TAU);
  ctx.arc(28, 4, 5, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,248,224,0.95)';
  for (const [px, py, pr] of [[-42, -22, 4.4], [0, -10, 5], [12, -36, 4], [-12, -36, 4], [42, -22, 4.4]] as Array<[number, number, number]>) {
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, TAU);
    ctx.fill();
  }
  // dangling bead strings at the sides
  ctx.strokeStyle = rgba(C.goldBright, 0.9);
  ctx.lineWidth = 2.4;
  for (const sd of [-1, 1]) {
    const sw = Math.sin(t * 1.8 + sd) * 2.4;
    ctx.beginPath();
    ctx.moveTo(sd * 56, 20);
    ctx.quadraticCurveTo(sd * 62 + sw, 40, sd * 58 + sw, 58);
    ctx.stroke();
    ctx.fillStyle = C.vermilionBright;
    ctx.beginPath();
    ctx.arc(sd * 58 + sw, 62, 4.2, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
  ctx.restore();

  // old cloth and spear fade as he turns away (ink dissolve)
  if (goldFlood > 0.05) {
    ctx.save();
    ctx.globalAlpha = 1 - goldFlood * 0.25;
    // drifting old cloth threads / ashes
    petals(ctx, t, 61, 20, { x0: 300, x1: 900, y0: 520, y1: 1000, color: '#7c8c96', color2: '#aab7bd', alpha: 0.34, fall: 22, wind: 40, size: 8, kind: 'leaf' });
    ctx.restore();
  }
  // golden coins / petals raining in from the right
  petals(ctx, t, 71, 32, { x0: 900, x1: 2000, y0: -40, y1: 1050, color: '#ffe2a1', color2: '#e8b24f', alpha: 0.76, fall: 56, wind: -42, size: 11 });
  // vignette
  ctx.fillStyle = radial(ctx, 1000, 540, 380, 1000, 540, 1260, [
    [0, 'rgba(0,0,0,0)'],
    [0.72, 'rgba(5,4,4,0.18)'],
    [1, 'rgba(5,4,4,0.8)'],
  ]);
  ctx.fillRect(0, 0, 1920, 1080);
}

// ===========================================================================
// Y4: the end of the road — empty gold robe at the ruined temple
// ===========================================================================
function ruinedTemple(ctx: CanvasRenderingContext2D, t: number): void {
  fullGradient(ctx, [
    [0, '#03070d'],
    [0.34, '#0a1622'],
    [0.62, '#182a36'],
    [0.8, '#27323a'],
    [1, '#0a0d11'],
  ]);
  stars(ctx, t, 19, 100, 420, 0.46);
  glow(ctx, 1500, 250, 300, '#b8d4ed', 0.24);
  ctx.fillStyle = 'rgba(231,240,244,0.8)';
  ctx.beginPath();
  ctx.arc(1500, 250, 50, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(6,15,28,0.92)';
  ctx.beginPath();
  ctx.arc(1520, 236, 46, 0, TAU);
  ctx.fill();
  cloudBand(ctx, 1000, 300, 560, 86, '#a3bdd2', 0.18, 4);

  // distant ruined city wall
  ctx.fillStyle = 'rgba(11,21,31,0.86)';
  ctx.beginPath();
  ctx.moveTo(0, 700);
  for (let x = 0; x <= 1920; x += 28) {
    ctx.lineTo(x, 700 - 42 * Math.abs(Math.sin(x * 0.0035 + 0.6)) - 12 * Math.sin(x * 0.011));
  }
  ctx.lineTo(1920, 820);
  ctx.lineTo(0, 820);
  ctx.closePath();
  ctx.fill();

  // snowfield
  ctx.fillStyle = linear(ctx, 0, 720, 0, 1080, [
    [0, '#3b4b57'],
    [0.3, '#26353f'],
    [0.72, '#131e27'],
    [1, '#070b10'],
  ]);
  ctx.beginPath();
  ctx.moveTo(0, 822);
  ctx.quadraticCurveTo(470, 770, 980, 810);
  ctx.quadraticCurveTo(1480, 842, 1920, 786);
  ctx.lineTo(1920, 1080);
  ctx.lineTo(0, 1080);
  ctx.closePath();
  ctx.fill();
  // cold snow ridges
  ctx.strokeStyle = 'rgba(210,226,238,0.2)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(140 + i * 360, 874 + (i % 2) * 28);
    ctx.quadraticCurveTo(360 + i * 360, 846 + (i % 2) * 28, 620 + i * 360, 878 + (i % 2) * 28);
    ctx.stroke();
  }

  // ruined 铁枪庙 (Iron Spear Temple) silhouette — broken roof & beams
  ctx.save();
  ctx.translate(1060, 790);
  ctx.fillStyle = '#07111a';
  ctx.fillRect(-320, -84, 640, 190);
  // broken roof slabs
  ctx.save();
  ctx.translate(-130, -110);
  ctx.rotate(0.22);
  roof(ctx, -70, 0, 390, 104, '#08121b', { ridge: '#526473', tiles: true, curve: 0.3 });
  ctx.restore();
  ctx.save();
  ctx.translate(190, -96);
  ctx.rotate(-0.34);
  roof(ctx, 60, 0, 330, 92, '#08121b', { ridge: '#526473', tiles: true, curve: 0.3 });
  ctx.restore();
  // exposed rafters
  ctx.strokeStyle = '#09131b';
  ctx.lineWidth = 16;
  ctx.lineCap = 'round';
  for (let i = -4; i <= 4; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 46, -90);
    ctx.lineTo(i * 58, -190 - (i % 2) * 30);
    ctx.stroke();
  }
  // central broken plaque
  ctx.save();
  ctx.translate(16, -58);
  ctx.rotate(-0.08);
  ctx.fillStyle = '#101b23';
  ctx.strokeStyle = 'rgba(160,176,188,0.36)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(-108, -44, 216, 84, 4);
  ctx.fill();
  ctx.stroke();
  ctx.font = font(48, 700, FONT.brush);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  tracked(ctx, '铁枪庙', 0, 2, 8, { align: 'center', fill: 'rgba(196,208,218,0.72)' });
  ctx.restore();
  // doorway black
  ctx.fillStyle = '#03070b';
  ctx.beginPath();
  ctx.roundRect(-68, -50, 136, 156, 5);
  ctx.fill();
  // leaning pillars
  for (const [px, rot] of [[-290, -0.14], [298, 0.1]] as Array<[number, number]>) {
    ctx.save();
    ctx.translate(px, 40);
    ctx.rotate(rot);
    ctx.fillStyle = '#0a151d';
    ctx.fillRect(-22, -210, 44, 250);
    ctx.fillStyle = 'rgba(165,183,198,0.2)';
    ctx.fillRect(-22, -170, 44, 12);
    ctx.restore();
  }
  ctx.restore();

  // iron spear stuck in the snow, right of centre
  ctx.save();
  ctx.translate(1480, 892);
  ctx.rotate(0.15);
  ctx.strokeStyle = '#1d2831';
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-14, -470);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(171,194,212,0.32)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-4, 0);
  ctx.lineTo(-16, -450);
  ctx.stroke();
  ctx.fillStyle = '#8c9ca8';
  ctx.beginPath();
  ctx.moveTo(-16, -524);
  ctx.lineTo(-36, -470);
  ctx.lineTo(-16, -478);
  ctx.lineTo(4, -470);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // the fallen golden robe — empty, spread on the snow
  ctx.save();
  ctx.translate(930, 892);
  // dim golden ember glow fading
  glow(ctx, 0, -40, 280, '#f0b858', 0.2 + 0.04 * Math.sin(t * 2));
  // snow hollow beneath the robe
  ctx.fillStyle = 'rgba(122,150,176,0.36)';
  ctx.beginPath();
  ctx.ellipse(0, 32, 264, 34, 0, 0, TAU);
  ctx.fill();
  const brocade = ctx.createLinearGradient(-190, -160, 190, 44);
  brocade.addColorStop(0, '#f6d689');
  brocade.addColorStop(0.3, '#d4a354');
  brocade.addColorStop(0.68, '#966330');
  brocade.addColorStop(1, '#4a2d13');
  // ===== left sleeve laid out on the snow =====
  ctx.fillStyle = brocade;
  ctx.beginPath();
  ctx.moveTo(-64, -98);
  ctx.bezierCurveTo(-136, -104, -198, -70, -232, -24);
  ctx.quadraticCurveTo(-212, 4, -174, -4);
  ctx.bezierCurveTo(-136, -18, -100, -36, -58, -36);
  ctx.closePath();
  ctx.fill();
  // crimson cuff lining peeking out
  ctx.fillStyle = '#8e2620';
  ctx.beginPath();
  ctx.moveTo(-232, -24);
  ctx.quadraticCurveTo(-214, 0, -182, -6);
  ctx.quadraticCurveTo(-200, -14, -212, -34);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = rgba(C.goldPale, 0.72);
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-226, -28);
  ctx.quadraticCurveTo(-208, -4, -178, -10);
  ctx.stroke();
  // ===== right sleeve =====
  ctx.fillStyle = brocade;
  ctx.beginPath();
  ctx.moveTo(70, -104);
  ctx.bezierCurveTo(146, -114, 206, -74, 242, -26);
  ctx.quadraticCurveTo(218, 4, 180, -6);
  ctx.bezierCurveTo(140, -22, 104, -40, 62, -40);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8e2620';
  ctx.beginPath();
  ctx.moveTo(242, -26);
  ctx.quadraticCurveTo(222, 0, 188, -8);
  ctx.quadraticCurveTo(208, -16, 220, -36);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = rgba(C.goldPale, 0.72);
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(236, -30);
  ctx.quadraticCurveTo(216, -6, 184, -12);
  ctx.stroke();

  // ===== main collapsed body =====
  const bodyPath = () => {
    ctx.beginPath();
    ctx.moveTo(-152, 24);
    ctx.bezierCurveTo(-154, -28, -114, -88, -58, -114);
    ctx.bezierCurveTo(-24, -132, 28, -140, 76, -114);
    ctx.bezierCurveTo(122, -86, 156, -40, 170, 24);
    ctx.quadraticCurveTo(60, 56, -40, 50);
    ctx.quadraticCurveTo(-110, 46, -152, 24);
    ctx.closePath();
  };
  ctx.fillStyle = brocade;
  bodyPath();
  ctx.fill();
  ctx.save();
  bodyPath();
  ctx.clip();
  // deep shadow in the collapse (right & bottom)
  ctx.fillStyle = linear(ctx, 0, -120, 150, 40, [
    [0, 'rgba(40,18,8,0)'],
    [0.55, 'rgba(40,18,8,0.24)'],
    [1, 'rgba(24,10,6,0.6)'],
  ]);
  ctx.fillRect(-20, -150, 210, 220);
  // crimson lining at the opening
  ctx.fillStyle = '#8f2620';
  ctx.beginPath();
  ctx.moveTo(-112, -58);
  ctx.quadraticCurveTo(-52, -110, 20, -106);
  ctx.quadraticCurveTo(-20, -82, -52, -38);
  ctx.quadraticCurveTo(-84, -30, -112, -58);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = rgba(C.goldBright, 0.8);
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(-112, -58);
  ctx.quadraticCurveTo(-52, -110, 20, -106);
  ctx.stroke();
  // empty collar: a dark hole where the neck used to be
  ctx.fillStyle = 'rgba(6,6,8,0.9)';
  ctx.beginPath();
  ctx.ellipse(-18, -78, 40, 25, 0.36, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = rgba(C.goldBright, 0.85);
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.ellipse(-18, -78, 40, 25, 0.36, 0, TAU);
  ctx.stroke();
  // embroidered collar band
  ctx.strokeStyle = 'rgba(255,236,186,0.4)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(-18, -78, 50, 34, 0.36, 0.2, 2.4);
  ctx.stroke();
  // folds & gold trims
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(58,28,10,0.45)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(44, -98);
  ctx.quadraticCurveTo(64, -40, 104, 28);
  ctx.moveTo(-34, -34);
  ctx.quadraticCurveTo(-10, 10, 22, 48);
  ctx.moveTo(94, -70);
  ctx.quadraticCurveTo(116, -20, 148, 28);
  ctx.stroke();
  ctx.strokeStyle = rgba(C.goldPale, 0.6);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(58, -92);
  ctx.quadraticCurveTo(80, -40, 118, 24);
  ctx.moveTo(-48, -26);
  ctx.quadraticCurveTo(-24, 12, 6, 46);
  ctx.stroke();
  // roundels drifting across the brocade
  ctx.strokeStyle = 'rgba(255,226,160,0.48)';
  ctx.lineWidth = 3;
  for (const [mx, my] of [[36, -32], [88, -12], [118, 20], [-60, -20]] as Array<[number, number]>) {
    ctx.beginPath();
    ctx.arc(mx, my, 13, 0, TAU);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(mx, my, 4.6, 0, TAU);
    ctx.stroke();
  }
  // royal belt, loosened, with jade plaque
  ctx.strokeStyle = '#571b15';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(-44, 8);
  ctx.quadraticCurveTo(20, 30, 96, 14);
  ctx.stroke();
  ctx.strokeStyle = rgba(C.goldBright, 0.8);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-42, 3);
  ctx.quadraticCurveTo(20, 24, 94, 9);
  ctx.stroke();
  ctx.fillStyle = '#7fb9a8';
  ctx.beginPath();
  ctx.roundRect(20, 10, 24, 18, 5);
  ctx.fill();
  ctx.strokeStyle = C.goldBright;
  ctx.lineWidth = 2.6;
  ctx.strokeRect(20, 10, 24, 18);
  ctx.restore();
  // snow dusting settled on the shoulder and folds
  ctx.fillStyle = 'rgba(214,229,240,0.62)';
  ctx.beginPath();
  ctx.ellipse(22, -124, 86, 15, -0.12, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-104, -92, 40, 10, -0.5, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(146, -78, 36, 9, 0.6, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(214,229,240,0.4)';
  ctx.beginPath();
  ctx.ellipse(66, -46, 56, 10, 0.1, 0, TAU);
  ctx.fill();
  ctx.restore();

  // fallen crown in the snow
  ctx.save();
  ctx.translate(1178, 916);
  ctx.rotate(0.42);
  ctx.fillStyle = '#d8a343';
  ctx.beginPath();
  ctx.moveTo(-44, 14);
  ctx.lineTo(-36, -26);
  ctx.lineTo(-17, -4);
  ctx.lineTo(0, -38);
  ctx.lineTo(17, -4);
  ctx.lineTo(36, -26);
  ctx.lineTo(44, 14);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,235,190,0.55)';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();
  // scattered gold pieces losing their shine
  for (let i = 0; i < 8; i++) {
    const cx = 770 + i * 72 + rand(31, i) * 40;
    const cy = 936 + rand(32, i) * 34;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rand(33, i) * 2);
    ctx.fillStyle = i % 2 ? 'rgba(200,156,78,0.7)' : 'rgba(156,126,72,0.62)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 17, 9, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  // crows on the ruined eaves
  for (const [bx, by, bs] of [[840, 566, 0.75], [1220, 588, 0.62]] as Array<[number, number, number]>) {
    ctx.save();
    ctx.translate(bx, by);
    ctx.scale(bs, bs);
    ctx.fillStyle = '#060b10';
    ctx.beginPath();
    ctx.ellipse(0, 0, 34, 17, -0.2, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-28, -15, 12, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-38, -14);
    ctx.lineTo(-56, -8);
    ctx.lineTo(-37, -6);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(24, 4);
    ctx.lineTo(58, 18);
    ctx.lineTo(28, 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // footprints leading from the robe to the dark doorway
  for (let i = 0; i < 7; i++) {
    const fp = i / 6;
    const fx = lerp(980, 1050, fp) + Math.sin(i * 2.1) * 16;
    const fy = lerp(960, 870, fp);
    ctx.fillStyle = `rgba(6,12,18,${0.5 - fp * 0.25})`;
    ctx.beginPath();
    ctx.ellipse(fx, fy, 13 - fp * 5, 5.5 - fp * 2, 0.2, 0, TAU);
    ctx.fill();
  }

  // Guo Jing, small at the left edge, watching his sworn brother's end
  guoJing(ctx, 250, 924, 1.2, {
    color: '#26384a',
    color2: '#0b131c',
    rim: '#e1c08d',
    rimAlpha: 0.58,
    cloak: true,
    hat: true,
    t,
    phase: 0.4,
  });

  // snow & wind
  windLines(ctx, t, 43, 8, { color: '#d5e4f0', alpha: 0.24, speed: 560, width: 3, y0: 420, y1: 860, dir: 1 });
  snow(ctx, t, 73, 130, { alpha: 0.84, speed: 72, wind: 34, size: 2.4 });
  // floating grey ash and a single fading golden ember
  for (let i = 0; i < 14; i++) {
    const ph = (t * (0.12 + rand(41, i) * 0.12) + rand(42, i)) % 1;
    const px = 860 + rand(43, i) * 290 + Math.sin(t + i) * 20;
    const py = 870 - ph * 330;
    glow(ctx, px, py, 18, '#ffc16a', (1 - ph) * 0.26);
  }
  ctx.fillStyle = radial(ctx, 900, 560, 380, 900, 560, 1260, [
    [0, 'rgba(0,0,0,0)'],
    [0.72, 'rgba(2,4,7,0.24)'],
    [1, 'rgba(2,4,7,0.86)'],
  ]);
  ctx.fillRect(0, 0, 1920, 1080);
}

export function drawYinYang(f: Frame, t: number): void {
  const ctx = f.ctx;
  fillAll(ctx, '#05080d');
  // Y1 → Y2 around 135.57
  if (t < 136.02) {
    const outA = 1 - smoothstep(135.34, 135.78, t);
    ctx.save();
    ctx.globalAlpha = outA;
    yinBright(ctx, t);
    ctx.restore();
  }
  if (t > 135.2 && t < 139.66) {
    const a = smoothstep(135.34, 135.78, t) * (1 - smoothstep(139.18, 139.58, t));
    ctx.save();
    ctx.globalAlpha = a;
    yinFallen(ctx, t);
    ctx.restore();
  }
  // Y3: Yang Kang chooses gold (139.406 → 143.243)
  if (t > 139.1 && t < 143.6) {
    const a = smoothstep(139.18, 139.58, t) * (1 - smoothstep(143.02, 143.42, t));
    ctx.save();
    ctx.globalAlpha = a;
    yangChoice(ctx, t);
    ctx.restore();
  }
  // Y4: 穷途末路 (143.243 → 147.114)
  if (t > 142.95) {
    const a = smoothstep(143.02, 143.42, t);
    ctx.save();
    ctx.globalAlpha = a;
    ruinedTemple(ctx, t);
    ctx.restore();
  }
}
