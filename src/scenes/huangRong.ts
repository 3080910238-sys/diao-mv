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
  roof,
  halo,
  verticalText,
  crowd,
  petals,
  ripples,
  windLines,
} from '../art/common';
import { guoJing, beggarGirl, farBirds } from '../art/figures';

/** A row of simple rooftops for the distant town silhouette. */
function townSilhouette(
  ctx: CanvasRenderingContext2D,
  x0: number,
  x1: number,
  baseY: number,
  count: number,
  color: string,
  roofColor: string,
  seed = 1,
  windows = true,
): void {
  for (let i = 0; i < count; i++) {
    const t0 = (i + 0.15 + rand(seed, i) * 0.25) / count;
    const t1 = (i + 0.9 + rand(seed + 2, i) * 0.05) / count;
    const xa = lerp(x0, x1, t0);
    const xb = lerp(x0, x1, t1);
    const cx = (xa + xb) / 2;
    const w = xb - xa;
    const wallH = 74 + rand(seed + 3, i) * 70;
    const topY = baseY - wallH;
    ctx.fillStyle = color;
    ctx.fillRect(cx - w * 0.4, topY, w * 0.8, wallH + 18);
    // roof
    const roofH = 30 + rand(seed + 4, i) * 26;
    ctx.fillStyle = roofColor;
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.6, topY + 10);
    ctx.quadraticCurveTo(cx - w * 0.36, topY + 2, cx - w * 0.26, topY - roofH);
    ctx.lineTo(cx + w * 0.26, topY - roofH);
    ctx.quadraticCurveTo(cx + w * 0.36, topY + 2, cx + w * 0.6, topY + 10);
    ctx.quadraticCurveTo(cx, topY + 19, cx - w * 0.6, topY + 10);
    ctx.closePath();
    ctx.fill();
    // tiny ridge highlight
    ctx.strokeStyle = 'rgba(226,188,120,0.22)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.26, topY - roofH + 2);
    ctx.lineTo(cx + w * 0.26, topY - roofH + 2);
    ctx.stroke();
    if (windows && w > 90) {
      for (let k = 0; k < 2; k++) {
        if (rand(seed + 8 + i, k) > 0.35) {
          ctx.fillStyle = 'rgba(242,180,92,0.36)';
          ctx.fillRect(cx - w * 0.16 + k * w * 0.2, topY + 22, w * 0.12, 18);
        }
      }
    }
  }
}

/** dense autumn foliage: many small warm leaves clustered in soft glowing masses */
function autumnCanopy(ctx: CanvasRenderingContext2D, clumps: Array<[number, number, number]>, seed: number, t: number): void {
  const palette = ['#f8cf80', '#f0b25b', '#e09246', '#cb6d38', '#ae4f30', '#8c3e29'];
  for (const [ccx, ccy, rr] of clumps) {
    // soft depth glows (no hard blob edges)
    glow(ctx, ccx + rr * 0.08, ccy + rr * 0.14, rr * 1.16, '#743417', 0.34);
    glow(ctx, ccx - rr * 0.12, ccy - rr * 0.14, rr * 0.95, '#e0964a', 0.22);
    const n = Math.round(24 + rr * 0.13);
    for (let k = 0; k < n; k++) {
      const ang = rand(seed + ccx, k * 3) * TAU;
      const dist = Math.sqrt(rand(seed + 3, k * 3 + ccx)) * rr * 0.96;
      const px = ccx + Math.cos(ang) * dist * 1.04;
      const py = ccy + Math.sin(ang) * dist * 0.56;
      // higher & leftward leaves catch more light
      const depth = clamp(0.52 + (Math.sin(ang) * -0.28) + (dist / rr) * -0.12 + (rand(seed + 5, k + ccx) - 0.5) * 0.42);
      const ci = Math.min(palette.length - 1, Math.floor(depth * palette.length + rand(seed + 7, k + ccx) * 1.2));
      const sz = 11 + rand(seed + 9, k + ccx * 2) * 15;
      const rot = rand(seed + 11, k + ccx) * TAU + Math.sin(t * 0.9 + k) * 0.12;
      const sway = Math.sin(t * 0.8 + k * 0.7 + ccx) * 3;
      ctx.save();
      ctx.translate(px + sway, py);
      ctx.rotate(rot);
      ctx.globalAlpha = 0.8 + rand(seed + 13, k) * 0.2;
      ctx.fillStyle = palette[ci];
      ctx.beginPath();
      ctx.moveTo(-sz, 0);
      ctx.quadraticCurveTo(-sz * 0.2, -sz * 0.72, sz, -sz * 0.05);
      ctx.quadraticCurveTo(-sz * 0.1, sz * 0.62, -sz, 0);
      ctx.closePath();
      ctx.fill();
      // lit upper edge
      ctx.fillStyle = 'rgba(255,238,192,0.26)';
      ctx.beginPath();
      ctx.ellipse(-sz * 0.08, -sz * 0.26, sz * 0.6, sz * 0.15, -0.1, 0, TAU);
      ctx.fill();
      // midrib
      ctx.strokeStyle = 'rgba(88,40,18,0.34)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-sz * 0.84, 0);
      ctx.lineTo(sz * 0.8, -sz * 0.04);
      ctx.stroke();
      ctx.restore();
    }
    // bright accents on the lit side
    for (let k = 0; k < 5; k++) {
      const px = ccx - rr * 0.3 + (rand(seed + 17, k + ccx) - 0.5) * rr;
      const py = ccy - rr * 0.2 + (rand(seed + 19, k + ccx) - 0.5) * rr * 0.5;
      ctx.fillStyle = 'rgba(255,228,164,0.5)';
      ctx.beginPath();
      ctx.ellipse(px, py + Math.sin(t + k) * 3, 8, 3.4, rand(seed + 21, k + ccx) * 3, 0, TAU);
      ctx.fill();
    }
  }
}

// ---------------------------------------------------------------------------
// Phase A: autumn lane, a traveller alone
// ---------------------------------------------------------------------------
function autumnLane(ctx: CanvasRenderingContext2D, t: number, alpha: number): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  fullGradient(ctx, [
    [0, '#11202b'],
    [0.28, '#263c46'],
    [0.52, '#606666'],
    [0.68, '#a67d59'],
    [0.8, '#c68f56'],
    [1, '#221711'],
  ]);
  // low amber sun behind roofs
  glow(ctx, 1480, 618, 420, '#ffc173', 0.42);
  ctx.fillStyle = 'rgba(255,227,170,0.86)';
  ctx.beginPath();
  ctx.arc(1480, 626, 66, 0, TAU);
  ctx.fill();
  cloudBand(ctx, 160, 250, 600, 90, '#c5c5bd', 0.18, 4);
  cloudBand(ctx, 910, 330, 620, 96, '#c5c5bd', 0.14, 9);
  farBirds(ctx, t, 1220, 300, 0.9, 5, 'rgba(25,35,44,0.5)');
  // distant town roofs
  townSilhouette(ctx, -40, 1960, 824, 8, '#1a2226', '#131a1e', 5, true);
  // street ground
  ctx.fillStyle = linear(ctx, 0, 740, 0, 1080, [
    [0, '#5b4a3c'],
    [0.32, '#4b3a2e'],
    [1, '#1b120d'],
  ]);
  ctx.beginPath();
  ctx.moveTo(0, 832);
  ctx.lineTo(1920, 804);
  ctx.lineTo(1920, 1080);
  ctx.lineTo(0, 1080);
  ctx.closePath();
  ctx.fill();
  // stone slabs lines
  ctx.strokeStyle = 'rgba(21,14,10,0.34)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.moveTo(120 + i * 238, 812 + (i % 2) * 10);
    ctx.lineTo(40 + i * 246, 1080);
    ctx.stroke();
  }
  // stalls and lanterns on both sides
  const drawStall = (sx: number, sy: number, ss: number, seed: number) => {
    ctx.save();
    ctx.translate(sx, sy);
    ctx.scale(ss, ss);
    // awning
    ctx.fillStyle = '#2a1c15';
    ctx.beginPath();
    ctx.moveTo(-140, -210);
    ctx.lineTo(140, -210);
    ctx.lineTo(105, -92);
    ctx.lineTo(-105, -92);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(226,185,118,0.36)';
    ctx.lineWidth = 4;
    for (let k = -3; k <= 3; k++) {
      ctx.beginPath();
      ctx.moveTo(k * 38, -208);
      ctx.lineTo(k * 28, -94);
      ctx.stroke();
    }
    // posts
    ctx.fillStyle = '#1d120d';
    ctx.fillRect(-96, -94, 15, 196);
    ctx.fillRect(82, -94, 15, 196);
    // counter
    ctx.fillStyle = '#3b2418';
    ctx.fillRect(-110, 42, 220, 62);
    ctx.fillStyle = '#6f4a2d';
    ctx.fillRect(-124, 32, 248, 16);
    // baskets / goods
    for (let k = 0; k < 3; k++) {
      glow(ctx, -60 + k * 62, 6, 70, '#ffb65e', 0.28);
      ctx.fillStyle = '#7b5a35';
      ctx.beginPath();
      ctx.ellipse(-60 + k * 62, 6, 32, 15, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#f0c77e';
      ctx.beginPath();
      ctx.ellipse(-60 + k * 62, -6, 25, 13, 0, 0, TAU);
      ctx.fill();
    }
    // lantern
    const lx = 96;
    const ly = -160 + Math.sin(t * 1.4 + seed) * 5;
    glow(ctx, lx, ly, 136, '#ffb055', 0.45);
    ctx.fillStyle = '#df8a3d';
    ctx.beginPath();
    ctx.ellipse(lx, ly, 24, 34, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,240,198,0.7)';
    ctx.beginPath();
    ctx.ellipse(lx - 4, ly, 9, 18, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  };
  drawStall(250, 744, 1.0, 1);
  drawStall(1720, 760, 0.9, 4);

  // tree silhouette on right, canopy overhead
  ctx.save();
  ctx.strokeStyle = '#0d1114';
  ctx.lineCap = 'round';
  ctx.lineWidth = 36;
  ctx.beginPath();
  ctx.moveTo(1520, 880);
  ctx.bezierCurveTo(1480, 630, 1560, 420, 1660, 220);
  ctx.stroke();
  ctx.lineWidth = 16;
  const boughs: Array<[number, number, number, number, number, number]> = [
    [1522, 570, 1350, 400, 1180, 300],
    [1560, 460, 1760, 330, 1900, 240],
    [1624, 300, 1480, 180, 1320, 120],
  ];
  for (const [ax, ay, bx, by, cx, cy] of boughs) {
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.quadraticCurveTo(bx, by, cx, cy);
    ctx.stroke();
  }
  // autumn canopy: dense warm leaves in soft clusters
  const clumps: Array<[number, number, number]> = [
    [1780, 170, 190],
    [1520, 140, 210],
    [1260, 210, 170],
    [1870, 310, 140],
    [1400, 84, 140],
    [1670, 280, 140],
    [1110, 290, 100],
  ];
  autumnCanopy(ctx, clumps, 7, t);
  ctx.restore();

  // indifferent passers-by, paired and blurred
  crowd(ctx, { x0: 60, x1: 720, yBase: 812, count: 7, seed: 71, color: '#131a1f', alpha: 0.62, minH: 130, maxH: 180, t, bob: 2, arms: 0.12, hats: 0.2 });
  crowd(ctx, { x0: 1420, x1: 1840, yBase: 792, count: 5, seed: 77, color: '#131a1f', alpha: 0.54, minH: 120, maxH: 166, t, bob: 2, arms: 0.1, hats: 0.25 });

  // Guo Jing walking alone, moving slowly from right toward the centre-left
  const walkP = ease.outCubic(clamp((t - 77.978) / 3.4));
  const gx = lerp(1380, 1030, walkP);
  const bob = Math.sin(t * 5.2) * 5;
  ctx.save();
  ctx.translate(0, bob);
  // long evening shadow
  ctx.fillStyle = 'rgba(6,8,12,0.36)';
  ctx.beginPath();
  ctx.moveTo(gx - 10, 886);
  ctx.lineTo(gx + 120, 878);
  ctx.lineTo(gx - 170, 980);
  ctx.lineTo(gx - 310, 974);
  ctx.closePath();
  ctx.fill();
  guoJing(ctx, gx, 902, 1.34, {
    color: '#2d3e4e',
    color2: '#0f1720',
    rim: '#ffca84',
    rimAlpha: 0.76,
    hatBack: true,
    bundle: true,
    cloak: true,
    pose: 'walk',
    t,
    phase: 0.3,
  });
  ctx.restore();

  // autumn leaves, lots of them, swirling
  petals(ctx, t, 31, 64, {
    x0: -80,
    x1: 2000,
    y0: -60,
    y1: 1080,
    kind: 'leaf',
    color: '#e5a94e',
    color2: '#bf5d34',
    alpha: 0.86,
    fall: 56,
    wind: 78,
    size: 12,
  });
  // extra swirl near the tree
  for (let i = 0; i < 22; i++) {
    const ph = (t * (0.22 + rand(41, i) * 0.25) + rand(42, i)) % 1;
    const ang = ph * TAU * 1.4 + i;
    const rad = 80 + ph * 330;
    const lx = 1520 + Math.cos(ang) * rad;
    const ly = 560 + Math.sin(ang) * rad * 0.46 + ph * 220;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(ang * 2.4);
    ctx.globalAlpha = (1 - ph) * 0.8;
    ctx.fillStyle = i % 3 === 0 ? '#f2c36f' : i % 3 === 1 ? '#d8823d' : '#a94f2f';
    ctx.beginPath();
    ctx.ellipse(0, 0, 11, 4.6, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  // cool lonely grade + warm stall lights
  ctx.fillStyle = linear(ctx, 0, 0, 0, 1080, [
    [0, 'rgba(6,16,26,0.4)'],
    [0.45, 'rgba(8,16,22,0.12)'],
    [1, 'rgba(6,8,10,0.42)'],
  ]);
  ctx.fillRect(0, 0, 1920, 1080);
  ctx.fillStyle = radial(ctx, 960, 560, 360, 960, 560, 1260, [
    [0, 'rgba(0,0,0,0)'],
    [0.72, 'rgba(2,5,9,0.26)'],
    [1, 'rgba(2,5,9,0.8)'],
  ]);
  ctx.fillRect(0, 0, 1920, 1080);
  ctx.restore();
}

// ---------------------------------------------------------------------------
// seated Guo Jing sharing his food
// ---------------------------------------------------------------------------
function seatedGuoJing(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  t: number,
  offer: number,
  passed: number,
  alpha: number,
): { handX: number; handY: number } {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.globalAlpha *= alpha;
  // ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.beginPath();
  ctx.ellipse(-14, 4, 142, 20, 0, 0, TAU);
  ctx.fill();

  // folded legs / robe mound
  const robe = ctx.createLinearGradient(-120, -160, 90, 0);
  robe.addColorStop(0, '#3c4f61');
  robe.addColorStop(0.5, '#243443');
  robe.addColorStop(1, '#0d141c');
  ctx.fillStyle = robe;
  ctx.beginPath();
  ctx.moveTo(-126, 0);
  ctx.bezierCurveTo(-138, -40, -116, -86, -78, -98);
  ctx.bezierCurveTo(-58, -136, -6, -166, 36, -152);
  ctx.bezierCurveTo(80, -138, 112, -82, 116, -18);
  ctx.quadraticCurveTo(108, 6, 76, 4);
  ctx.quadraticCurveTo(20, 12, -44, 6);
  ctx.quadraticCurveTo(-90, 8, -126, 0);
  ctx.closePath();
  ctx.fill();
  // knee highlight
  ctx.strokeStyle = 'rgba(230,214,186,0.22)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-92, -42);
  ctx.quadraticCurveTo(-66, -86, -26, -86);
  ctx.stroke();

  // torso, leaning left toward the girl
  ctx.fillStyle = robe;
  ctx.beginPath();
  ctx.moveTo(-42, -202);
  ctx.quadraticCurveTo(12, -208, 44, -176);
  ctx.quadraticCurveTo(68, -118, 54, -42);
  ctx.quadraticCurveTo(14, -28, -32, -52);
  ctx.quadraticCurveTo(-46, -124, -42, -202);
  ctx.closePath();
  ctx.fill();
  // collar / criss-cross
  ctx.strokeStyle = 'rgba(235,220,196,0.32)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-30, -198);
  ctx.quadraticCurveTo(-10, -160, 14, -128);
  ctx.moveTo(18, -198);
  ctx.quadraticCurveTo(2, -160, -8, -134);
  ctx.stroke();
  // belt
  ctx.fillStyle = '#11151a';
  ctx.fillRect(-40, -76, 98, 12);
  ctx.fillStyle = 'rgba(213,170,94,0.5)';
  ctx.fillRect(-4, -76, 13, 12);

  // far arm resting on knee
  ctx.strokeStyle = '#1a2632';
  ctx.lineWidth = 30;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(30, -176);
  ctx.quadraticCurveTo(54, -126, 36, -70);
  ctx.stroke();
  // near arm reaching out with bread
  const handX = lerp(-58, -104, offer);
  const handY = lerp(-104, -82, offer) + passed * 16;
  ctx.strokeStyle = '#2d3e4e';
  ctx.lineWidth = 34;
  ctx.beginPath();
  ctx.moveTo(-28, -180);
  ctx.quadraticCurveTo(-66, -148, handX, handY);
  ctx.stroke();
  // sleeve cuff trim
  ctx.strokeStyle = 'rgba(235,219,190,0.3)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(handX + 18, handY - 12);
  ctx.lineTo(handX + 28, handY + 12);
  ctx.stroke();
  // hand
  ctx.fillStyle = '#c5966f';
  ctx.beginPath();
  ctx.ellipse(handX - 10, handY - 2, 16, 13, -0.12, 0, TAU);
  ctx.fill();

  // bread in hand before it is taken
  if (offer > 0.1 && passed < 0.95) {
    const breadA = 1 - smoothstep(0.25, 0.95, passed);
    ctx.save();
    ctx.globalAlpha *= breadA;
    ctx.translate(handX - 30, handY - 10);
    ctx.rotate(-0.15);
    glow(ctx, 0, 0, 60, '#ffd490', 0.3);
    ctx.fillStyle = '#e4b16c';
    ctx.beginPath();
    ctx.ellipse(0, 0, 27, 17, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#f3cf8d';
    ctx.beginPath();
    ctx.ellipse(-4, -5, 18, 9, -0.1, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(120,73,34,0.6)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-10, -8);
    ctx.lineTo(8, -2);
    ctx.moveTo(-8, 0);
    ctx.lineTo(10, 6);
    ctx.stroke();
    ctx.restore();
  }

  // head (profile/3-quarter facing left-down)
  ctx.save();
  ctx.translate(-28, -232);
  // hair bun
  ctx.fillStyle = '#0c0c0f';
  ctx.beginPath();
  ctx.ellipse(24, -36, 17, 15, 0.1, 0, TAU);
  ctx.fill();
  // back hair
  ctx.beginPath();
  ctx.ellipse(18, -2, 36, 38, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(216,172,98,0.62)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(10, -28);
  ctx.quadraticCurveTo(24, -24, 37, -28);
  ctx.stroke();
  // face
  const skin = ctx.createLinearGradient(-42, -20, 26, 36);
  skin.addColorStop(0, '#d2a679');
  skin.addColorStop(1, '#8b6344');
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.moveTo(-32, -14);
  ctx.bezierCurveTo(-26, -36, 8, -38, 26, -18);
  ctx.bezierCurveTo(36, 0, 32, 26, 16, 36);
  ctx.bezierCurveTo(2, 44, -20, 38, -32, 22);
  ctx.lineTo(-41, 9);
  ctx.quadraticCurveTo(-46, 4, -38, 0);
  ctx.closePath();
  ctx.fill();
  // hair line
  ctx.fillStyle = '#0d0c0e';
  ctx.beginPath();
  ctx.moveTo(-34, -10);
  ctx.bezierCurveTo(-28, -40, 12, -42, 29, -18);
  ctx.quadraticCurveTo(10, -28, -6, -24);
  ctx.quadraticCurveTo(-20, -20, -34, -10);
  ctx.fill();
  // brow / eye / mouth (looking down at the girl)
  ctx.strokeStyle = '#1e1511';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-29, -7);
  ctx.quadraticCurveTo(-18, -12, -8, -7);
  ctx.stroke();
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-28, 2);
  ctx.quadraticCurveTo(-19, 6, -10, 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-26, 20);
  ctx.quadraticCurveTo(-16, 23, -8, 19);
  ctx.stroke();
  // ear
  ctx.fillStyle = '#aa7d5c';
  ctx.beginPath();
  ctx.ellipse(24, 3, 8, 12, 0.2, 0, TAU);
  ctx.fill();
  ctx.restore();

  // warm rim light from the left (stall/heart)
  ctx.strokeStyle = 'rgba(255,193,110,0.62)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-126, -8);
  ctx.bezierCurveTo(-136, -44, -114, -84, -76, -98);
  ctx.moveTo(-42, -200);
  ctx.quadraticCurveTo(-48, -128, -34, -54);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,193,110,0.45)';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(-28, -232, 37, -2.4, -0.8);
  ctx.stroke();

  ctx.restore();
  return { handX: x + (handX - 30) * s, handY: y + (handY - 6) * s };
}

function drawBokeh(ctx: CanvasRenderingContext2D, t: number): void {
  const lights: Array<[number, number, number, string, number]> = [
    [220, 460, 58, '#ffb65c', 0.25],
    [330, 510, 36, '#ffd288', 0.22],
    [1450, 520, 46, '#ffbf6d', 0.2],
    [1570, 470, 70, '#ffc574', 0.16],
    [1250, 360, 28, '#f3d8a2', 0.16],
  ];
  for (const [x, y, r, col, a] of lights) {
    glow(ctx, x + Math.sin(t * 0.5 + x) * 6, y + Math.cos(t * 0.4 + y) * 6, r * 2.2, col, a * (0.82 + 0.18 * Math.sin(t * 1.1 + x)));
  }
}

// ---------------------------------------------------------------------------
// Phase B: sharing bread, the pure heart
// ---------------------------------------------------------------------------
function sharingScene(ctx: CanvasRenderingContext2D, t: number, alpha: number): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  fullGradient(ctx, [
    [0, '#0f1d28'],
    [0.26, '#253d43'],
    [0.5, '#53605b'],
    [0.68, '#a77a56'],
    [0.8, '#c38e57'],
    [1, '#221610'],
  ]);
  // dusk glow
  glow(ctx, 1320, 560, 480, '#ffc377', 0.24);
  cloudBand(ctx, 120, 270, 700, 96, '#d2c6b4', 0.16, 4);
  cloudBand(ctx, 870, 200, 560, 84, '#d2c6b4', 0.12, 9);
  drawBokeh(ctx, t);

  // distant rooftops
  townSilhouette(ctx, 560, 1980, 850, 6, '#182328', '#111a1e', 9, true);

  // ground
  ctx.fillStyle = linear(ctx, 0, 760, 0, 1080, [
    [0, '#4b3b30'],
    [0.36, '#3b2c23'],
    [1, '#140d0a'],
  ]);
  ctx.beginPath();
  ctx.moveTo(0, 842);
  ctx.quadraticCurveTo(520, 812, 960, 828);
  ctx.quadraticCurveTo(1460, 842, 1920, 810);
  ctx.lineTo(1920, 1080);
  ctx.lineTo(0, 1080);
  ctx.closePath();
  ctx.fill();
  // cobble hints
  ctx.strokeStyle = 'rgba(18,11,8,0.3)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.ellipse(380 + i * 230, 880 + (i % 3) * 26, 74, 13, 0, 0, Math.PI);
    ctx.stroke();
  }

  // big autumn tree on the right
  ctx.save();
  ctx.strokeStyle = '#0b1012';
  ctx.lineCap = 'round';
  ctx.lineWidth = 62;
  ctx.beginPath();
  ctx.moveTo(1352, 950);
  ctx.bezierCurveTo(1318, 700, 1420, 500, 1476, 330);
  ctx.stroke();
  ctx.lineWidth = 26;
  const boughs: Array<[number, number, number, number, number, number]> = [
    [1338, 700, 1160, 540, 1010, 440],
    [1402, 530, 1560, 400, 1750, 320],
    [1450, 390, 1310, 270, 1140, 200],
    [1470, 340, 1640, 200, 1840, 150],
  ];
  for (const [ax, ay, bx, by, cx, cy] of boughs) {
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.quadraticCurveTo(bx, by, cx, cy);
    ctx.stroke();
  }
  // trunk highlight + bark strokes
  ctx.strokeStyle = 'rgba(226,168,94,0.26)';
  ctx.lineWidth = 15;
  ctx.beginPath();
  ctx.moveTo(1322, 936);
  ctx.bezierCurveTo(1292, 704, 1388, 508, 1452, 334);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(6,10,12,0.55)';
  ctx.lineWidth = 5;
  for (const [ox, oy, len, rot] of [[1352, 880, 54, 0.1], [1346, 760, 48, -0.1], [1366, 650, 44, 0.16], [1400, 540, 36, -0.12], [1432, 440, 30, 0.1]] as Array<[number, number, number, number]>) {
    ctx.save();
    ctx.translate(ox, oy);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.moveTo(-len / 2, 0);
    ctx.quadraticCurveTo(0, 6, len / 2, 0);
    ctx.stroke();
    ctx.restore();
  }
  ctx.strokeStyle = 'rgba(226,168,94,0.22)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(1382, 900);
  ctx.bezierCurveTo(1362, 760, 1400, 640, 1446, 520);
  ctx.stroke();
  // autumn canopy (dense little leaves)
  const clumps: Array<[number, number, number]> = [
    [1750, 170, 210],
    [1480, 140, 220],
    [1180, 230, 185],
    [1890, 310, 150],
    [1300, 118, 140],
    [1660, 310, 135],
    [990, 330, 95],
    [1540, 350, 100],
  ];
  autumnCanopy(ctx, clumps, 17, t);
  ctx.restore();

  // food stall on the left, glowing warm
  ctx.save();
  ctx.translate(300, 760);
  // warm glow
  glow(ctx, 120, -80, 520, '#ffad55', 0.38);
  // awning
  ctx.fillStyle = '#241711';
  ctx.beginPath();
  ctx.moveTo(-300, -380);
  ctx.lineTo(310, -340);
  ctx.lineTo(260, -194);
  ctx.lineTo(-250, -224);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(232,192,123,0.38)';
  ctx.lineWidth = 5;
  for (let k = -4; k <= 4; k++) {
    ctx.beginPath();
    ctx.moveTo(k * 64, -364);
    ctx.lineTo(k * 56, -206);
    ctx.stroke();
  }
  // posts
  ctx.fillStyle = '#180f0b';
  ctx.fillRect(-240, -230, 22, 280);
  ctx.fillRect(240, -204, 22, 260);
  // stall body / counter
  ctx.fillStyle = '#2a1911';
  ctx.fillRect(-270, 4, 520, 100);
  ctx.fillStyle = '#6e472a';
  ctx.fillRect(-292, -8, 566, 24);
  // bamboo steamers (three stacks, woven bands + warm glow)
  for (let st = 0; st < 3; st++) {
    const sx = 118 + st * 64;
    const sy = -8;
    for (let k = 0; k < 3; k++) {
      const ey = sy - k * 38;
      glow(ctx, sx, ey - 12, 120, '#ffc270', 0.24);
      // body (slightly domed top + rounded side)
      const sg = ctx.createLinearGradient(sx - 60, ey - 20, sx + 60, ey + 14);
      sg.addColorStop(0, k % 2 ? '#d8ad6c' : '#c4955a');
      sg.addColorStop(0.5, k % 2 ? '#c19051' : '#ae7c44');
      sg.addColorStop(1, '#7c5229');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.ellipse(sx, ey, 58, 19, 0, 0, TAU);
      ctx.fill();
      ctx.fillRect(sx - 58, ey, 116, 14);
      ctx.beginPath();
      ctx.ellipse(sx, ey + 14, 58, 19, 0, 0, Math.PI);
      ctx.fill();
      // shading under the rim
      ctx.fillStyle = 'rgba(60,34,16,0.45)';
      ctx.beginPath();
      ctx.ellipse(sx, ey + 16, 56, 9, 0, 0, Math.PI);
      ctx.fill();
      // woven side bands
      ctx.strokeStyle = 'rgba(72,42,20,0.45)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(sx, ey + 8, 58, 18, 0, 0.08, Math.PI - 0.08);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(250,226,178,0.36)';
      ctx.lineWidth = 2.4;
      for (let w = -3; w <= 3; w++) {
        const wx = sx + w * 16;
        ctx.beginPath();
        ctx.moveTo(wx, ey + 3 + Math.abs(w) * 1.6);
        ctx.lineTo(wx + 2, ey + 22 + Math.abs(w) * 1.2);
        ctx.stroke();
      }
      // rim
      ctx.strokeStyle = 'rgba(248,222,172,0.62)';
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.ellipse(sx, ey, 57, 18.5, 0, Math.PI, TAU);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(60,34,16,0.5)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(sx, ey, 57, 18.5, 0, 0, Math.PI);
      ctx.stroke();
    }
    // domed woven lid on top
    const ly = sy - 3 * 38;
    ctx.fillStyle = '#b9884e';
    ctx.beginPath();
    ctx.ellipse(sx, ly - 2, 54, 20, 0, Math.PI, TAU);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(250,224,174,0.4)';
    ctx.beginPath();
    ctx.ellipse(sx - 12, ly - 15, 24, 8, -0.2, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(72,42,20,0.45)';
    ctx.lineWidth = 2.2;
    for (let w = -2; w <= 2; w++) {
      ctx.beginPath();
      ctx.ellipse(sx, ly - 2, Math.abs(w) * 18 + 2, 18, 0, Math.PI, TAU);
      ctx.stroke();
    }
    ctx.fillStyle = '#7d5327';
    ctx.beginPath();
    ctx.ellipse(sx, ly - 22, 9, 5, 0, 0, TAU);
    ctx.fill();
    // steam wisps rising
    ctx.strokeStyle = 'rgba(246,232,208,0.22)';
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    for (let k = 0; k < 2; k++) {
      const sxx = sx - 16 + k * 32;
      ctx.beginPath();
      ctx.moveTo(sxx, ly - 34 - k * 6);
      ctx.bezierCurveTo(sxx - 36, ly - 108 + Math.sin(t * 1.6 + st + k) * 20, sxx + 36, ly - 180, sxx + Math.sin(t * 1.3 + st + k) * 24, ly - 250);
      ctx.stroke();
    }
  }
  // bowls at the front
  for (let k = 0; k < 3; k++) {
    glow(ctx, -160 + k * 86, 12, 70, '#ffbf6e', 0.3);
    ctx.fillStyle = '#e6d7bd';
    ctx.beginPath();
    ctx.ellipse(-160 + k * 86, 16, 46, 15, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#a54e2b';
    ctx.beginPath();
    ctx.ellipse(-160 + k * 86, 12, 34, 8, 0, 0, TAU);
    ctx.fill();
  }
  // hanging lantern
  const lx = 256;
  const ly = -316 + Math.sin(t * 1.6) * 5;
  ctx.strokeStyle = '#160d09';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(lx, -350);
  ctx.lineTo(lx, ly - 34);
  ctx.stroke();
  glow(ctx, lx, ly, 190, '#ffb057', 0.5);
  ctx.fillStyle = '#e38f3d';
  ctx.beginPath();
  ctx.ellipse(lx, ly, 28, 40, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,242,202,0.72)';
  ctx.beginPath();
  ctx.ellipse(lx - 5, ly, 10, 21, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#6f2a19';
  ctx.fillRect(lx - 17, ly - 44, 34, 8);
  ctx.fillRect(lx - 17, ly + 36, 34, 8);
  ctx.restore();

  // fallen leaves scattered on the cobbles under the tree
  for (let i = 0; i < 26; i++) {
    const lx = 1020 + rand(81, i) * 760;
    const ly = 900 + rand(83, i) * 124;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(rand(85, i) * TAU);
    ctx.fillStyle = ['#d9863d', '#b9542f', '#e8b25c', '#a1432b'][i % 4];
    ctx.globalAlpha = 0.5 + rand(87, i) * 0.35;
    ctx.beginPath();
    ctx.ellipse(0, 0, 11 + rand(89, i) * 8, 4 + rand(91, i) * 2, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  // interactions
  const offer = smoothstep(81.98, 82.72, t);
  const reach = smoothstep(82.28, 83.02, t) - 0.32 * smoothstep(83.25, 83.9, t);
  const passed = smoothstep(83.02, 83.46, t);
  const heart = smoothstep(83.75, 84.45, t);
  const beat = 0.5 + 0.5 * Math.sin(t * 5.2);

  // warm pool of light around the two figures
  glow(ctx, 900, 760, 480, heart > 0.4 ? '#ffb260' : '#ffd08b', 0.16 + heart * 0.14);

  // bread flying / given
  if (passed > 0.01 && passed < 0.95) {
    // passing sparkle briefly
    const pa = Math.sin(passed * Math.PI);
    glow(ctx, 921, 800 - pa * 24, 70, '#ffd78c', 0.4 * pa);
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * TAU + t;
      ctx.fillStyle = rgba('#ffe4aa', 0.7 * pa);
      ctx.beginPath();
      ctx.arc(921 + Math.cos(ang) * 34, 800 - pa * 24 + Math.sin(ang) * 24, 3, 0, TAU);
      ctx.fill();
    }
  }

  // puddle on the cobbles — glimpse of the real Huang Rong (drawn beneath the figures)
  const refA = smoothstep(83.0, 83.8, t);
  if (refA > 0.01) {
    ctx.save();
    ctx.globalAlpha = refA;
    ctx.translate(700, 934);
    // puddle
    glow(ctx, 0, 0, 170, '#9ed8e2', 0.2);
    ctx.fillStyle = '#18303c';
    ctx.beginPath();
    ctx.ellipse(0, 0, 136, 36, -0.02, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(239,229,208,0.36)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, 136, 36, -0.02, 0, TAU);
    ctx.stroke();
    // reflected sky
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 0, 132, 33, -0.02, 0, TAU);
    ctx.clip();
    ctx.fillStyle = linear(ctx, 0, -31, 0, 31, [
      [0, '#274d62'],
      [0.6, '#8db8bf'],
      [1, '#e7c08e'],
    ]);
    ctx.fillRect(-150, -44, 300, 88);
    // tiny true-face reflection: clean face, bright eyes, golden hairband
    ctx.save();
    ctx.translate(10 + Math.sin(t * 1.3) * 3, -2); ctx.scale(1.18, 1.18);
    // hair
    ctx.fillStyle = '#17161b';
    ctx.beginPath();
    ctx.ellipse(0, -2, 30, 30, 0, 0, TAU);
    ctx.fill();
    // face
    ctx.fillStyle = '#f1d4b8';
    ctx.beginPath();
    ctx.ellipse(0, 2, 19, 21, 0, 0, TAU);
    ctx.fill();
    // hair fringe
    ctx.fillStyle = '#17161b';
    ctx.beginPath();
    ctx.moveTo(-22, -6);
    ctx.quadraticCurveTo(-10, -28, 14, -22);
    ctx.quadraticCurveTo(2, -13, -22, -6);
    ctx.fill();
    // golden hairband
    ctx.strokeStyle = '#f4cd78';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-21, -18);
    ctx.quadraticCurveTo(0, -29, 21, -18);
    ctx.stroke();
    // bright eyes
    ctx.fillStyle = '#241816';
    ctx.beginPath();
    ctx.arc(-7, 0, 2.6, 0, TAU);
    ctx.arc(8, 0, 2.6, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#9d5b52';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-5, 11);
    ctx.quadraticCurveTo(1, 14, 7, 10);
    ctx.stroke();
    ctx.restore();
    // ripples
    ripples(ctx, 10, 0, 96, t, '#f4ecd8', 0.36, 3, 0.22, 0.26);
    ctx.restore();
    ctx.restore();
  }

  // girl first, then Guo Jing in front (he opens space for her)
  beggarGirl(ctx, 838, 896, 1.14, {
    color: '#4e4840',
    rim: '#ffd18c',
    t,
    reach,
  });
  // bread in her hand after taking it
  if (passed > 0.55) {
    const ha = smoothstep(0.55, 1, passed);
    const bx = 838 + (42 + reach * 54 + 4) * 1.14;
    const by = 896 + (-62 - reach * 8 - 2) * 1.14;
    ctx.save();
    ctx.globalAlpha *= ha;
    glow(ctx, bx, by - 4, 52, '#ffd490', 0.28);
    ctx.fillStyle = '#e4b16c';
    ctx.beginPath();
    ctx.ellipse(bx, by - 4, 23, 15, -0.1, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#f3cf8d';
    ctx.beginPath();
    ctx.ellipse(bx - 4, by - 8, 14, 8, -0.1, 0, TAU);
    ctx.fill();
    // a little extra piece from Guo Jing's hand floats to her as half bread
    ctx.restore();
  }
  // the two halves: Guo Jing keeps his half
  seatedGuoJing(ctx, 1050, 904, 1.22, t, offer, passed, 1);

  // heart lamp — the pure heart (赤子之心)
  const hx = 1050 - 14 * 1.22;
  const hy = 904 - 150 * 1.22;
  if (heart > 0.001 || t > 83.0) {
    const baseA = 0.25 + heart * 0.7;
    glow(ctx, hx, hy, 90 + heart * 160 + beat * 18, '#ffb14e', baseA * 0.7);
    glow(ctx, hx, hy, 44 + beat * 8, '#ffe1a2', baseA * 0.8);
    glow(ctx, hx, hy, 22, '#e94a2d', (0.35 + heart * 0.55) * (0.75 + 0.25 * beat));
    // tiny bright core
    ctx.save();
    ctx.globalAlpha *= 0.85;
    ctx.fillStyle = '#ffe8b6';
    ctx.beginPath();
    ctx.ellipse(hx, hy, 7 + beat * 2, 10 + beat * 2, -0.2, 0, TAU);
    ctx.fill();
    ctx.restore();
    if (heart > 0.05) {
      // rising warm motes from the heart
      for (let i = 0; i < 16; i++) {
        const ph = (t * (0.28 + rand(61, i) * 0.2) + rand(62, i)) % 1;
        const px = hx + Math.sin(i * 2.7 + t * 1.1) * (26 + ph * 90);
        const py = hy - ph * 260;
        ctx.fillStyle = rgba('#ffcf85', (1 - ph) * 0.72 * heart);
        ctx.beginPath();
        ctx.arc(px, py, 1.6 + rand(63, i) * 2.6, 0, TAU);
        ctx.fill();
      }
    }
  }

  // falling autumn leaves, joined by peach petals as the heart glows
  petals(ctx, t, 41, 34, {
    x0: -80,
    x1: 2000,
    y0: -60,
    y1: 1080,
    kind: 'leaf',
    color: '#e5a94e',
    color2: '#bf5d34',
    alpha: 0.8,
    fall: 48,
    wind: 52,
    size: 11,
  });
  if (heart > 0.02) {
    petals(ctx, t, 73, 34, {
      x0: -80,
      x1: 2000,
      y0: -50,
      y1: 1040,
      kind: 'petal',
      color: '#f8d0c2',
      color2: '#f1a7a0',
      alpha: 0.82 * heart,
      fall: 42,
      wind: 46,
      size: 11,
    });
  }
  // a white feather drifting down near the end
  const feA = smoothstep(84.25, 84.7, t);
  if (feA > 0.01) {
    const fp = clamp((t - 84.25) / 1.3);
    feather(ctx, 1160 - fp * 70 + Math.sin(t * 2.2) * 18, 420 + fp * 180, 34, 0.85 + Math.sin(t * 2) * 0.3, '#fbf6ec', feA * 0.92 * (1 - smoothstep(0.86, 1, fp) * 0.4));
  }

  // warm bloom as the heart catches
  if (heart > 0.01) {
    rays(ctx, hx, hy, 1000, 14, '#ffd28a', 0.11 * heart, t * 0.16, 0.08, 6, 0.3);
    ctx.fillStyle = radial(ctx, hx, hy, 40, hx, hy, 1100, [
      [0, `rgba(255,193,112,${0.18 * heart})`],
      [0.45, `rgba(255,170,96,${0.08 * heart})`],
      [1, 'rgba(255,170,96,0)'],
    ]);
    ctx.fillRect(0, 0, 1920, 1080);
  }
  // vignette
  ctx.fillStyle = radial(ctx, 940, 560, 360, 940, 560, 1260, [
    [0, 'rgba(0,0,0,0)'],
    [0.7, 'rgba(3,5,8,0.2)'],
    [1, 'rgba(3,5,8,0.74)'],
  ]);
  ctx.fillRect(0, 0, 1920, 1080);
  ctx.restore();
}

export function drawHuangRong(f: Frame, t: number): void {
  const ctx = f.ctx;
  fillAll(ctx, '#05070b');
  const outA = 1 - smoothstep(81.34, 81.94, t);
  const inB = smoothstep(81.34, 81.94, t);
  if (outA > 0.001) autumnLane(ctx, t, outA);
  if (inB > 0.001) sharingScene(ctx, t, inB);
}
