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
  ctx.translate(370, 718);
  ctx.fillStyle = '#0f222b';
  ctx.fillRect(-210, -70, 420, 180);
  roof(ctx, 0, -76, 480, 116, '#0c1d26', { ridge: '#c8a260', tiles: true, curve: 0.3 });
  ctx.fillStyle = '#132730';
  ctx.fillRect(-90, -170, 180, 74);
  roof(ctx, 0, -170, 310, 92, '#0d2029', { ridge: '#d0ac6b', tiles: true, curve: 0.32 });
  // doors
  ctx.fillStyle = '#f0ca84';
  ctx.beginPath();
  ctx.roundRect(-54, -40, 108, 138, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(40,25,15,0.6)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, -38);
  ctx.lineTo(0, 98);
  ctx.stroke();
  verticalText(ctx, '全真', 0, 22, 36, 10, '#f1d291', { font: font(36, 700, FONT.serif) });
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
  // pines left/right
  for (const [px, py, ps] of [[100, 760, 1.0], [640, 700, 0.6], [1860, 740, 0.9]] as Array<[number, number, number]>) {
    ctx.save();
    ctx.translate(px, py);
    ctx.scale(ps, ps);
    ctx.fillStyle = '#091b22';
    ctx.fillRect(-10, -10, 20, 130);
    for (let k = 0; k < 4; k++) {
      ctx.beginPath();
      ctx.ellipse(0, -40 - k * 52, 110 - k * 14, 24, 0, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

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
  // red silk ribbons curling around him like a soft snare
  if (wrap > 0.001) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.globalCompositeOperation = 'source-over';
    const silkPaths = 3;
    for (let k = 0; k < silkPaths; k++) {
      const p = ease.inOutCubic(clamp(wrap * (1.12 + k * 0.05) - k * 0.06));
      const sx = 1520 - k * 34;
      const sy = 614 + k * 42;
      // control points: a gentle S-curve from her hand to wrap around his waist/shoulder
      const ex = 836 + (k === 1 ? -66 : 38 + k * 22);
      const ey = 678 + (k === 1 ? 64 : -96 + k * 76);
      ctx.globalAlpha = 0.94;
      ctx.strokeStyle = k === 1 ? '#dd4f38' : '#b9332b';
      ctx.lineWidth = 28 - k * 5;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      const c1x = 1280;
      const c1y = 528 - k * 56;
      const c2x = 1030;
      const c2y = 498 + k * 112;
      const c1p = lerp(sx, c1x, p);
      const c1py = lerp(sy, c1y, p);
      const c2p = lerp(sx, c2x, p);
      const c2py = lerp(sy, c2y, p);
      const exp = lerp(sx, ex, p);
      const eyp = lerp(sy, ey, p);
      ctx.bezierCurveTo(c1p, c1py, c2p, c2py, exp, eyp);
      ctx.stroke();
      // silk sheen
      ctx.strokeStyle = 'rgba(255,200,152,0.5)';
      ctx.lineWidth = 4;
      ctx.stroke();
      // little curled end of the silk around him
      if (p > 0.82) {
        const q = (p - 0.82) / 0.18;
        ctx.strokeStyle = k === 1 ? '#dd4f38' : '#b9332b';
        ctx.lineWidth = 16 - k * 3;
        ctx.beginPath();
        ctx.ellipse(ex + 22, ey - 6, 64 * q, 22 * q, -0.28, 0, Math.PI * 1.55);
        ctx.stroke();
      }
    }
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
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.36)';
  ctx.beginPath();
  ctx.ellipse(0, 8, 160, 24, 0, 0, TAU);
  ctx.fill();
  // pooled robe
  const robe = ctx.createLinearGradient(-150, -160, 120, 20);
  robe.addColorStop(0, '#8498a8');
  robe.addColorStop(0.4, '#5b7182');
  robe.addColorStop(1, '#16222e');
  ctx.fillStyle = robe;
  ctx.beginPath();
  ctx.moveTo(-170, 10);
  ctx.bezierCurveTo(-176, -40, -120, -96, -48, -120);
  ctx.bezierCurveTo(-8, -142, 54, -136, 98, -98);
  ctx.bezierCurveTo(142, -58, 166, -10, 162, 10);
  ctx.quadraticCurveTo(0, 26, -170, 10);
  ctx.closePath();
  ctx.fill();
  // torso bent forward (facing left)
  ctx.fillStyle = robe;
  ctx.beginPath();
  ctx.moveTo(-70, -62);
  ctx.bezierCurveTo(-96, -120, -84, -178, -38, -196);
  ctx.bezierCurveTo(4, -210, 52, -190, 68, -150);
  ctx.bezierCurveTo(82, -112, 74, -68, 66, -42);
  ctx.quadraticCurveTo(2, -24, -70, -62);
  ctx.closePath();
  ctx.fill();
  // robe folds
  ctx.strokeStyle = 'rgba(12,20,28,0.4)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (const [ax, ay, bx, by] of [[-30, -70, -90, -4], [10, -64, 14, -2], [48, -74, 92, -4]] as Array<[number, number, number, number]>) {
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.quadraticCurveTo((ax + bx) / 2 + 10, (ay + by) / 2, bx, by);
    ctx.stroke();
  }
  // arms folded forward on the ground
  ctx.strokeStyle = '#7d92a3';
  ctx.lineWidth = 30;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-18, -138);
  ctx.quadraticCurveTo(-86, -100, -128, -26);
  ctx.stroke();
  ctx.fillStyle = '#d1b494';
  ctx.beginPath();
  ctx.ellipse(-136, -20, 17, 12, 0.3, 0, TAU);
  ctx.fill();
  // bowed head
  ctx.save();
  ctx.translate(-62, -220);
  ctx.rotate(-0.42);
  // bun + hairpin
  ctx.fillStyle = '#101218';
  ctx.beginPath();
  ctx.ellipse(10, -34, 17, 14, 0.1, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, -2, 33, 34, -0.05, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(214,188,140,0.65)';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-8, -34);
  ctx.lineTo(28, -26);
  ctx.stroke();
  // face, eyes downcast
  ctx.fillStyle = '#bea48a';
  ctx.beginPath();
  ctx.ellipse(-10, 2, 24, 27, -0.2, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#1f1714';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-28, 2);
  ctx.quadraticCurveTo(-20, 6, -13, 2);
  ctx.moveTo(-20, 15);
  ctx.quadraticCurveTo(-14, 17, -8, 14);
  ctx.stroke();
  ctx.restore();
  // broken sword lying in the foreground
  ctx.save();
  ctx.translate(-190, 12);
  ctx.rotate(0.16);
  ctx.strokeStyle = '#b8c6ce';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(118, -8);
  ctx.stroke();
  ctx.strokeStyle = '#4c5d6b';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(138, -12);
  ctx.lineTo(182, -6);
  ctx.moveTo(162, -26);
  ctx.lineTo(150, 8);
  ctx.stroke();
  ctx.strokeStyle = '#8e2b23';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-8, 4);
  ctx.quadraticCurveTo(-32, 22, -12, 36);
  ctx.stroke();
  ctx.restore();
  // cold rim light
  ctx.strokeStyle = 'rgba(190,222,248,0.55)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-70, -62);
  ctx.bezierCurveTo(-96, -120, -84, -178, -38, -196);
  ctx.moveTo(-170, 4);
  ctx.bezierCurveTo(-160, -40, -112, -86, -52, -116);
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

  // collapsed temple silhouette on the left
  ctx.save();
  ctx.translate(370, 770);
  ctx.rotate(-0.05);
  ctx.fillStyle = '#0a1620';
  ctx.fillRect(-220, -30, 440, 190);
  ctx.save();
  ctx.rotate(-0.16);
  roof(ctx, 0, -50, 530, 126, '#0a1620', { ridge: '#4c6273', tiles: true, curve: 0.34 });
  ctx.restore();
  // leaning pillar
  ctx.rotate(0.16);
  ctx.fillStyle = '#0d1c27';
  ctx.fillRect(196, -170, 42, 330);
  ctx.fillStyle = 'rgba(205,170,108,0.24)';
  ctx.fillRect(196, -138, 42, 14);
  ctx.restore();
  // broken sign plaque
  sealStamp(ctx, 330, 590, 74, '全真', { rot: -0.14, alpha: 0.55, color: '#1c303e', textColor: '#bdcad5', seed: 4, fontScale: 0.52 });

  // red silk sinking in dark water on the right
  const sink = smoothstep(135.6, 138.8, t);
  ctx.save();
  ctx.lineCap = 'round';
  for (let k = 0; k < 2; k++) {
    const a = 0.72 * (1 - sink * 0.55);
    ctx.strokeStyle = rgba('#9d2b25', a);
    ctx.lineWidth = 36 - k * 12;
    ctx.beginPath();
    ctx.moveTo(1480 - k * 70, 842 + k * 26);
    ctx.bezierCurveTo(1220, 760 + k * 60 + sink * 44, 960, 900 + k * 28, 760 + k * 50, 820 + k * 32);
    ctx.stroke();
    ctx.strokeStyle = `rgba(240,170,140,${0.3 * (1 - sink * 0.6)})`;
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  ctx.restore();
  ripples(ctx, 1490, 866, 190, t, '#b8d0e6', 0.26, 4, 0.18, 0.24);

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
  roof(ctx, 1350, 600, 900, 160, '#3b130d', { ridge: '#f0c473', tiles: true, curve: 0.34 });
  ctx.fillStyle = '#4a160f';
  ctx.fillRect(940, 600, 800, 260);
  roof(ctx, 1380, 430, 500, 112, '#45140e', { ridge: '#f4ca7b', tiles: true, curve: 0.34 });
  ctx.fillStyle = '#541810';
  ctx.fillRect(1180, 430, 400, 100);
  roof(ctx, 1750, 650, 380, 130, '#3b130d', { ridge: '#e8ba6b', tiles: true, curve: 0.3 });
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
  const crownX = lerp(yx + 310, yx, place);
  const crownY = lerp(170, headTopY - 18, place);
  const armA = 1 - smoothstep(142.05, 142.72, t);
  if (armA > 0.01) {
    const handX = crownX + 84;
    const handY = crownY + 24;
    ctx.save();
    ctx.globalAlpha *= armA;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#b9812f';
    ctx.lineWidth = 86;
    ctx.beginPath();
    ctx.moveTo(1990, 222);
    ctx.quadraticCurveTo(lerp(1800, handX + 250, place), lerp(260, crownY + 34, place), handX, handY);
    ctx.stroke();
    ctx.strokeStyle = '#eec36b';
    ctx.lineWidth = 58;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,238,186,0.5)';
    ctx.lineWidth = 10;
    ctx.stroke();
    // crimson cuff
    ctx.save();
    ctx.translate(handX + 24, handY - 2);
    ctx.rotate(0.22);
    ctx.fillStyle = '#8e2320';
    ctx.beginPath();
    ctx.ellipse(0, 0, 24, 50, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
    // hand
    ctx.fillStyle = '#e2bd9d';
    ctx.beginPath();
    ctx.ellipse(handX - 18, handY + 2, 34, 24, -0.16, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  // the crown (hovering, lowered, then worn)
  ctx.save();
  ctx.translate(crownX, crownY);
  ctx.rotate(lerp(0.24, 0, place));
  ctx.scale(0.9, 0.9);
  glow(ctx, 0, 0, 130, '#ffd37f', 0.5);
  ctx.fillStyle = '#f2c35f';
  ctx.beginPath();
  ctx.moveTo(-52, 22);
  ctx.lineTo(-42, -34);
  ctx.lineTo(-20, -4);
  ctx.lineTo(0, -48);
  ctx.lineTo(20, -4);
  ctx.lineTo(42, -34);
  ctx.lineTo(52, 22);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,244,210,0.72)';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#b33025';
  ctx.beginPath();
  ctx.arc(0, 4, 9, 0, TAU);
  ctx.fill();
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

  // the fallen golden robe — empty
  ctx.save();
  ctx.translate(930, 890);
  // dim golden ember glow fading
  glow(ctx, 0, -40, 260, '#f0b858', 0.18 + 0.04 * Math.sin(t * 2));
  // robe heap
  const heap = ctx.createLinearGradient(-150, -150, 160, 30);
  heap.addColorStop(0, '#d6a143');
  heap.addColorStop(0.5, '#996324');
  heap.addColorStop(1, '#4a2b10');
  ctx.fillStyle = heap;
  ctx.beginPath();
  ctx.moveTo(-176, 28);
  ctx.bezierCurveTo(-158, -44, -100, -118, -28, -130);
  ctx.bezierCurveTo(38, -144, 98, -102, 132, -44);
  ctx.bezierCurveTo(162, 2, 176, 24, 166, 36);
  ctx.quadraticCurveTo(60, 58, -40, 48);
  ctx.quadraticCurveTo(-120, 46, -176, 28);
  ctx.closePath();
  ctx.fill();
  // empty collar opening (dark hole)
  ctx.fillStyle = 'rgba(8,7,8,0.84)';
  ctx.beginPath();
  ctx.ellipse(14, -84, 34, 22, 0.2, 0, TAU);
  ctx.fill();
  // crimson lining
  ctx.fillStyle = '#8f2620';
  ctx.beginPath();
  ctx.moveTo(-94, -80);
  ctx.quadraticCurveTo(-32, -114, 32, -98);
  ctx.quadraticCurveTo(-24, -88, -60, -42);
  ctx.closePath();
  ctx.fill();
  // gold trim folds
  ctx.strokeStyle = 'rgba(255,224,150,0.58)';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(132, -44);
  ctx.quadraticCurveTo(86, 18, 160, 34);
  ctx.moveTo(-96, -88);
  ctx.quadraticCurveTo(-22, 10, 42, 46);
  ctx.moveTo(-30, -130);
  ctx.quadraticCurveTo(-76, -50, -164, 26);
  ctx.stroke();
  // white snow dusting over the robe
  ctx.fillStyle = 'rgba(214,229,240,0.5)';
  ctx.beginPath();
  ctx.ellipse(40, -122, 75, 15, -0.15, 0, TAU);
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
