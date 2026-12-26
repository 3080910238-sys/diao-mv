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
  dunes,
  eagle,
  inkBlob,
  inkSplatter,
  brushStroke,
  flame,
  cloudBand,
  fillAll,
  feather,
  rays,
  inkMountains,
  windLines,
  tracked,
  sealStamp,
  roof,
  halo,
  verticalText,
  crowd,
  pine,
  steam,
  embers,
  auspiciousCloud,
  mistBand,
} from '../art/common';
import { guoJing, yinZhiping, yangKang, motherAndChild } from '../art/figures';

const SEAM = 1090;

function drawDesertSide(ctx: CanvasRenderingContext2D, t: number, x0: number, x1: number, mood: 'cool' | 'warm', alpha: number): void {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x0, 0, x1 - x0, 1080);
  ctx.clip();
  ctx.globalAlpha = alpha;
  if (mood === 'warm') {
    fullGradient(ctx, [
      [0, '#3a2b2b'],
      [0.35, '#805b44'],
      [0.62, '#c18d5d'],
      [0.8, '#8f603c'],
      [1, '#2a1b12'],
    ]);
    glow(ctx, 1640, 300, 420, '#ffd598', 0.4);
  } else {
    fullGradient(ctx, [
      [0, '#4a3e3b'],
      [0.35, '#967153'],
      [0.62, '#c79a68'],
      [0.8, '#7e5a3c'],
      [1, '#24170f'],
    ]);
    glow(ctx, 1550, 260, 460, '#ffe1ab', 0.46);
  }
  ctx.fillStyle = 'rgba(255,238,200,0.85)';
  ctx.beginPath();
  ctx.arc(1550, 260, 48, 0, TAU);
  ctx.fill();
  cloudBand(ctx, 1220, 320, 520, 76, '#f1dfc2', 0.15, 3);
  dunes(ctx, [
    { y: 700, amp: 28, freq: 0.0031, phase: 1.2, color: mood === 'warm' ? '#a6784f' : '#b18658' },
    { y: 780, amp: 38, freq: 0.0037, phase: 2.6, color: mood === 'warm' ? '#845d3e' : '#8f6543' },
    { y: 892, amp: 42, freq: 0.003, phase: 0.5, color: mood === 'warm' ? '#5a3e2a' : '#5b402c' },
    { y: 1000, amp: 36, freq: 0.0035, phase: 1.4, color: '#24170f' },
  ], x0 - 30, x1 + 30);

  // seven masters behind, like a row of rough hills
  ctx.save();
  ctx.beginPath();
  ctx.rect(x0, 0, x1 - x0, 1080);
  ctx.clip();
  crowd(ctx, {
    x0: x0 + 100,
    x1: x1 - 20,
    yBase: 812,
    count: 7,
    seed: mood === 'warm' ? 71 : 67,
    color: '#1a1310',
    alpha: 0.94,
    minH: 180,
    maxH: 244,
    t,
    bob: 1.5,
    arms: 0.25,
    hats: 0.2,
    spears: 0.42,
    rim: '#f6c787',
    rimAlpha: 0.22,
  });
  ctx.restore();

  // mother, small, far right edge
  motherAndChild(ctx, x1 - 120, 900, 0.82, {
    hug: 0.8,
    color: '#221712',
    color2: '#0d0907',
    rim: '#f5c07d',
    rimAlpha: 0.55,
    t,
  });

  // Guo Jing in front, plain and small
  const gx = (x0 + x1) / 2 + 18;
  guoJing(ctx, gx, 880, 1.42, {
    color: mood === 'warm' ? '#3f342d' : '#34363a',
    color2: '#15100e',
    rim: mood === 'warm' ? '#ffcd8a' : '#e9d1b0',
    rimAlpha: 0.66,
    cloak: false,
    bundle: true,
    t,
    phase: 0.7,
  });
  // wind-blown sand streaks
  for (let i = 0; i < 8; i++) {
    const yy = 740 + rand(11, i) * 220;
    const len = 80 + rand(12, i) * 160;
    const xx = x0 + ((t * (55 + rand(13, i) * 60) + rand(14, i) * 800) % (x1 - x0 + 160)) - 80;
    ctx.strokeStyle = rgba('#ffe6bf', 0.15);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(xx, yy);
    ctx.quadraticCurveTo(xx + len * 0.5, yy - 9, xx + len, yy);
    ctx.stroke();
  }
  // shade toward seam
  ctx.fillStyle = linear(ctx, x0, 0, x0 + 180, 0, [
    [0, 'rgba(4,6,9,0.62)'],
    [1, 'rgba(4,6,9,0)'],
  ]);
  ctx.fillRect(x0, 0, 180, 1080);
  ctx.restore();
}

function drawSeam(ctx: CanvasRenderingContext2D, alpha: number): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  brushStroke(ctx, SEAM, -40, SEAM - 6, 1120, 36, '#07090c', 0.95, 9, 18);
  brushStroke(ctx, SEAM + 8, -40, SEAM + 2, 1120, 3, 'rgba(240,207,144,0.6)', 0.8, 12, 12);
  // ink splashes along the seam
  for (let i = 0; i < 7; i++) {
    inkSplatter(ctx, SEAM + (i % 2 ? 1 : -1) * (26 + rand(5, i) * 50), 90 + i * 140, 32, '#080b10', 0.55, 30 + i, 6);
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Phase 1: Quanzhen temple
// ---------------------------------------------------------------------------
function templeLeft(ctx: CanvasRenderingContext2D, t: number): void {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, SEAM + 6, 1080);
  ctx.clip();
  fullGradient(ctx, [
    [0, '#081b27'],
    [0.32, '#1e4554'],
    [0.58, '#5c7f82'],
    [0.76, '#c6b690'],
    [1, '#2a2620'],
  ]);
  glow(ctx, 560, 430, 520, '#f5d99c', 0.34);
  glow(ctx, 380, 240, 320, '#89c2cb', 0.2);
  // far mountains in mist
  inkMountains(ctx, {
    baseY: 760,
    x0: -40,
    x1: SEAM + 40,
    layers: [
      { height: 420, color: 'rgba(17,46,58,0.7)', roughness: 0.85, peaks: 4, seed: 61 },
      { height: 260, color: 'rgba(26,66,74,0.8)', roughness: 0.7, peaks: 3, seed: 73 },
    ],
  });
  // mist bands
  cloudBand(ctx, 40, 680, 500, 90, '#b8d2cf', 0.3, 4);
  cloudBand(ctx, 520, 730, 600, 100, '#b8d2cf', 0.22, 8);

  // temple gate complex
  const gx = 520;
  const gy = 760;
  // side halls (muted ridges so they sit behind the main roof instead of floating as gold bars)
  ctx.save();
  ctx.globalAlpha = 0.94;
  for (const [hx, hy, hw] of [[148, 704, 250], [928, 708, 250]] as Array<[number, number, number]>) {
    // walls
    ctx.fillStyle = '#102028';
    ctx.fillRect(hx - hw * 0.3, hy - 4, hw * 0.6, 150);
    // lit lattice windows
    for (const wx of [-hw * 0.13, hw * 0.13]) {
      glow(ctx, hx + wx, hy + 58, 58, '#f2c070', 0.3);
      ctx.fillStyle = 'rgba(238,182,98,0.82)';
      ctx.fillRect(hx + wx - 17, hy + 32, 34, 48);
      ctx.strokeStyle = 'rgba(24,14,8,0.7)';
      ctx.lineWidth = 3.5;
      ctx.strokeRect(hx + wx - 17, hy + 32, 34, 48);
      ctx.beginPath();
      ctx.moveTo(hx + wx, hy + 32);
      ctx.lineTo(hx + wx, hy + 80);
      ctx.moveTo(hx + wx - 17, hy + 56);
      ctx.lineTo(hx + wx + 17, hy + 56);
      ctx.stroke();
    }
    roof(ctx, hx, hy, hw, 104, '#0b1a22', { ridge: '#3a3830', tiles: true });
    // snow-less cool rim on the ridge
    ctx.strokeStyle = 'rgba(170,208,214,0.22)';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(hx - hw * 0.32, hy - 114);
    ctx.quadraticCurveTo(hx, hy - 128, hx + hw * 0.32, hy - 114);
    ctx.stroke();
  }
  ctx.restore();
  // mist drifting between the halls
  cloudBand(ctx, 60, 726, 380, 70, '#b8d2cf', 0.22, 11);
  cloudBand(ctx, 760, 736, 400, 74, '#b8d2cf', 0.2, 15);
  // main gate wall: warm stone blocks, gold-studded doors, side windows
  ctx.fillStyle = '#0d1a22';
  ctx.fillRect(gx - 290, gy - 40, 580, 222);
  ctx.fillStyle = linear(ctx, 0, gy - 40, 0, gy + 180, [
    [0, 'rgba(190,214,210,0.1)'],
    [0.4, 'rgba(0,0,0,0)'],
    [1, 'rgba(0,0,0,0.35)'],
  ]);
  ctx.fillRect(gx - 290, gy - 40, 580, 222);
  ctx.strokeStyle = 'rgba(160,190,188,0.12)';
  ctx.lineWidth = 2;
  for (let r = 0; r < 6; r++) {
    const yy = gy - 10 + r * 38;
    ctx.beginPath();
    ctx.moveTo(gx - 286, yy);
    ctx.lineTo(gx + 286, yy);
    for (let c = 0; c < 8; c++) {
      const xx = gx - 270 + c * 78 + (r % 2) * 38;
      ctx.moveTo(xx, yy);
      ctx.lineTo(xx, yy + 38);
    }
    ctx.stroke();
  }
  // stone base course
  ctx.fillStyle = '#0a1319';
  ctx.fillRect(gx - 300, gy + 168, 600, 18);
  ctx.fillStyle = 'rgba(214,196,150,0.2)';
  ctx.fillRect(gx - 300, gy + 168, 600, 3);
  // flanking lattice windows glowing warmly
  for (const wx of [-226, 226]) {
    glow(ctx, gx + wx, gy + 78, 84, '#f5c070', 0.3);
    ctx.fillStyle = 'rgba(240,188,104,0.86)';
    ctx.fillRect(gx + wx - 30, gy + 42, 60, 76);
    ctx.strokeStyle = 'rgba(22,12,8,0.75)';
    ctx.lineWidth = 5;
    ctx.strokeRect(gx + wx - 30, gy + 42, 60, 76);
    ctx.beginPath();
    ctx.moveTo(gx + wx, gy + 42);
    ctx.lineTo(gx + wx, gy + 118);
    ctx.moveTo(gx + wx - 30, gy + 80);
    ctx.lineTo(gx + wx + 30, gy + 80);
    ctx.stroke();
  }
  // warm door light
  glow(ctx, gx, gy + 96, 250, '#f8c772', 0.4);
  const doorG = ctx.createLinearGradient(0, gy + 30, 0, gy + 180);
  doorG.addColorStop(0, '#f7d18b');
  doorG.addColorStop(0.6, '#c07f33');
  doorG.addColorStop(1, '#5c3317');
  ctx.fillStyle = doorG;
  ctx.beginPath();
  ctx.moveTo(gx - 82, gy + 182);
  ctx.lineTo(gx - 76, gy + 42);
  ctx.quadraticCurveTo(gx, gy - 2, gx + 76, gy + 42);
  ctx.lineTo(gx + 82, gy + 182);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(40,20,10,0.65)';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(gx, gy + 0);
  ctx.lineTo(gx, gy + 182);
  ctx.moveTo(gx - 78, gy + 100);
  ctx.lineTo(gx + 80, gy + 100);
  ctx.stroke();
  // gilded door studs (门钉) and ring handles
  ctx.fillStyle = 'rgba(246,208,132,0.82)';
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 2; c++) {
      for (const sd of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(gx + sd * (20 + c * 24), gy + 40 + r * 34, 4.6, 0, TAU);
        ctx.fill();
      }
    }
  }
  ctx.strokeStyle = 'rgba(246,208,132,0.86)';
  ctx.lineWidth = 4;
  for (const sd of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(gx + sd * 18, gy + 116, 9, 0, TAU);
    ctx.stroke();
  }
  // red pillars
  ctx.fillStyle = '#3e1b16';
  for (const px of [-252, -150, 150, 252]) {
    ctx.fillRect(gx + px - 18, gy - 24, 36, 186);
    ctx.fillStyle = 'rgba(238,192,112,0.22)';
    ctx.fillRect(gx + px - 18, gy - 24, 6, 186);
    ctx.fillStyle = '#3e1b16';
  }
  // dougong bracket band under the eaves
  ctx.fillStyle = '#1c2b31';
  ctx.fillRect(gx - 250, gy - 32, 500, 26);
  for (let i = -9; i <= 9; i++) {
    ctx.fillStyle = i % 2 ? '#2a3d43' : '#16252b';
    ctx.fillRect(gx + i * 27 - 8, gy - 30, 16, 20);
    ctx.fillStyle = 'rgba(226,196,136,0.42)';
    ctx.fillRect(gx + i * 27 - 8, gy - 30, 16, 3.5);
  }
  // tiered roofs: only the upper roof carries a gilded ridge
  roof(ctx, gx, gy - 34, 720, 132, '#0a161d', { ridge: '#25353d', tiles: true });
  ctx.fillStyle = '#0b141a';
  ctx.fillRect(gx - 220, gy - 154, 440, 64);
  ctx.strokeStyle = 'rgba(160,196,202,0.14)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(gx - 200, gy - 140 + i * 11);
    ctx.lineTo(gx + 200, gy - 140 + i * 11);
    ctx.stroke();
  }
  roof(ctx, gx, gy - 148, 530, 118, '#0b1820', { ridge: '#d6b072', tiles: true, curve: 0.32 });
  // hanging lanterns under the upper eave
  for (const lx of [gx - 196, gx + 196]) {
    const sw = Math.sin(t * 1.4 + lx) * 0.05;
    ctx.save();
    ctx.translate(lx, gy - 150);
    ctx.rotate(sw);
    glow(ctx, 0, 44, 84, '#ffbd63', 0.5);
    ctx.strokeStyle = '#1a120c';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 22);
    ctx.stroke();
    ctx.fillStyle = linear(ctx, -14, 0, 14, 0, [[0, '#ffd489'], [0.5, '#eb9f48'], [1, '#b05e28']]);
    ctx.beginPath();
    ctx.ellipse(0, 44, 17, 24, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#6f2a1b';
    ctx.fillRect(-10, 18, 20, 5);
    ctx.fillRect(-10, 65, 20, 5);
    ctx.strokeStyle = '#c23d2c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 70);
    ctx.lineTo(sw * 60, 92);
    ctx.stroke();
    ctx.restore();
  }
  // plaque
  ctx.fillStyle = '#10191d';
  ctx.strokeStyle = '#d3ae6f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(gx - 50, gy - 20, 100, 150, 5);
  ctx.fill();
  ctx.stroke();
  verticalText(ctx, '全真', gx, gy + 32, 46, 16, '#e8c98e', { font: font(46, 700, FONT.serif) });

  // stairs
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = i % 2 ? '#18272d' : '#203137';
    ctx.fillRect(gx - 330 - i * 26, gy + 168 + i * 18, 660 + i * 52, 18);
    ctx.fillStyle = 'rgba(235,212,170,0.16)';
    ctx.fillRect(gx - 330 - i * 26, gy + 168 + i * 18, 660 + i * 52, 2.5);
  }
  // ancient pines at the sides (ink-pad crowns with moonlit edges)
  pine(ctx, gx - 440, gy + 96, 1.36, '#07141a', { seed: 5, lean: 0.22, highlight: 'rgba(214,226,196,0.32)' });
  pine(ctx, gx + 448, gy + 100, 1.42, '#07141a', { seed: 9, lean: -0.2, highlight: 'rgba(214,226,196,0.32)' });
  pine(ctx, gx - 566, gy + 110, 1.0, '#081a21', { seed: 13, lean: 0.1, alpha: 0.86, highlight: 'rgba(190,214,206,0.26)' });
  pine(ctx, gx + 578, gy + 108, 0.96, '#081a21', { seed: 17, lean: -0.1, alpha: 0.86, highlight: 'rgba(190,214,206,0.26)' });
  // tattered sect banners on poles beside the stairs
  for (const [bx, by, bw, bh, sd] of [[gx - 450, gy + 170, 58, 190, -1], [gx + 450, gy + 170, 58, 190, 1]] as Array<[number, number, number, number, number]>) {
    ctx.strokeStyle = '#1a1710';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(bx, by + 26);
    ctx.lineTo(bx + sd * 8, by - bh);
    ctx.stroke();
    ctx.fillStyle = 'rgba(150,48,36,0.86)';
    ctx.beginPath();
    ctx.moveTo(bx + sd * 8, by - bh + 8);
    ctx.lineTo(bx + sd * (8 + bw), by - bh + 22 + Math.sin(t * 2 + sd) * 5);
    ctx.lineTo(bx + sd * (8 + bw - 6), by - bh + 78 + Math.sin(t * 2.4 + sd) * 7);
    ctx.lineTo(bx + sd * (8 + bw), by - bh + 128 + Math.sin(t * 2.2 + 1 + sd) * 6);
    ctx.lineTo(bx + sd * 8, by - bh + 112);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(242,214,160,0.8)';
    ctx.font = font(30, 700, FONT.serif);
    ctx.textAlign = 'center';
    ctx.fillText('道', bx + sd * (8 + bw * 0.48), by - bh + 70);
  }

  // golden canopy of sect protection
  ctx.save();
  ctx.strokeStyle = 'rgba(248,216,152,0.44)';
  ctx.lineWidth = 3;
  for (let k = 0; k < 3; k++) {
    const rad = 430 + k * 44 + Math.sin(t * 1.2 + k) * 8;
    ctx.globalAlpha = 0.46 - k * 0.11;
    ctx.beginPath();
    ctx.arc(gx, gy + 150, rad, Math.PI * 1.02, Math.PI * 1.98);
    ctx.stroke();
  }
  ctx.restore();
  rays(ctx, gx, gy + 100, 780, 14, '#ffe7b1', 0.16, t * 0.12, 0.1, 8, 0.35);

  // disciples / banners
  crowd(ctx, {
    x0: 30,
    x1: 240,
    yBase: 810,
    count: 5,
    seed: 12,
    color: '#0a1a21',
    alpha: 0.78,
    minH: 150,
    maxH: 190,
    spears: 0.8,
    t,
    bob: 1.2,
    rim: '#f5d797',
    rimAlpha: 0.28,
  });
  crowd(ctx, {
    x0: 820,
    x1: 1040,
    yBase: 800,
    count: 5,
    seed: 19,
    color: '#0a1a21',
    alpha: 0.78,
    minH: 150,
    maxH: 200,
    spears: 0.8,
    t,
    bob: 1.2,
    rim: '#f5d797',
    rimAlpha: 0.28,
  });
  // Yin Zhiping descending, illuminated
  glow(ctx, 646, 660, 210, '#d9f1ff', 0.25);
  yinZhiping(ctx, 656 + Math.sin(t * 0.9) * 10, 890, 1.48, {
    t,
    phase: 0.6,
    color: '#e7efeb',
    color2: '#6f92a8',
    rim: '#fff3d6',
    rimAlpha: 0.82,
  });
  // bronze incense burner with rising smoke in front of the gate
  ctx.save();
  ctx.translate(gx, gy + 196);
  ctx.fillStyle = '#1d1a14';
  ctx.beginPath();
  ctx.roundRect(-44, -36, 88, 26, 10);
  ctx.fill();
  ctx.fillStyle = '#3a2f1d';
  ctx.beginPath();
  ctx.ellipse(0, -10, 34, 26, 0, 0, Math.PI);
  ctx.fill();
  ctx.fillRect(-40, -16, 80, 8);
  ctx.strokeStyle = '#8d6c34';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-38, -15);
  ctx.lineTo(38, -15);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,180,90,0.8)';
  ctx.beginPath();
  ctx.ellipse(0, -16, 20, 4, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
  steam(ctx, gx - 12, gy + 162, 150, t, 3, 0.34, '#eef0e4', 3);
  steam(ctx, gx + 16, gy + 164, 120, t + 2, 2, 0.26, '#eef0e4', 7);
  // cranes gliding around the upper storey
  for (let i = 0; i < 4; i++) {
    const cx0 = gx - 260 + i * 170 + Math.sin(t * 0.3 + i) * 40;
    const cy0 = 210 + (i % 2) * 46 + Math.cos(t * 0.4 + i * 1.4) * 16;
    ctx.save();
    ctx.translate(cx0, cy0);
    ctx.rotate(-0.12 + Math.sin(t * 0.5 + i) * 0.08);
    const fw = Math.sin(t * 3 + i * 1.3) * 8;
    ctx.strokeStyle = 'rgba(244,244,232,0.86)';
    ctx.lineWidth = 4.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-22, -fw);
    ctx.quadraticCurveTo(-8, -6, 0, 0);
    ctx.quadraticCurveTo(8, -6, 22, -fw);
    ctx.stroke();
    ctx.fillStyle = C.vermilion;
    ctx.beginPath();
    ctx.arc(0, -3, 2.6, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  // star flecks / tiny cranes
  for (let i = 0; i < 9; i++) {
    const px = 150 + rand(21, i) * 860 + Math.sin(t * 0.5 + i) * 30;
    const py = 150 + rand(22, i) * 300 + Math.cos(t * 0.4 + i) * 20;
    ctx.fillStyle = rgba('#f7e5bd', 0.16 + rand(23, i) * 0.3);
    ctx.beginPath();
    ctx.arc(px, py, 1.6 + rand(24, i) * 2.4, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Phase 2: Prince Zhao's palace
// ---------------------------------------------------------------------------
function palaceLeft(ctx: CanvasRenderingContext2D, t: number): void {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, SEAM + 6, 1080);
  ctx.clip();
  fullGradient(ctx, [
    [0, '#1c0708'],
    [0.28, '#4e130f'],
    [0.56, '#8b2c17'],
    [0.78, '#d08336'],
    [1, '#3a150c'],
  ]);
  goldGlowBackdrop(ctx, t);

  // palace roofs at back (muted ridges on the lower tiers; gold only on the top roof)
  ctx.save();
  ctx.globalAlpha = 0.92;
  roof(ctx, 520, 560, 920, 150, '#2e0f0c', { ridge: '#5a2a1c', tiles: true, curve: 0.34 });
  ctx.fillStyle = '#3b110d';
  ctx.fillRect(140, 558, 760, 260);
  roof(ctx, 120, 626, 320, 112, '#2b0d0b', { ridge: '#4a1f15', tiles: true });
  roof(ctx, 920, 634, 330, 116, '#2b0d0b', { ridge: '#4a1f15', tiles: true });
  ctx.fillStyle = 'rgba(255,210,140,0.14)';
  ctx.fillRect(140, 558, 760, 4);
  // upper tower + glowing lattice band
  roof(ctx, 520, 404, 480, 108, '#35100d', { ridge: '#f2c881', tiles: true, curve: 0.34 });
  ctx.fillStyle = '#42140f';
  ctx.fillRect(360, 404, 320, 104);
  for (let i = 0; i < 7; i++) {
    const wx = 388 + i * 44;
    glow(ctx, wx, 456, 34, '#ffc470', 0.3);
    ctx.fillStyle = 'rgba(248,190,100,0.8)';
    ctx.beginPath();
    ctx.roundRect(wx - 12, 434, 24, 44, 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(40,14,8,0.7)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(wx, 436);
    ctx.lineTo(wx, 476);
    ctx.moveTo(wx - 12, 456);
    ctx.lineTo(wx + 12, 456);
    ctx.stroke();
  }
  ctx.restore();
  // golden folding screen behind the prince: three crimson panels with auspicious clouds
  ctx.save();
  ctx.translate(520, 560);
  for (const [sx, sw, sa] of [[-232, 148, -0.035], [0, 160, 0], [236, 148, 0.035]] as Array<[number, number, number]>) {
    ctx.save();
    ctx.translate(sx, 0);
    ctx.rotate(sa);
    ctx.fillStyle = '#3d0f0d';
    ctx.beginPath();
    ctx.roundRect(-sw / 2, -168, sw, 300, 8);
    ctx.fill();
    ctx.fillStyle = linear(ctx, 0, -168, 0, 132, [
      [0, 'rgba(148,40,26,0.92)'],
      [0.5, 'rgba(98,24,18,0.94)'],
      [1, 'rgba(52,12,10,0.96)'],
    ]);
    ctx.beginPath();
    ctx.roundRect(-sw / 2 + 9, -159, sw - 18, 282, 5);
    ctx.fill();
    // inner gold frame
    ctx.strokeStyle = 'rgba(236,188,104,0.72)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(-sw / 2 + 15, -153, sw - 30, 270, 4);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(236,188,104,0.32)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-sw / 2 + 22, -146, sw - 44, 256, 3);
    ctx.stroke();
    // cloud motif
    auspiciousCloud(ctx, 0, -42, 0.86, 'rgba(236,190,108,0.82)', 0.9);
    auspiciousCloud(ctx, -4, 66, 0.66, 'rgba(236,190,108,0.5)', 0.86, true);
    ctx.restore();
  }
  ctx.restore();
  // swags of crimson silk along the top with gold tassels
  for (let i = 0; i < 5; i++) {
    const x0 = -40 + i * 246;
    ctx.fillStyle = 'rgba(122,32,23,0.92)';
    ctx.beginPath();
    ctx.moveTo(x0, 0);
    ctx.lineTo(x0 + 250, 0);
    ctx.quadraticCurveTo(x0 + 188, 116, x0 + 124, 120);
    ctx.quadraticCurveTo(x0 + 58, 112, x0, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(242,198,120,0.6)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(x0 + 8, 8);
    ctx.quadraticCurveTo(x0 + 62, 104, x0 + 124, 112);
    ctx.quadraticCurveTo(x0 + 186, 108, x0 + 242, 8);
    ctx.stroke();
    // central tassel
    const sw = Math.sin(t * 1.3 + i) * 4;
    ctx.strokeStyle = C.goldBright;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(x0 + 124, 118);
    ctx.lineTo(x0 + 124 + sw, 162);
    ctx.stroke();
    ctx.fillStyle = C.gold;
    ctx.beginPath();
    ctx.arc(x0 + 124, 122, 8, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = C.vermilionBright;
    ctx.lineWidth = 3;
    for (let k = -1; k <= 1; k++) {
      ctx.beginPath();
      ctx.moveTo(x0 + 124 + k * 3, 162);
      ctx.lineTo(x0 + 124 + k * 6 + sw, 196);
      ctx.stroke();
    }
  }

  // red pillars
  const pillars = [120, 300, 760, 940, 1058];
  for (const px of pillars) {
    const pg = ctx.createLinearGradient(px - 24, 0, px + 24, 0);
    pg.addColorStop(0, '#310e0b');
    pg.addColorStop(0.42, '#7e2a18');
    pg.addColorStop(0.56, '#a33d20');
    pg.addColorStop(1, '#2a0b09');
    ctx.fillStyle = pg;
    ctx.fillRect(px - 22, 250, 44, 640);
    ctx.fillStyle = '#d3a65c';
    ctx.fillRect(px - 30, 250, 60, 22);
    ctx.fillRect(px - 30, 850, 60, 24);
    // dragon-ish coiling gold line
    ctx.strokeStyle = 'rgba(236,186,98,0.4)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let k = 0; k < 11; k++) {
      const yy = 330 + k * 44;
      const xx = px + Math.sin(k * 1.3 + t * 0.3) * 12;
      if (k === 0) ctx.moveTo(xx, yy);
      else ctx.lineTo(xx, yy);
    }
    ctx.stroke();
  }
  // floor
  ctx.fillStyle = linear(ctx, 0, 820, 0, 1080, [
    [0, '#8d3a1b'],
    [0.3, '#5e2413'],
    [1, '#200b08'],
  ]);
  ctx.fillRect(0, 838, SEAM + 10, 260);
  // floor reflection lines
  ctx.strokeStyle = 'rgba(246,210,145,0.15)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) {
    ctx.beginPath();
    ctx.moveTo(520, 850);
    ctx.lineTo(-100 + i * 190, 1080);
    ctx.stroke();
  }
  // golden floor sheen
  glow(ctx, 620, 880, 380, '#ffd085', 0.3);
  // crimson carpet runner with gold border and cloud pattern
  ctx.fillStyle = linear(ctx, 0, 856, 0, 1080, [
    [0, '#8f2a1e'],
    [0.5, '#671a14'],
    [1, '#3a0d0b'],
  ]);
  ctx.beginPath();
  ctx.moveTo(380, 852);
  ctx.lineTo(900, 852);
  ctx.lineTo(1180, 1080);
  ctx.lineTo(120, 1080);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = rgba(C.goldBright, 0.7);
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(392, 856);
  ctx.lineTo(888, 856);
  ctx.lineTo(1150, 1076);
  ctx.moveTo(150, 1076);
  ctx.lineTo(405, 860);
  ctx.stroke();
  ctx.strokeStyle = rgba(C.goldPale, 0.34);
  ctx.lineWidth = 2.4;
  for (let r = 0; r < 4; r++) {
    const t0 = r / 4;
    const yy = lerp(876, 1030, t0);
    const half = lerp(210, 400, t0);
    const cxr = lerp(640, 650, t0);
    for (let k = -3; k <= 3; k++) {
      ctx.beginPath();
      ctx.arc(cxr + k * half * 0.28, yy, 14 + r * 4, Math.PI * 0.1, Math.PI * 0.9);
      ctx.stroke();
    }
  }

  // hanging lanterns
  for (let i = 0; i < 5; i++) {
    const lx = 66 + i * 250;
    const ly = 175 + (i % 2) * 44 + Math.sin(t * 1.3 + i * 1.2) * 6;
    ctx.strokeStyle = '#1d0907';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(lx, 0);
    ctx.lineTo(lx, ly - 30);
    ctx.stroke();
    glow(ctx, lx, ly, 120, '#ffb85a', 0.46);
    ctx.fillStyle = '#e7a447';
    ctx.beginPath();
    ctx.ellipse(lx, ly, 26, 38, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,244,206,0.7)';
    ctx.beginPath();
    ctx.ellipse(lx - 5, ly - 4, 10, 20, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#7c2718';
    ctx.fillRect(lx - 15, ly - 41, 30, 7);
    ctx.fillRect(lx - 15, ly + 34, 30, 7);
    ctx.strokeStyle = '#b23b28';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(lx, ly + 41);
    ctx.quadraticCurveTo(lx + Math.sin(t * 2 + i) * 8, ly + 72, lx - 6, ly + 102);
    ctx.stroke();
  }

  // sumptuous lacquer table at left: wine, roast, fruit and gold ingots
  // table shadow + top
  ctx.fillStyle = 'rgba(10,4,3,0.5)';
  ctx.beginPath();
  ctx.ellipse(340, 884, 230, 24, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#2a0c08';
  ctx.beginPath();
  ctx.roundRect(140, 744, 400, 24, 8);
  ctx.fill();
  ctx.fillStyle = linear(ctx, 0, 768, 0, 796, [[0, '#7e2416'], [1, '#3a100b']]);
  ctx.beginPath();
  ctx.roundRect(150, 764, 380, 26, 5);
  ctx.fill();
  ctx.strokeStyle = rgba(C.goldBright, 0.72);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(154, 766);
  ctx.lineTo(526, 766);
  ctx.stroke();
  // red silk runner draped over the front
  ctx.fillStyle = '#a02c20';
  ctx.beginPath();
  ctx.moveTo(200, 766);
  ctx.lineTo(480, 766);
  ctx.lineTo(466, 838);
  ctx.lineTo(360, 856);
  ctx.lineTo(252, 836);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = rgba(C.goldPale, 0.62);
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(254, 836);
  ctx.lineTo(360, 854);
  ctx.lineTo(464, 838);
  ctx.stroke();
  // legs
  ctx.fillStyle = '#330d09';
  ctx.fillRect(184, 786, 22, 86);
  ctx.fillRect(478, 786, 22, 86);
  ctx.fillStyle = rgba(C.goldBright, 0.6);
  ctx.fillRect(182, 866, 26, 8);
  ctx.fillRect(476, 866, 26, 8);
  // dishes: roast platter, fruit bowl, wine jug, ingots
  // roast
  ctx.fillStyle = '#e8d3ac';
  ctx.beginPath();
  ctx.ellipse(222, 736, 44, 12, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#9a4620';
  ctx.beginPath();
  ctx.ellipse(222, 730, 31, 12, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,198,120,0.55)';
  ctx.beginPath();
  ctx.ellipse(214, 726, 15, 5, -0.1, 0, TAU);
  ctx.fill();
  // fruit bowl
  ctx.fillStyle = '#c9973f';
  ctx.beginPath();
  ctx.ellipse(322, 738, 36, 12, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#8a5a20';
  ctx.beginPath();
  ctx.ellipse(322, 736, 26, 7, 0, 0, TAU);
  ctx.fill();
  for (const [fx, fy, fr, fc] of [[308, 724, 11, '#c8422e'], [322, 718, 11, '#e7b04c'], [336, 725, 10, '#c8422e'], [317, 728, 9, '#d99a3c'], [328, 728, 9, '#a8382a']] as Array<[number, number, number, string]>) {
    ctx.fillStyle = fc;
    ctx.beginPath();
    ctx.arc(fx, fy, fr, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,238,200,0.5)';
    ctx.beginPath();
    ctx.arc(fx - fr * 0.3, fy - fr * 0.35, fr * 0.28, 0, TAU);
    ctx.fill();
  }
  // wine jug with gold pattern
  ctx.fillStyle = '#4e1f12';
  ctx.beginPath();
  ctx.ellipse(406, 726, 23, 24, 0, 0, TAU);
  ctx.fill();
  ctx.fillRect(398, 676, 16, 36);
  ctx.beginPath();
  ctx.ellipse(406, 674, 13, 6, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#4e1f12';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(428, 720, 13, -1.2, 1.2);
  ctx.stroke();
  ctx.strokeStyle = rgba(C.goldBright, 0.7);
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(406, 724, 20, 7, 0, 0.1, Math.PI - 0.1);
  ctx.stroke();
  ctx.fillStyle = rgba(C.goldBright, 0.8);
  ctx.beginPath();
  ctx.arc(406, 740, 4.5, 0, TAU);
  ctx.fill();
  // stacked gold ingots (yuanbao) on the right end
  const ingot = (ix: number, iy: number, is: number) => {
    ctx.save();
    ctx.translate(ix, iy);
    ctx.scale(is, is);
    glow(ctx, 0, -6, 44, '#ffd582', 0.3);
    ctx.fillStyle = linear(ctx, 0, -14, 0, 12, [[0, '#ffe7a8'], [0.55, '#e0b155'], [1, '#9c6a29']]);
    ctx.beginPath();
    ctx.moveTo(-26, -4);
    ctx.quadraticCurveTo(-20, 12, 0, 12);
    ctx.quadraticCurveTo(20, 12, 26, -4);
    ctx.quadraticCurveTo(14, -8, 8, -8);
    ctx.quadraticCurveTo(0, -16, -8, -8);
    ctx.quadraticCurveTo(-14, -8, -26, -4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,248,214,0.7)';
    ctx.beginPath();
    ctx.ellipse(-2, -6, 9, 4, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(120,72,22,0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-24, -3);
    ctx.quadraticCurveTo(-16, 10, 0, 10);
    ctx.quadraticCurveTo(16, 10, 24, -3);
    ctx.stroke();
    ctx.restore();
  };
  ingot(478, 734, 0.92);
  ingot(500, 758, 0.74);
  ingot(456, 744, 0.66);

  // golden cradle with the newborn (born with a silver spoon)
  ctx.save();
  ctx.translate(366, 880);
  glow(ctx, 0, -40, 220, '#ffe1a0', 0.34);
  // soft shadow beneath
  ctx.fillStyle = 'rgba(10,4,3,0.5)';
  ctx.beginPath();
  ctx.ellipse(0, 34, 150, 22, 0, 0, TAU);
  ctx.fill();
  // treasure piled around the cradle: ingots & coins
  const ingot2 = (ix: number, iy: number, is: number) => {
    ctx.save();
    ctx.translate(ix, iy);
    ctx.scale(is, is);
    ctx.fillStyle = linear(ctx, 0, -14, 0, 12, [[0, '#ffe7a8'], [0.55, '#e0b155'], [1, '#96632a']]);
    ctx.beginPath();
    ctx.moveTo(-26, -4);
    ctx.quadraticCurveTo(-20, 12, 0, 12);
    ctx.quadraticCurveTo(20, 12, 26, -4);
    ctx.quadraticCurveTo(14, -8, 8, -8);
    ctx.quadraticCurveTo(0, -16, -8, -8);
    ctx.quadraticCurveTo(-14, -8, -26, -4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,248,214,0.7)';
    ctx.beginPath();
    ctx.ellipse(-2, -6, 9, 4, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  };
  ingot2(-122, 26, 0.9);
  ingot2(-96, 36, 0.7);
  ingot2(118, 28, 0.94);
  ingot2(140, 40, 0.68);
  ingot2(92, 40, 0.72);
  // scattered coins
  for (const [cx, cy, cr] of [[-62, 40, 12], [-40, 46, 9], [64, 44, 11], [40, 48, 8], [-142, 42, 9]] as Array<[number, number, number]>) {
    ctx.fillStyle = '#d8a64a';
    ctx.beginPath();
    ctx.ellipse(cx, cy, cr, cr * 0.5, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#7d5320';
    ctx.beginPath();
    ctx.ellipse(cx, cy, cr * 0.34, cr * 0.18, 0, 0, TAU);
    ctx.fill();
  }
  // rockers (two curved gold arcs)
  ctx.strokeStyle = '#8d5c22';
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, 20, 116, 0.22, Math.PI - 0.22);
  ctx.stroke();
  ctx.strokeStyle = linear(ctx, -110, 0, 110, 0, [[0, '#ffe7a6'], [0.5, '#d9a44a'], [1, '#8d5c22']]);
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(0, 20, 116, 0.24, Math.PI - 0.24);
  ctx.stroke();
  // cradle body: a golden boat
  const cg = ctx.createLinearGradient(-110, -56, 96, 26);
  cg.addColorStop(0, '#fff0bd');
  cg.addColorStop(0.35, '#e7bb66');
  cg.addColorStop(0.72, '#b27e30');
  cg.addColorStop(1, '#74461a');
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.moveTo(-110, -58);
  ctx.quadraticCurveTo(-98, 6, -42, 22);
  ctx.quadraticCurveTo(0, 30, 44, 22);
  ctx.quadraticCurveTo(100, 6, 110, -58);
  ctx.quadraticCurveTo(0, -84, -110, -58);
  ctx.closePath();
  ctx.fill();
  // body shading & embossed pattern
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-110, -58);
  ctx.quadraticCurveTo(-98, 6, -42, 22);
  ctx.quadraticCurveTo(0, 30, 44, 22);
  ctx.quadraticCurveTo(100, 6, 110, -58);
  ctx.quadraticCurveTo(0, -84, -110, -58);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = 'rgba(70,32,8,0.24)';
  ctx.fillRect(20, -80, 110, 120);
  // gold wave bands
  ctx.strokeStyle = 'rgba(255,240,196,0.72)';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(-104, -22);
  ctx.quadraticCurveTo(0, -38, 104, -22);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,240,196,0.4)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 6; i++) {
    const px = -78 + i * 32;
    ctx.beginPath();
    ctx.arc(px, -6, 12, Math.PI * 0.12, Math.PI * 0.88);
    ctx.stroke();
  }
  ctx.restore();
  // hood: scalloped golden fan on the left with a crimson lining
  ctx.fillStyle = '#8e2a1e';
  ctx.beginPath();
  ctx.moveTo(-112, -52);
  ctx.quadraticCurveTo(-132, -118, -76, -148);
  ctx.quadraticCurveTo(-34, -142, -16, -72);
  ctx.quadraticCurveTo(-60, -66, -74, -48);
  ctx.closePath();
  ctx.fill();
  // outer gold shell of the hood
  ctx.fillStyle = linear(ctx, -140, -140, -14, -54, [[0, '#ffe9ad'], [0.5, '#d7a550'], [1, '#986327']]);
  ctx.beginPath();
  ctx.moveTo(-128, -46);
  ctx.quadraticCurveTo(-156, -124, -80, -158);
  ctx.quadraticCurveTo(-26, -146, -8, -84);
  ctx.quadraticCurveTo(-24, -92, -40, -84);
  ctx.quadraticCurveTo(-70, -112, -98, -84);
  ctx.quadraticCurveTo(-104, -62, -128, -46);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,246,214,0.62)';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(-126, -58);
  ctx.quadraticCurveTo(-144, -122, -82, -152);
  ctx.stroke();
  // hood ribs
  ctx.strokeStyle = 'rgba(112,68,22,0.45)';
  ctx.lineWidth = 2.2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(-118 + i * 16, -64);
    ctx.quadraticCurveTo(-136 + i * 22, -112, -92 + i * 20, -152);
    ctx.stroke();
  }
  ctx.fillStyle = C.goldBright;
  ctx.beginPath();
  ctx.arc(-80, -156, 7, 0, TAU);
  ctx.fill();
  // baby: head on a little silk pillow + swaddled body
  ctx.fillStyle = '#f3e3c8';
  ctx.beginPath();
  ctx.ellipse(-46, -64, 30, 15, -0.1, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#f2cfae';
  ctx.beginPath();
  ctx.arc(-52, -74, 24, 0, TAU);
  ctx.fill();
  // baby hair tuft + closed eyes + tiny mouth + blush
  ctx.fillStyle = '#241713';
  ctx.beginPath();
  ctx.arc(-54, -90, 18, Math.PI * 1.02, Math.PI * 1.98);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-56, -104, 6, 5, -0.3, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#3d271d';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-62, -74);
  ctx.quadraticCurveTo(-57, -71, -52, -74);
  ctx.moveTo(-46, -74);
  ctx.quadraticCurveTo(-42, -71, -38, -74);
  ctx.stroke();
  ctx.fillStyle = 'rgba(228,120,102,0.4)';
  ctx.beginPath();
  ctx.ellipse(-36, -64, 8, 5.4, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(120,64,48,0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-58, -60);
  ctx.quadraticCurveTo(-54, -56.4, -48, -59);
  ctx.stroke();
  // crimson silk blanket with gold clouds
  const bg = ctx.createLinearGradient(-36, -70, 98, -26);
  bg.addColorStop(0, '#c63c2a');
  bg.addColorStop(0.5, '#9b2b1f');
  bg.addColorStop(1, '#641812');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.moveTo(-34, -68);
  ctx.quadraticCurveTo(20, -92, 86, -62);
  ctx.quadraticCurveTo(82, -26, 44, -8);
  ctx.quadraticCurveTo(0, 4, -30, -20);
  ctx.quadraticCurveTo(-44, -44, -34, -68);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = rgba(C.goldBright, 0.78);
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(-30, -44);
  ctx.quadraticCurveTo(20, -58, 74, -42);
  ctx.stroke();
  ctx.strokeStyle = rgba(C.goldPale, 0.5);
  ctx.lineWidth = 2.2;
  for (const [cx, cy, cr] of [[0, -34, 9], [30, -38, 8], [56, -34, 7]] as Array<[number, number, number]>) {
    ctx.beginPath();
    ctx.arc(cx, cy, cr, Math.PI * 0.05, Math.PI * 0.95);
    ctx.stroke();
  }
  // dangling jade pendant mobile from a curved gold arm
  ctx.strokeStyle = C.goldDark;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(96, -60);
  ctx.quadraticCurveTo(112, -112, 62, -122);
  ctx.stroke();
  ctx.strokeStyle = C.goldBright;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(96, -62);
  ctx.quadraticCurveTo(110, -110, 62, -121);
  ctx.stroke();
  const mobX = 62 + Math.sin(t * 1.8) * 10;
  ctx.strokeStyle = 'rgba(245,222,172,0.72)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(62, -120);
  ctx.lineTo(mobX, -86);
  ctx.stroke();
  ctx.fillStyle = '#8dcbb9';
  ctx.beginPath();
  ctx.arc(mobX, -78, 10, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.beginPath();
  ctx.arc(mobX - 3, -81, 3.2, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = C.goldBright;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(mobX, -78, 10, 0, TAU);
  ctx.stroke();
  ctx.strokeStyle = C.vermilionBright;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(mobX, -68);
  ctx.lineTo(mobX + Math.sin(t * 2.1) * 4, -50);
  ctx.stroke();
  ctx.restore();

  // bowing servants (right)
  crowd(ctx, {
    x0: 790,
    x1: 1040,
    yBase: 850,
    count: 4,
    seed: 41,
    color: '#2b0d0a',
    alpha: 0.7,
    minH: 150,
    maxH: 190,
    bow: 0.4,
    hats: 0.2,
    t,
    bob: 1,
    rim: '#f3c070',
    rimAlpha: 0.2,
  });

  // Yang Kang, glittering
  halo(ctx, 640, 610, 260, '#ffd883', 0.48, t, true);
  rays(ctx, 640, 610, 680, 16, '#ffe5a8', 0.16, t * 0.08, 0.1, 5, 0.3);
  yangKang(ctx, 636 + Math.sin(t * 0.8) * 6, 896, 1.56, {
    t,
    phase: 0.3,
    fan: true,
    crown: true,
    rim: '#fff3c8',
    rimAlpha: 0.85,
  });
  // golden specks floating
  dots(ctx, t, 67, 54, { x0: 20, x1: SEAM, y0: 200, y1: 860, color: '#ffe19a', alpha: 0.5, minR: 0.7, maxR: 3, driftX: 7, driftY: -15, twinkle: 0.85 });
  ctx.restore();
}

function goldGlowBackdrop(ctx: CanvasRenderingContext2D, t: number): void {
  glow(ctx, 520, 440, 660, '#ffbf59', 0.3 + Math.sin(t * 1.1) * 0.03);
  // ornate cloud patterns
  cloudBand(ctx, 40, 248, 340, 76, '#f1bd6a', 0.16, 3);
  cloudBand(ctx, 650, 210, 400, 84, '#f1bd6a', 0.16, 7);
  // gold streaks
  ctx.strokeStyle = 'rgba(255,221,150,0.14)';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    const y = 260 + i * 74;
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(300, y - 40, 700, y + 40, SEAM, y - 14);
    ctx.stroke();
  }
}

// ---------------------------------------------------------------------------
// Phase 3: Five peaks & the mayfly; the borrowed dream; night training
// ---------------------------------------------------------------------------
interface PeakDef {
  x: number;
  w: number;
  h: number;
  label: string;
  seed: number;
}

const PEAKS: PeakDef[] = [
  { x: 230, w: 390, h: 440, label: '東邪', seed: 3 },
  { x: 590, w: 410, h: 520, label: '西毒', seed: 7 },
  { x: 960, w: 460, h: 600, label: '中神通', seed: 11 },
  { x: 1336, w: 420, h: 500, label: '南帝', seed: 15 },
  { x: 1690, w: 390, h: 430, label: '北丐', seed: 19 },
];

function drawPeak(
  ctx: CanvasRenderingContext2D,
  p: PeakDef,
  baseY: number,
  colorTop: string,
  colorBottom: string,
  rim: string,
  alpha = 1,
  snow = true,
  scale = 1,
): void {
  const { x, w, h } = p;
  const H = h * scale;
  const W = w * scale;
  const top = baseY - H;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = linear(ctx, 0, top, 0, baseY, [
    [0, colorTop],
    [0.55, colorBottom],
    [1, 'rgba(5,10,18,0.96)'],
  ]);
  ctx.beginPath();
  ctx.moveTo(x - W * 0.58, baseY + 20);
  const steps = 16;
  for (let i = 0; i <= steps; i++) {
    const p0 = i / steps;
    // left slope up to a sharp shoulder and the peak tip
    const lx = x - W * 0.5 + p0 * W * 0.5;
    let ly: number;
    if (p0 < 0.7) {
      ly = baseY - (p0 / 0.7) * H * 0.82 - Math.sin(p0 * Math.PI) * 34;
      ly += (rand(p.seed, i * 2) - 0.5) * 30;
    } else {
      const q = (p0 - 0.7) / 0.3;
      ly = top + H * 0.18 - q * H * 0.18 + (rand(p.seed + 1, i) - 0.5) * 10;
    }
    ctx.lineTo(lx, ly);
  }
  // peak tip jitter
  ctx.lineTo(x, top - 12);
  ctx.lineTo(x + W * 0.03, top + 8);
  // right slope down
  for (let i = 0; i <= steps; i++) {
    const p0 = i / steps;
    const rx = x + W * 0.03 + p0 * W * 0.52;
    let ry: number;
    if (p0 < 0.3) {
      const q = p0 / 0.3;
      ry = top + 8 + q * H * 0.2 + (rand(p.seed + 2, i) - 0.5) * 10;
    } else {
      const q = (p0 - 0.3) / 0.7;
      ry = top + H * 0.2 + q * H * 0.8 - Math.sin(q * Math.PI) * 26 + (rand(p.seed + 3, i) - 0.5) * 30;
    }
    ctx.lineTo(rx, ry);
  }
  ctx.closePath();
  ctx.fill();

  // ridge lines
  ctx.strokeStyle = 'rgba(6,12,22,0.42)';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  for (let k = 0; k < 4; k++) {
    ctx.beginPath();
    ctx.moveTo(x + W * 0.03, top + 12 + k * 12);
    ctx.quadraticCurveTo(x + (k - 1.5) * W * 0.1, top + H * 0.24, x + (k - 1.5) * W * 0.22 + 10, baseY - 18);
    ctx.stroke();
  }
  // snowcap / pale moonlit cap
  if (snow) {
    ctx.fillStyle = rgba('#f3e9d4', 0.82);
    ctx.beginPath();
    ctx.moveTo(x, top - 8);
    ctx.lineTo(x - W * 0.145, top + H * 0.17 + 12);
    ctx.lineTo(x - W * 0.075, top + H * 0.13);
    ctx.lineTo(x - W * 0.035, top + H * 0.21);
    ctx.lineTo(x + W * 0.012, top + H * 0.14);
    ctx.lineTo(x + W * 0.065, top + H * 0.2);
    ctx.lineTo(x + W * 0.14, top + H * 0.16 + 8);
    ctx.closePath();
    ctx.fill();
    // warm rim on left edge
    ctx.strokeStyle = rgba(rim, 0.75);
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(x - W * 0.44, baseY - H * 0.24);
    ctx.quadraticCurveTo(x - W * 0.2, baseY - H * 0.52, x - W * 0.02, top + 6);
    ctx.stroke();
  }
  ctx.restore();
}

function fivePeaks(ctx: CanvasRenderingContext2D, t: number): void {
  ctx.save();
  // base sky — a dark, gold-rimmed night of legends
  fullGradient(ctx, [
    [0, '#050b18'],
    [0.3, '#0c1e37'],
    [0.58, '#193c5c'],
    [0.78, '#3f657a'],
    [1, '#121f2e'],
  ]);
  stars(ctx, t, 81, 180, 560, 0.8);
  // huge pale-gold moon behind the central peak
  glow(ctx, 960, 360, 560, '#ffe1a3', 0.4);
  ctx.fillStyle = 'rgba(250,235,202,0.9)';
  ctx.beginPath();
  ctx.arc(960, 350, 150, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(245,225,184,0.34)';
  ctx.beginPath();
  ctx.arc(918, 320, 42, 0, TAU);
  ctx.arc(1008, 394, 58, 0, TAU);
  ctx.arc(992, 298, 22, 0, TAU);
  ctx.fill();
  rays(ctx, 960, 360, 1150, 18, '#ffe6b4', 0.16, t * 0.05, 0.08, 12, 0.3);
  cloudBand(ctx, 100, 540, 560, 92, '#c8d9df', 0.16, 3);
  cloudBand(ctx, 1020, 470, 760, 112, '#c8d9df', 0.15, 8);

  // far mountain layers
  inkMountains(ctx, {
    baseY: 860,
    x0: -40,
    x1: 1960,
    layers: [
      { height: 380, color: 'rgba(34,62,86,0.62)', roughness: 0.85, peaks: 7, seed: 33 },
      { height: 230, color: 'rgba(22,44,64,0.78)', roughness: 0.7, peaks: 6, seed: 47 },
    ],
  });

  const zoomOut = 1 + 0.07 * (1 - ease.outCubic(clamp((t - 47.5) / 5.6)));
  const drift = lerp(-36, 10, clamp((t - 47.5) / 5.8));
  ctx.save();
  ctx.translate(960, 600);
  ctx.scale(zoomOut, zoomOut);
  ctx.translate(-960 + drift, -600);

  // side peaks (back) then central
  const baseY = 890;
  drawPeak(ctx, PEAKS[0], baseY + 12, '#233f59', '#132336', '#f4d494', 0.94, true, 1.0);
  drawPeak(ctx, PEAKS[4], baseY + 18, '#213b54', '#122032', '#f4d494', 0.94, true, 1.0);
  drawPeak(ctx, PEAKS[1], baseY + 10, '#2c4d6a', '#14263c', '#f8d89b', 0.98, true, 1.0);
  drawPeak(ctx, PEAKS[3], baseY + 8, '#2c4d6a', '#14263c', '#f8d89b', 0.98, true, 1.0);
  drawPeak(ctx, PEAKS[2], baseY + 16, '#365d7c', '#162b43', '#ffe4a8', 1, true, 1.0);

  // vertical name plaques near each peak's shoulder
  for (const p of PEAKS) {
    const topY = baseY - p.h * 0.62;
    const px = p.x + (p.x < 960 ? -p.w * 0.22 : p.w * 0.22);
    ctx.save();
    ctx.globalAlpha = 0.86;
    ctx.fillStyle = 'rgba(9,15,25,0.55)';
    ctx.beginPath();
    ctx.roundRect(px - 26, topY - 56, 52, p.label.length > 2 ? 172 : 118, 4);
    ctx.fill();
    ctx.strokeStyle = 'rgba(245,212,150,0.5)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    verticalText(ctx, p.label, px, topY - 22, 27, 12, '#f4dfb4', { font: font(27, 700, FONT.serif), alpha: 0.95 });
    ctx.restore();
  }

  // cloud sea below peaks
  for (let i = 0; i < 5; i++) {
    cloudBand(ctx, -80 + i * 370 + Math.sin(t * 0.2 + i) * 40, 820 + (i % 2) * 34, 500, 96, '#d3e2e7', 0.2, 20 + i);
  }

  // tiny Guo Jing on a dune ledge, foreground left; mayfly drifting
  const boyA = smoothstep(49.0, 49.7, t);
  if (boyA > 0.01) {
    ctx.save();
    ctx.globalAlpha = boyA;
    // foreground dark cliff/dune
    ctx.fillStyle = '#070d15';
    ctx.beginPath();
    ctx.moveTo(-80, 940);
    ctx.quadraticCurveTo(160, 850, 420, 900);
    ctx.quadraticCurveTo(540, 926, 640, 1000);
    ctx.lineTo(640, 1120);
    ctx.lineTo(-80, 1120);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(240,206,146,0.28)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-20, 934);
    ctx.quadraticCurveTo(160, 852, 420, 902);
    ctx.stroke();
    guoJing(ctx, 318, 910, 0.46, {
      color: '#1a1e25',
      color2: '#090c11',
      rim: '#f5d496',
      rimAlpha: 0.8,
      cloak: true,
      t,
      phase: 0.8,
    });
    // mayfly: tiny glowing life between heaven and earth
    const mp = clamp((t - 49.28) / 3.4);
    const mx = lerp(720, 800, mp) + Math.sin(t * 1.7) * 34;
    const my = 640 - mp * 30 + Math.sin(t * 2.6) * 26;
    glow(ctx, mx, my, 38, '#f6e2ad', 0.46);
    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate(Math.sin(t * 1.5) * 0.3);
    ctx.fillStyle = 'rgba(248,234,195,0.82)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 2.6, 0.2, 0, TAU);
    ctx.fill();
    const wing = 0.4 + Math.abs(Math.sin(t * 24)) * 0.6;
    ctx.fillStyle = 'rgba(238,229,205,0.3)';
    ctx.beginPath();
    ctx.ellipse(-3, -11 * wing, 11, 5, -0.6, 0, TAU);
    ctx.ellipse(7, -12 * wing, 11, 5, 0.5, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(245,228,196,0.5)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
    // falling leaf near mayfly
    ctx.fillStyle = 'rgba(233,178,95,0.75)';
    for (let i = 0; i < 3; i++) {
      const lx = 860 + i * 54 + Math.sin(t * 0.8 + i) * 30;
      const ly = 600 + i * 60 + Math.cos(t * 0.7 + i * 2) * 24;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(t * 0.6 + i);
      ctx.beginPath();
      ctx.ellipse(0, 0, 11, 4, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  // the imagined self: a golden figure standing on the central peak
  const dreamA = smoothstep(51.35, 52.0, t) * (1 - smoothstep(53.0, 53.4, t));
  if (dreamA > 0.01) {
    ctx.save();
    ctx.globalAlpha = dreamA * 0.88;
    glow(ctx, 960, 380, 240, '#ffe3a1', 0.45);
    // rising sparks from boy to peak
    for (let i = 0; i < 18; i++) {
      const ph = (t * 0.55 + i * 0.055) % 1;
      const sx = lerp(360, 960, ph) + Math.sin(i * 2.3 + t) * (1 - ph) * 160;
      const sy = lerp(840, 380, ease.inOutCubic(ph)) + Math.cos(i * 1.7 + t) * 40;
      ctx.fillStyle = rgba('#ffe4a8', (1 - ph) * 0.7);
      ctx.beginPath();
      ctx.arc(sx, sy, 2 + (1 - ph) * 3, 0, TAU);
      ctx.fill();
    }
    // golden future self
    const selfY = baseY - PEAKS[2].h * 1.0 + 16;
    guoJing(ctx, 960, selfY + 18, 0.52, {
      color: '#f3d38f',
      color2: '#a36e2f',
      rim: '#fff3cc',
      rimAlpha: 0.95,
      cloak: true,
      bow: true,
      t,
      phase: 0.2,
    });
    // halo behind
    halo(ctx, 960, selfY - 86, 130, '#ffe4a4', 0.42, t, true);
    ctx.restore();
  }
  ctx.restore();

  // deep blue vignette
  ctx.fillStyle = radial(ctx, 960, 540, 320, 960, 540, 1260, [
    [0, 'rgba(0,0,0,0)'],
    [0.7, 'rgba(1,5,12,0.2)'],
    [1, 'rgba(1,4,10,0.74)'],
  ]);
  ctx.fillRect(0, 0, 1920, 1080);

  // ---- 53.22–55.155: night training montage fades in over the peaks ----
  const trainA = smoothstep(53.05, 53.45, t);
  if (trainA > 0.01) {
    ctx.save();
    ctx.globalAlpha = trainA;
    fullGradient(ctx, [
      [0, '#030914'],
      [0.36, '#0a213a'],
      [0.64, '#1b3d55'],
      [0.82, '#4c4d48'],
      [1, '#17120e'],
    ]);
    stars(ctx, t, 91, 130, 480, 0.82);
    // five bright stars above (the Five Greats watching)
    for (let i = 0; i < 5; i++) {
      const sx = 520 + i * 210;
      const sy = 150 + Math.sin(i * 1.9) * 40;
      glow(ctx, sx, sy, 46, '#ffe9b8', 0.55);
      ctx.fillStyle = 'rgba(255,246,222,0.92)';
      ctx.beginPath();
      ctx.arc(sx, sy, 5, 0, TAU);
      ctx.fill();
    }
    // crescent moon
    glow(ctx, 1600, 190, 220, '#c8def1', 0.28);
    ctx.fillStyle = 'rgba(237,242,239,0.86)';
    ctx.beginPath();
    ctx.arc(1600, 190, 44, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(5,14,28,0.92)';
    ctx.beginPath();
    ctx.arc(1620, 176, 40, 0, TAU);
    ctx.fill();
    // camp far back
    ctx.fillStyle = '#0b131c';
    ctx.beginPath();
    ctx.moveTo(80, 800);
    ctx.quadraticCurveTo(86, 660, 200, 628);
    ctx.quadraticCurveTo(310, 660, 318, 800);
    ctx.closePath();
    ctx.fill();
    glow(ctx, 190, 790, 110, '#ffad55', 0.36);
    ctx.fillStyle = 'rgba(241,163,78,0.86)';
    ctx.beginPath();
    ctx.moveTo(174, 800);
    ctx.lineTo(182, 714);
    ctx.quadraticCurveTo(200, 698, 220, 714);
    ctx.lineTo(226, 800);
    ctx.closePath();
    ctx.fill();
    // dunes
    dunes(ctx, [
      { y: 780, amp: 30, freq: 0.0023, phase: 0.5, color: '#1b2228' },
      { y: 858, amp: 44, freq: 0.0031, phase: 1.4, color: '#221b15' },
      { y: 966, amp: 48, freq: 0.0025, phase: 2.2, color: '#110d0a' },
    ]);
    // fire glow near boy
    glow(ctx, 900, 820, 420, '#ffb258', 0.25);

    // seven masters as looming silhouettes on the right
    crowd(ctx, {
      x0: 1020,
      x1: 1850,
      yBase: 840,
      count: 7,
      seed: 101,
      color: '#070c13',
      alpha: 0.94,
      minH: 260,
      maxH: 326,
      t,
      bob: 2,
      arms: 0.18,
      spears: 0.28,
      hats: 0.2,
      rim: '#e7bc7f',
      rimAlpha: 0.36,
    });
    // campfire between boy and masters
    glow(ctx, 1010, 836, 280, '#ffb259', 0.36);
    flame(ctx, 1010, 846, 34, t, 5, ['#ffe0a2', '#ff8839']);
    // boy training with staff
    const stumble = smoothstep(54.0, 54.32, t) * (1 - smoothstep(54.55, 54.85, t));
    const rise = ease.outCubic(clamp((t - 54.55) / 0.45));
    const staffAng = lerp(-1.05, 0.95, 0.5 + 0.5 * Math.sin(t * 6.2)) + stumble * 0.4;
    ctx.save();
    ctx.translate(760, 892 + stumble * 18);
    ctx.rotate(stumble * 0.14);
    ctx.scale(1 + stumble * 0.02, 1 - stumble * 0.08);
    // motion arcs
    ctx.save();
    ctx.globalAlpha = 0.45;
    ctx.strokeStyle = 'rgba(246,212,148,0.6)';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(28, -186, 150, -1.2 + staffAng * 0.3, 0.2 + staffAng * 0.3);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(246,212,148,0.22)';
    ctx.lineWidth = 16;
    ctx.stroke();
    ctx.restore();
    guoJing(ctx, 0, 0, 1.32, {
      color: '#2c3744',
      color2: '#0f151e',
      rim: '#ffd18c',
      rimAlpha: 0.75,
      cloak: false,
      t,
      phase: 0.5,
      pose: stumble > 0.4 ? 'kneel' : 'stand',
    });
    // staff in his hand, swinging
    ctx.strokeStyle = '#77502e';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-28 + Math.cos(staffAng) * -108, -150 + Math.sin(staffAng) * -108);
    ctx.lineTo(-28 + Math.cos(staffAng) * 132, -150 + Math.sin(staffAng) * 132);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,226,170,0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-28 + Math.cos(staffAng) * -108, -150 + Math.sin(staffAng) * -108 - 3);
    ctx.lineTo(-28 + Math.cos(staffAng) * 132, -150 + Math.sin(staffAng) * 132 - 3);
    ctx.stroke();
    ctx.restore();
    // dust puff on stumble
    if (stumble > 0.05) {
      for (let i = 0; i < 8; i++) {
        const ph = rand(51, i);
        glow(ctx, 700 + (rand(52, i) - 0.5) * 250, 890 + rand(53, i) * 60, 70, '#d8b384', 0.14 * stumble);
        void ph;
      }
    }
    // rise again glint
    if (t > 54.65) {
      const rp = clamp((t - 54.65) / 0.45);
      glow(ctx, 760, 660, 150, '#ffe2a8', (1 - rp) * 0.28 + 0.1);
    }
    // dark ground fade bottom
    bottomFade(ctx, 260);
    ctx.restore();
  }
  ctx.restore();
}

function bottomFade(ctx: CanvasRenderingContext2D, h: number): void {
  const g = ctx.createLinearGradient(0, 1080 - h, 0, 1080);
  g.addColorStop(0, 'rgba(2,5,9,0)');
  g.addColorStop(1, 'rgba(2,5,9,0.72)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 1080 - h, 1920, h);
}

export function drawThreeBoys(f: Frame, t: number): void {
  const ctx = f.ctx;
  fillAll(ctx, '#05080d');
  if (t < 47.514) {
    const p2 = smoothstep(43.05, 43.55, t);
    // Phase 1: Yin Zhiping / desert
    if (p2 < 0.999) {
      ctx.save();
      ctx.globalAlpha = 1 - p2;
      templeLeft(ctx, t);
      // fade/slide out the left scene slightly as it exits
      drawDesertSide(ctx, t, SEAM - 8, 1920, 'cool', 1);
      drawSeam(ctx, 1);
      ctx.restore();
    }
    // Phase 2: Yang Kang / desert
    if (p2 > 0.001) {
      ctx.save();
      ctx.globalAlpha = p2;
      palaceLeft(ctx, t);
      drawDesertSide(ctx, t, SEAM - 8, 1920, 'warm', 1);
      drawSeam(ctx, 1);
      ctx.restore();
    }
  } else {
    fivePeaks(ctx, t);
  }
}
