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
  sideShade,
  bottomShade,
  roof,
  windLines,
} from '../art/common';
import { guoJing } from '../art/figures';
import { getHookState, giantChar, hookWords, stampBurst, type HookState } from '../art/lyrics';

function baseGradient(ctx: CanvasRenderingContext2D, c0: string, c1: string, c2: string): void {
  fullGradient(ctx, [
    [0, c0],
    [0.42, c1],
    [0.78, c2],
    [1, '#090405'],
  ]);
  ctx.fillStyle = radial(ctx, 1380, 500, 140, 1380, 500, 900, [
    [0, 'rgba(255,192,88,0.26)'],
    [0.5, 'rgba(170,54,30,0.18)'],
    [1, 'rgba(10,4,5,0)'],
  ]);
  ctx.fillRect(0, 0, 1920, 1080);
}

/** Six gilded "eyes"/mirrors drinking in the sight of him. */
function goldenEyes(ctx: CanvasRenderingContext2D, t: number, alpha: number): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  const cx = 1000;
  const cy = 580;
  for (let i = 0; i < 7; i++) {
    const ang = (i / 7) * TAU + t * 0.24 * (i % 2 ? 1 : -1);
    const rad = 300 + (i % 3) * 72;
    const ex = cx + Math.cos(ang) * rad * 1.36;
    const ey = cy + Math.sin(ang) * rad * 0.6;
    if (ex < 820) continue; // keep the text zone clear
    const r = 34 + (i % 2) * 10;
    ctx.save();
    ctx.translate(ex, ey);
    ctx.scale(1.5, 0.8);
    // outer ring
    ctx.strokeStyle = 'rgba(247,211,135,0.62)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.stroke();
    ctx.fillStyle = 'rgba(245,231,203,0.86)';
    ctx.beginPath();
    ctx.arc(0, 0, r - 9, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#6e2a18';
    ctx.beginPath();
    ctx.arc(Math.sin(t * 1.3 + i) * 3, Math.cos(t * 1.1 + i) * 2, r * 0.36, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,247,228,0.8)';
    ctx.beginPath();
    ctx.arc(-r * 0.15, -r * 0.15, r * 0.1, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Pair 0 — 他們稱我為俠 / 欲窺我絕世武功
// ---------------------------------------------------------------------------
function pair0(ctx: CanvasRenderingContext2D, t: number, st: HookState, a: number): void {
  ctx.save();
  ctx.globalAlpha = a;
  baseGradient(ctx, '#150607', '#451010', '#1c0707');
  rays(ctx, 1380, 500, 1300, 20, '#ffc56a', 0.14, t * 0.14, 0.1, 5, 0.36);
  // big red seal circle behind the huge glyph
  ctx.strokeStyle = 'rgba(224,177,96,0.24)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(1380, 500, 348, 0, TAU);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(1380, 500, 390, 0, TAU);
  ctx.strokeStyle = 'rgba(224,177,96,0.12)';
  ctx.stroke();

  // spotlight cone from top-right onto Guo Jing
  const cone = ctx.createLinearGradient(1500, 60, 980, 780);
  cone.addColorStop(0, 'rgba(255,225,170,0.3)');
  cone.addColorStop(0.5, 'rgba(255,213,140,0.11)');
  cone.addColorStop(1, 'rgba(255,213,140,0)');
  ctx.fillStyle = cone;
  ctx.beginPath();
  ctx.moveTo(1510, 60);
  ctx.lineTo(1620, 80);
  ctx.lineTo(1240, 1000);
  ctx.lineTo(700, 1000);
  ctx.closePath();
  ctx.fill();
  // light pool
  glow(ctx, 1000, 860, 380, '#ffd38b', 0.24);

  // crowd at the bottom, hands rising like reeds
  crowd(ctx, { x0: 40, x1: 760, yBase: 1070, count: 16, seed: 51, color: '#0d0505', alpha: 0.94, minH: 180, maxH: 300, t, bob: 6, arms: 0.74, hats: 0.22, lanterns: 0.2, rim: '#ffc375', rimAlpha: 0.4 });
  crowd(ctx, { x0: 1500, x1: 1920, yBase: 1070, count: 8, seed: 57, color: '#0d0505', alpha: 0.9, minH: 170, maxH: 280, t, bob: 5, arms: 0.7, hats: 0.22, lanterns: 0.22, rim: '#ffc375', rimAlpha: 0.4 });

  // Guo Jing, small in the spotlight
  const sway = Math.sin(t * 1.4) * 4;
  ctx.save();
  ctx.translate(1000 + sway, 0);
  glow(ctx, 0, 600, 280, '#ffe4b0', 0.2);
  guoJing(ctx, 0, 948, 1.36, {
    color: '#394b5e',
    color2: '#111a24',
    rim: '#ffe0a8',
    rimAlpha: 0.82,
    cloak: true,
    t,
    phase: 0.4,
  });
  ctx.restore();

  goldenEyes(ctx, t, 0.92);

  // golden sparks / coins
  dots(ctx, t, 61, 40, { x0: 760, x1: 1750, y0: 160, y1: 900, color: '#ffd88f', alpha: 0.5, minR: 1, maxR: 3.4, driftY: -18, driftX: 8, twinkle: 0.8 });
  sideShade(ctx, 'left', 980, '#080303', 0.86);
  bottomShade(ctx, 240, '#050202', 0.7);
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Pair 1 — 他們拜我為俠 / 說我心與眾不同
// ---------------------------------------------------------------------------
function pair1(ctx: CanvasRenderingContext2D, t: number, st: HookState, a: number): void {
  ctx.save();
  ctx.globalAlpha = a;
  fullGradient(ctx, [
    [0, '#190708'],
    [0.36, '#4d1310'],
    [0.68, '#8f3b1c'],
    [0.86, '#4a1710'],
    [1, '#130506'],
  ]);
  // radiant sun / halo behind him
  const cx = 985;
  const cy = 560;
  glow(ctx, cx, cy, 620, '#ffcb6f', 0.36);
  rays(ctx, cx, cy, 1180, 22, '#ffe0a0', 0.16, t * 0.1, 0.08, 7, 0.34);
  // halo rings
  halo(ctx, cx, cy, 330, '#ffe1a0', 0.62, t, true);
  ctx.strokeStyle = 'rgba(248,212,140,0.4)';
  ctx.lineWidth = 2;
  for (let k = 0; k < 3; k++) {
    ctx.beginPath();
    ctx.arc(cx, cy, 330 + k * 40 + Math.sin(t * 1.1 + k) * 5, 0, TAU);
    ctx.stroke();
  }
  // clouds
  cloudBand(ctx, 760, 330, 500, 80, '#ffdca0', 0.2, 4);
  cloudBand(ctx, 860, 760, 520, 86, '#ffdca0', 0.16, 9);

  // crowd kneeling / raising hands
  crowd(ctx, { x0: 40, x1: 880, yBase: 1080, count: 18, seed: 61, color: '#120606', alpha: 0.95, minH: 190, maxH: 300, t, bob: 8, arms: 0.82, hats: 0.2, lanterns: 0.16, rim: '#ffd08a', rimAlpha: 0.38 });
  crowd(ctx, { x0: 1180, x1: 1920, yBase: 1080, count: 14, seed: 67, color: '#120606', alpha: 0.93, minH: 180, maxH: 290, t, bob: 8, arms: 0.85, hats: 0.2, lanterns: 0.18, rim: '#ffd08a', rimAlpha: 0.38 });

  // palanquin platform carrying him
  const lift = 730 + Math.sin(t * 2.4) * 7;
  ctx.save();
  ctx.translate(985, lift);
  // carrying arms / poles
  ctx.strokeStyle = '#3c1a11';
  ctx.lineWidth = 20;
  ctx.lineCap = 'round';
  for (let k = -2; k <= 2; k++) {
    ctx.beginPath();
    ctx.moveTo(k * 88, 36);
    ctx.lineTo(k * 78, 170);
    ctx.stroke();
  }
  // platform
  ctx.fillStyle = '#300f0d';
  ctx.beginPath();
  ctx.roundRect(-238, -2, 476, 46, 10);
  ctx.fill();
  ctx.fillStyle = '#d3a158';
  ctx.beginPath();
  ctx.roundRect(-246, -12, 492, 16, 8);
  ctx.fill();
  ctx.fillStyle = '#8f2a1c';
  ctx.beginPath();
  ctx.roundRect(-206, 44, 412, 18, 8);
  ctx.fill();
  // hanging red drapes with gold tassels
  for (let k = -3; k <= 3; k++) {
    const dx = k * 66;
    ctx.fillStyle = k % 2 ? '#a63325' : '#7e1f1b';
    ctx.beginPath();
    ctx.moveTo(dx - 28, -8);
    ctx.lineTo(dx + 28, -8);
    ctx.quadraticCurveTo(dx + 20 + Math.sin(t * 2 + k) * 4, 50, dx + Math.sin(t * 2.3 + k) * 8, 94);
    ctx.quadraticCurveTo(dx - 20, 52, dx - 28, -8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(246,206,130,0.6)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(dx + Math.sin(t * 2.3 + k) * 8 - 6, 96);
    ctx.lineTo(dx + Math.sin(t * 2.3 + k) * 8, 116);
    ctx.stroke();
  }
  ctx.restore();

  // Guo Jing standing on the palanquin
  const arrA = smoothstep(89.02, 89.7, t);
  ctx.save();
  ctx.translate(cx, lift - 8);
  guoJing(ctx, 0, 0, 1.24, {
    color: '#324659',
    color2: '#0e1721',
    rim: '#ffe6b4',
    rimAlpha: 0.9,
    cloak: true,
    t,
    phase: 0.6,
  });
  // gold cloak / halo behind shoulders
  ctx.restore();

  // heart light "与众不同" (brighter on second line)
  const line2 = smoothstep(91.425, 91.9, t);
  if (line2 > 0.01) {
    const hx = cx - 4;
    const hy = lift - 8 - 166 * 1.24;
    glow(ctx, hx, hy, 90 + line2 * 180, '#ffb554', 0.5 * line2);
    glow(ctx, hx, hy, 42 + line2 * 30, '#fff0c0', 0.8 * line2);
    glow(ctx, hx, hy, 16 + line2 * 8, '#e94c2d', 0.8 * line2);
    // thin rays from the heart
    rays(ctx, hx, hy, 560, 16, '#ffe5aa', 0.2 * line2, t * 0.2, 0.1, 13, 0.26);
    // rising golden sparks
    for (let i = 0; i < 22; i++) {
      const ph = (t * (0.35 + rand(81, i) * 0.3) + rand(82, i)) % 1;
      const px = hx + Math.sin(i * 2.3 + t) * (30 + ph * 230);
      const py = hy - ph * 360;
      ctx.fillStyle = rgba('#ffe1a1', (1 - ph) * 0.76 * line2);
      ctx.beginPath();
      ctx.arc(px, py, 1.8 + rand(83, i) * 3.4, 0, TAU);
      ctx.fill();
    }
  } else {
    // small warm core already present
    glow(ctx, cx - 4, lift - 8 - 166 * 1.24, 36, '#ffcf8c', 0.5 + 0.15 * Math.sin(t * 3));
  }

  // gold confetti / petals raining
  for (let i = 0; i < 34; i++) {
    const ph = (t * (0.18 + rand(71, i) * 0.24) + rand(72, i)) % 1;
    const px = 480 + rand(73, i) * 1340 + Math.sin(t * 1.2 + i) * 30;
    const py = ph * 840 - 20;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(t * (0.6 + rand(74, i)) + i);
    ctx.globalAlpha = (0.35 + rand(75, i) * 0.5) * a;
    ctx.fillStyle = i % 3 === 0 ? '#f6dc9e' : i % 3 === 1 ? '#e35a3c' : '#f3b199';
    ctx.beginPath();
    ctx.ellipse(0, 0, 8 + rand(76, i) * 8, 3.8 + rand(77, i) * 2.5, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  void arrA;

  sideShade(ctx, 'left', 980, '#070303', 0.9);
  bottomShade(ctx, 220, '#050202', 0.64);
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Pair 2 — 他們逼我為俠 / 謀劃出名就功成
// ---------------------------------------------------------------------------
function pair2(ctx: CanvasRenderingContext2D, t: number, st: HookState, a: number): void {
  ctx.save();
  ctx.globalAlpha = a;
  baseGradient(ctx, '#0d0506', '#2a0b0c', '#170607');
  // blood-red sun / pressure disc
  glow(ctx, 1330, 470, 640, '#ff9950', 0.2);
  // heavy downward beams (the weight of the title)
  ctx.save();
  ctx.globalCompositeOperation = 'multiply';
  for (let i = 0; i < 5; i++) {
    const x = 1080 + i * 130;
    const g = ctx.createLinearGradient(0, 0, 0, 900);
    g.addColorStop(0, 'rgba(0,0,0,0.6)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x - 22, 0);
    ctx.lineTo(x + 22, 0);
    ctx.lineTo(x + 74, 900);
    ctx.lineTo(x - 74, 900);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // advisors / planners in the background
  ctx.save();
  ctx.translate(0, 20);
  crowd(ctx, { x0: 560, x1: 1220, yBase: 600, count: 5, seed: 91, color: '#190b0c', alpha: 0.86, minH: 250, maxH: 320, t, bob: 1.5, hats: 0.9, rim: '#e0a35d', rimAlpha: 0.22 });
  ctx.restore();

  // golden abacus + scrolls at left-center background (谋划)
  ctx.save();
  ctx.globalAlpha *= 0.72;
  ctx.translate(690, 280);
  ctx.rotate(-0.08);
  ctx.strokeStyle = '#d5a157';
  ctx.lineWidth = 9;
  ctx.strokeRect(-150, -80, 300, 170);
  ctx.lineWidth = 2;
  for (let r = 0; r < 4; r++) {
    const yy = -55 + r * 38;
    ctx.beginPath();
    ctx.moveTo(-150, yy);
    ctx.lineTo(150, yy);
    ctx.stroke();
    for (let k = 0; k < 9; k++) {
      const xx = -128 + k * 32 + ((r + k) % 3 === 0 ? Math.sin(t * 2 + k) * 6 : 0);
      ctx.fillStyle = k % 2 ? '#e8bd72' : '#a53325';
      ctx.beginPath();
      ctx.ellipse(xx, yy, 11, 14, 0, 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();

  // taut strings pulling from above and from the sides
  const gx = 985;
  const gy = 964;
  const anchorPoints: Array<[number, number, number, number]> = [
    // target x,y (roughly shoulders, wrists, waist on the figure) from source top
    [960, 640, 470, 130],
    [1010, 646, 840, 120],
    [930, 760, 1280, 140],
    [1050, 770, 1630, 150],
    [900, 900, 260, 690],
    [1090, 890, 1760, 720],
  ];
  const tug = Math.sin(t * 8.2) * 7;
  anchorPoints.forEach(([tx, ty, sx, sy], i) => {
    const ex = tx + Math.sin(t * 6 + i * 1.7) * 5 + (i % 2 ? tug : -tug) * 0.4;
    const ey = ty + Math.cos(t * 5 + i) * 4;
    // sagging curved rope with tension
    ctx.strokeStyle = i < 2 ? 'rgba(244,208,138,0.82)' : i < 4 ? 'rgba(230,219,198,0.58)' : 'rgba(190,58,44,0.8)';
    ctx.lineWidth = i < 2 ? 4 : 3;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo((sx + ex) / 2 + 20, (sy + ey) / 2 - 10, ex, ey);
    ctx.stroke();
    // a tugging hand or pulley at the source
    if (sy < 200) {
      glow(ctx, sx, sy, 42, '#ffc475', 0.26);
      ctx.fillStyle = '#2a1110';
      ctx.beginPath();
      ctx.arc(sx, sy, 30, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#d5a35d';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(sx, sy, 30, 0, TAU);
      ctx.stroke();
      // two characters as a label
      ctx.fillStyle = '#f1cf92';
      ctx.font = font(22, 700, FONT.serif);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const labels = ['約', '詔', '金', '名', '恩', '債'];
      ctx.fillText(labels[i], sx, sy + 1);
    }
  });

  // pressure lines / cracks under his feet
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.strokeStyle = '#f0c680';
  ctx.lineWidth = 3;
  for (let k = 0; k < 8; k++) {
    const ang = (k / 8) * TAU + 0.2;
    ctx.beginPath();
    ctx.moveTo(gx + Math.cos(ang) * 150, gy - 6 + Math.sin(ang) * 24);
    ctx.lineTo(gx + Math.cos(ang) * (230 + (k % 3) * 30), gy - 6 + Math.sin(ang) * 44);
    ctx.stroke();
  }
  ctx.restore();

  // Guo Jing, pulled taut, leaning under the weight
  ctx.save();
  ctx.translate(gx, gy);
  ctx.rotate(Math.sin(t * 4.5) * 0.018 - 0.04);
  guoJing(ctx, 0, 0, 1.46, {
    color: '#3a4858',
    color2: '#111923',
    rim: '#f2bf7a',
    rimAlpha: 0.74,
    cloak: true,
    bow: false,
    t,
    phase: 0.2,
  });
  ctx.restore();

  // falling gold coins (price of fame)
  for (let i = 0; i < 20; i++) {
    const ph = (t * (0.24 + rand(91, i) * 0.3) + rand(92, i)) % 1;
    const px = 560 + rand(93, i) * 900;
    const py = 190 + ph * 660;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(ph * 9 + i);
    ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(ph * 9 + i)));
    ctx.globalAlpha = 0.8 * (1 - ph * 0.35);
    ctx.fillStyle = '#f2c66e';
    ctx.beginPath();
    ctx.ellipse(0, 0, 13, 13, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#9a6724';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();
  }

  sideShade(ctx, 'left', 1000, '#050203', 0.93);
  ctx.fillStyle = linear(ctx, 0, 820, 0, 1080, [
    [0, 'rgba(5,2,2,0)'],
    [1, 'rgba(5,2,2,0.8)'],
  ]);
  ctx.fillRect(0, 820, 1920, 260);
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Pair 3 — 那我索性為俠 / 以此來拯救蒼生
// ---------------------------------------------------------------------------
function pair3(ctx: CanvasRenderingContext2D, t: number, st: HookState, a: number): void {
  ctx.save();
  ctx.globalAlpha = a;
  fullGradient(ctx, [
    [0, '#1b0808'],
    [0.34, '#53160f'],
    [0.62, '#a23d1d'],
    [0.82, '#d98542'],
    [1, '#3a120c'],
  ]);
  // dawn light behind him
  const cx = 980;
  const cy = 590;
  glow(ctx, cx, cy, 760, '#ffd07e', 0.36);
  rays(ctx, cx, cy, 1280, 22, '#ffe2a6', 0.18, t * 0.09, 0.08, 11, 0.34);

  // burning city / people in need along the horizon
  ctx.save();
  ctx.globalAlpha *= 0.92;
  // smoke pillars
  for (let i = 0; i < 5; i++) {
    const sx = 520 + i * 178;
    const g = ctx.createLinearGradient(sx, 760, sx + 80, 380);
    g.addColorStop(0, 'rgba(32,14,10,0.64)');
    g.addColorStop(1, 'rgba(32,14,10,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(sx - 58, 780);
    ctx.quadraticCurveTo(sx - 20 + Math.sin(t * 0.8 + i) * 26, 590, sx + 16, 400);
    ctx.quadraticCurveTo(sx + 70, 600, sx + 76, 780);
    ctx.closePath();
    ctx.fill();
  }
  // simple rooftops
  for (let i = 0; i < 4; i++) {
    const rx = 620 + i * 236;
    ctx.fillStyle = '#2a100d';
    ctx.fillRect(rx - 54, 810, 108, 110);
    ctx.beginPath();
    ctx.moveTo(rx - 82, 816);
    ctx.quadraticCurveTo(rx - 28, 790, rx, 758);
    ctx.quadraticCurveTo(rx + 28, 790, rx + 82, 816);
    ctx.quadraticCurveTo(rx, 830, rx - 82, 816);
    ctx.closePath();
    ctx.fill();
    flame(ctx, rx - 6 + Math.sin(t * 3 + i) * 8, 800, 30 + (i % 2) * 10, t + i, 4 + i, ['#ffe0a0', '#ff7c33'], 0.92);
  }
  ctx.restore();

  // people reaching up (苍生) along the base, lit warm from the right
  crowd(ctx, { x0: 500, x1: 1320, yBase: 930, count: 16, seed: 77, color: '#1b0908', alpha: 0.92, minH: 150, maxH: 238, t, bob: 4, arms: 0.72, hats: 0.25, rim: '#ffd28b', rimAlpha: 0.5 });
  // right side families/refugees
  crowd(ctx, { x0: 1450, x1: 1920, yBase: 950, count: 10, seed: 79, color: '#1b0908', alpha: 0.8, minH: 130, maxH: 200, t, bob: 3, arms: 0.45, hats: 0.3, rim: '#ffd28b', rimAlpha: 0.4 });

  // broken strings still trailing from his wrists, held in his own hands
  const gx = 985;
  const gy = 976;
  ctx.save();
  const fl = Math.sin(t * 3.2) * 16;
  for (let k = 0; k < 4; k++) {
    ctx.strokeStyle = k % 2 ? 'rgba(245,209,140,0.72)' : 'rgba(206,62,46,0.82)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(gx - 150 - k * 8, 760 + k * 6);
    ctx.bezierCurveTo(gx - 300 - k * 30, 730 + fl, gx - 380 - k * 24, 840 - fl * 0.6, gx - 470 - k * 40, 790 + fl);
    ctx.stroke();
  }
  for (let k = 0; k < 3; k++) {
    ctx.strokeStyle = 'rgba(245,209,140,0.64)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(gx + 120, 650 + k * 14);
    ctx.bezierCurveTo(gx + 270, 600 + fl * 0.5, gx + 320, 740 + k * 20, gx + 430 + k * 30, 690 - fl);
    ctx.stroke();
  }
  ctx.restore();

  // Guo Jing — no longer dragged; he steps forward, bow in hand
  ctx.save();
  glow(ctx, gx, gy - 200, 360, '#ffe2a6', 0.28);
  guoJing(ctx, gx, gy, 1.52, {
    color: '#2d4358',
    color2: '#0d1722',
    rim: '#fff0c3',
    rimAlpha: 0.95,
    cloak: true,
    bow: true,
    t,
    phase: 0.8,
  });
  // warm heart light
  const hx = gx - 20 * 1.52;
  const hy = gy - 150 * 1.52;
  glow(ctx, hx, hy, 80, '#ffb454', 0.5);
  glow(ctx, hx, hy, 28, '#ffe9b3', 0.86);
  ctx.restore();

  // golden leaves / sparks drifting up
  for (let i = 0; i < 28; i++) {
    const ph = (t * (0.22 + rand(101, i) * 0.26) + rand(102, i)) % 1;
    const px = 520 + rand(103, i) * 1040 + Math.sin(t * 1.2 + i) * 24;
    const py = 900 - ph * 700;
    ctx.fillStyle = rgba(i % 3 === 0 ? '#ffe5ad' : '#f7c070', (1 - ph) * 0.66);
    ctx.beginPath();
    ctx.arc(px, py, 1.8 + rand(104, i) * 3.2, 0, TAU);
    ctx.fill();
  }

  sideShade(ctx, 'left', 1020, '#090303', 0.94);
  bottomShade(ctx, 240, '#060303', 0.74);
  ctx.restore();
}

const PAIR_FNS = [pair0, pair1, pair2, pair3];

export function drawHook1(f: Frame, t: number): void {
  const ctx = f.ctx;
  fillAll(ctx, '#0a0506');
  const st = getHookState(t, 24, 31);
  if (!st) return;
  const cur = st.pair;
  const pIn = smoothstep(st.pairStart, st.pairStart + 0.24, t);
  // crossfade from the previous pair during the first 0.24s
  if (cur > 0 && pIn < 0.999) {
    const prev = getHookState(st.pairStart - 0.02, 24, 31);
    if (prev) {
      ctx.save();
      ctx.globalAlpha = 1 - pIn;
      PAIR_FNS[prev.pair](ctx, t, prev, 1);
      ctx.restore();
    }
  }
  ctx.save();
  ctx.globalAlpha = pIn;
  PAIR_FNS[cur](ctx, t, st, 1);
  ctx.restore();

  // typography
  if (f.captions) {
    // giant 俠
    const reveal = clamp((t - st.pairStart) / 0.3);
    const crack = cur === 2 ? 0.2 * smoothstep(93.0, 95.2, t) : 0;
    giantChar(ctx, '俠', 1378, 500, 480, {
      alpha: 1,
      reveal,
      glow: 0.62,
      palette: cur === 2 ? 'cracked' : 'gold',
      cracks: crack,
      t,
      seed: 5,
      rot: cur === 1 ? -0.02 : 0,
    });
    // stamp ring burst at the start of each pair
    stampBurst(ctx, 1378, 500, t, st.pairStart + 0.02, 480, '#f8dc9a', 5 + cur);
    // left text block
    hookWords(ctx, st, t, {
      x: 112,
      y: 436,
      size: 88,
      secondSize: 60,
      color: '#fbf1de',
      accent: cur === 2 ? '#f0b874' : '#f5d28c',
    });
  }
  // warm flash at the very start / outgoing end
  const enter = 1 - smoothstep(85.185, 85.52, t);
  if (enter > 0.001) {
    ctx.fillStyle = `rgba(255,226,170,${enter * 0.34})`;
    ctx.fillRect(0, 0, 1920, 1080);
  }
}
