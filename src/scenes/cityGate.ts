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
  petals,
  eagle,
  feather,
  ripples,
  inkMountains,
  feather as drawFeather,
} from '../art/common';
import { guoJing, huangRong, farBirds } from '../art/figures';
import { goldDragon } from './storyteller';

function firework(ctx: CanvasRenderingContext2D, x: number, y: number, age: number, color: string, seed: number, size = 240): void {
  if (age < 0 || age > 1.5) return;
  const p = age / 1.5;
  const e = ease.outCubic(clamp(age / 0.7));
  const a = 1 - smoothstep(0.55, 1, p);
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  glow(ctx, x, y, size * (0.9 + p * 0.6), color, 0.3 * a);
  for (let i = 0; i < 44; i++) {
    const ang = (i / 44) * TAU + rand(seed, i) * 0.2;
    const r = size * (0.35 + rand(seed + 3, i) * 0.8) * e;
    const px = x + Math.cos(ang) * r;
    const py = y + Math.sin(ang) * r + p * p * 80; // gravity droop
    ctx.strokeStyle = rgba(color, a * (0.45 + rand(seed + 7, i) * 0.55));
    ctx.lineWidth = 3.6 - p * 1.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(ang) * r * 0.76, y + Math.sin(ang) * r * 0.76 + p * p * 60);
    ctx.lineTo(px, py);
    ctx.stroke();
    ctx.fillStyle = rgba('#fff5dd', a * 0.6);
    ctx.beginPath();
    ctx.arc(px, py, 2.2, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// A: atop the city gate — the spectacle of 降龙
// ---------------------------------------------------------------------------
function gateSpectacle(ctx: CanvasRenderingContext2D, t: number): void {
  const zoom = lerp(1.07, 1.0, ease.outCubic(clamp((t - 147.114) / 1.6)));
  ctx.save();
  ctx.translate(960, 540);
  ctx.scale(zoom, zoom);
  ctx.translate(-960, -540);

  fullGradient(ctx, [
    [0, '#1a0a10'],
    [0.26, '#4a1313'],
    [0.52, '#8f2a18'],
    [0.72, '#d27a34'],
    [0.86, '#8c3a1c'],
    [1, '#200a09'],
  ]);
  // festival glow behind gate
  const cx = 960;
  const cy = 470;
  glow(ctx, cx, 500, 700, '#ffca6b', 0.4);
  rays(ctx, cx, 500, 1300, 24, '#ffe0a0', 0.17, t * 0.08, 0.07, 7, 0.34);
  // fireworks
  firework(ctx, 330, 250, t - 147.35, '#ffd785', 3, 270);
  firework(ctx, 1570, 220, t - 147.7, '#ff9d72', 5, 260);
  firework(ctx, 690, 180, t - 148.35, '#ffe7b0', 7, 210);
  firework(ctx, 1280, 160, t - 148.8, '#ffd07a', 9, 230);
  firework(ctx, 250, 420, t - 149.55, '#ffb574', 11, 200);
  firework(ctx, 1670, 410, t - 149.95, '#ffe2a3', 13, 210);
  firework(ctx, 960, 120, t - 150.1, '#ffeec2', 15, 280);

  // city wall & gate tower
  // lower wall
  ctx.fillStyle = '#231012';
  ctx.fillRect(280, 760, 1360, 340);
  // crenellations
  for (let i = 0; i < 15; i++) {
    ctx.fillStyle = '#31171a';
    ctx.fillRect(280 + i * 92, 734, 54, 40);
  }
  ctx.fillStyle = 'rgba(247,206,142,0.16)';
  ctx.fillRect(280, 760, 1360, 8);
  // wall pillars & gate arch
  ctx.fillStyle = '#1a0c0f';
  ctx.fillRect(770, 838, 380, 262);
  ctx.fillStyle = '#100709';
  ctx.beginPath();
  ctx.moveTo(818, 1080);
  ctx.lineTo(818, 938);
  ctx.quadraticCurveTo(960, 840, 1102, 938);
  ctx.lineTo(1102, 1080);
  ctx.closePath();
  ctx.fill();
  // gate tower tiers
  ctx.fillStyle = '#3a1514';
  ctx.fillRect(650, 588, 620, 150);
  roof(ctx, 960, 592, 980, 160, '#2a0e10', { ridge: '#5c2118', tiles: true, curve: 0.36 });
  ctx.fillStyle = '#431816';
  ctx.fillRect(740, 462, 440, 104);
  roof(ctx, 960, 462, 720, 140, '#2f1011', { ridge: '#e6ba70', tiles: true, curve: 0.38 });
  // balcony deck
  ctx.fillStyle = '#e7b45c';
  ctx.beginPath();
  ctx.roundRect(720, 476, 480, 18, 6);
  ctx.fill();
  ctx.fillStyle = '#2a0e0f';
  ctx.fillRect(744, 492, 432, 22);
  // tower windows/lattice
  for (let i = 0; i < 5; i++) {
    const wx = 704 + i * 122;
    glow(ctx, wx, 628, 64, '#ffb85a', 0.38);
    ctx.fillStyle = 'rgba(243,169,86,0.86)';
    ctx.fillRect(wx - 32, 606, 64, 76);
    ctx.strokeStyle = '#2a1410';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(wx, 606);
    ctx.lineTo(wx, 682);
    ctx.moveTo(wx - 32, 644);
    ctx.lineTo(wx + 32, 644);
    ctx.stroke();
  }
  // couplet plaques / vertical banners on tower
  ctx.save();
  ctx.fillStyle = '#7e1d18';
  ctx.beginPath();
  ctx.roundRect(688, 506, 44, 162, 3);
  ctx.fill();
  ctx.strokeStyle = 'rgba(241,200,126,0.6)';
  ctx.lineWidth = 3;
  ctx.stroke();
  verticalText(ctx, '北俠', 710, 540, 34, 22, '#f6d898', { font: font(34, 700, FONT.serif) });
  ctx.fillStyle = '#7e1d18';
  ctx.beginPath();
  ctx.roundRect(1188, 506, 44, 162, 3);
  ctx.fill();
  ctx.strokeStyle = 'rgba(241,200,126,0.6)';
  ctx.stroke();
  verticalText(ctx, '五絕', 1210, 540, 34, 22, '#f6d898', { font: font(34, 700, FONT.serif) });
  ctx.restore();

  // golden dragon coiling around the tower and the hero (the thing the crowd sees)
  ctx.save();
  ctx.globalAlpha = 0.92;
  goldDragon(ctx, 960, 430, 1.06, t, 0.92, 1);
  ctx.restore();

  // Guo Jing, standing on the balcony, performing the palm — the real, small man inside the legend
  const palm = 0.5 + 0.5 * Math.sin(t * 3.0 - 0.4);
  ctx.save();
  ctx.translate(960, 482);
  // shock rings around his hand
  for (let k = 0; k < 4; k++) {
    const rp = (t * 0.8 + k * 0.25) % 1;
    ctx.strokeStyle = rgba('#ffe4a8', (1 - rp) * 0.5);
    ctx.lineWidth = 8 - rp * 5;
    ctx.beginPath();
    ctx.arc(76, -216, 50 + rp * 240, -1.35, 0.35);
    ctx.stroke();
  }
  halo(ctx, 0, -200, 190, '#ffe2a1', 0.46, t, true);
  guoJing(ctx, 0, 0, 1.12, {
    color: '#2d4155',
    color2: '#0e1620',
    rim: '#fff0c7',
    rimAlpha: 0.96,
    cloak: true,
    bow: false,
    t,
    phase: 0.4,
  });
  // warm front light from the adoration
  glow(ctx, 0, -170, 190, '#ffca78', 0.2 + palm * 0.06);
  ctx.restore();

  // confetti / gold petals
  for (let i = 0; i < 52; i++) {
    const ph = (t * (0.16 + rand(111, i) * 0.2) + rand(112, i)) % 1;
    const px = rand(113, i) * 1920 + Math.sin(t * 1.3 + i) * 28;
    const py = ph * 900 - 20;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(t * (0.6 + rand(114, i)) + i);
    ctx.globalAlpha = 0.3 + rand(115, i) * 0.55;
    ctx.fillStyle = i % 3 === 0 ? '#ffe3a2' : i % 3 === 1 ? '#e25437' : '#f3b59f';
    ctx.beginPath();
    ctx.ellipse(0, 0, 8 + rand(116, i) * 8, 3.8 + rand(117, i) * 2.8, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  // crowd of spectators below the gate, faces lifted, arms up
  crowd(ctx, { x0: -60, x1: 1980, yBase: 1070, count: 40, seed: 121, color: '#120708', alpha: 0.95, minH: 180, maxH: 270, t, bob: 8, arms: 0.78, hats: 0.24, lanterns: 0.24, rim: '#ffc474', rimAlpha: 0.4, spears: 0.1 });
  // frontmost bigger heads at the very bottom edges
  crowd(ctx, { x0: -40, x1: 680, yBase: 1110, count: 8, seed: 127, color: '#080405', alpha: 0.98, minH: 300, maxH: 360, t, bob: 10, arms: 0.5, hats: 0.2, rim: '#ffc474', rimAlpha: 0.38 });
  crowd(ctx, { x0: 1260, x1: 1960, yBase: 1110, count: 8, seed: 131, color: '#080405', alpha: 0.98, minH: 300, maxH: 360, t, bob: 10, arms: 0.5, hats: 0.2, rim: '#ffc474', rimAlpha: 0.38 });

  // gold flecks in the air
  dots(ctx, t, 137, 50, { x0: 120, x1: 1800, y0: 130, y1: 900, color: '#ffe3a7', alpha: 0.5, minR: 0.8, maxR: 3.2, driftY: -20, driftX: 8, twinkle: 0.8 });
  // warm flashy push at the end
  const pushA = smoothstep(150.45, 150.9, t);
  if (pushA > 0.01) {
    ctx.fillStyle = radial(ctx, 960, 520, 80, 960, 520, 1100, [
      [0, `rgba(255,235,194,${0.4 * pushA})`],
      [0.55, `rgba(255,210,150,${0.16 * pushA})`],
      [1, 'rgba(255,210,150,0)'],
    ]);
    ctx.fillRect(0, 0, 1920, 1080);
  }
  ctx.restore();
  // overall warm bloom
  glow(ctx, 960, 520, 900, '#ffd589', 0.12);
  ctx.fillStyle = radial(ctx, 960, 530, 400, 960, 530, 1280, [
    [0, 'rgba(0,0,0,0)'],
    [0.72, 'rgba(10,4,4,0.16)'],
    [1, 'rgba(10,4,4,0.76)'],
  ]);
  ctx.fillRect(0, 0, 1920, 1080);
}

// ---------------------------------------------------------------------------
// B: Peach Blossom Island — in her eyes, only a white eagle
// ---------------------------------------------------------------------------
export function peachTree(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, t: number, seed: number, alpha = 1, flip = false): void {
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  ctx.scale(s, s);
  ctx.globalAlpha *= alpha;
  // trunk, gnarled
  ctx.strokeStyle = '#42342c';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 36;
  ctx.beginPath();
  ctx.moveTo(0, 10);
  ctx.bezierCurveTo(-40, -90, 42, -176, 18, -286);
  ctx.stroke();
  ctx.lineWidth = 18;
  const boughs: Array<[number, number, number, number, number, number]> = [
    [22, -244, -112, -322, -238, -306],
    [18, -272, 132, -364, 270, -310],
    [32, -190, 152, -252, 262, -232],
    [6, -172, -112, -232, -198, -228],
    [22, -292, -42, -380, -122, -412],
  ];
  for (const [ax, ay, bx, by, cx2, cy2] of boughs) {
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.quadraticCurveTo(bx, by, cx2, cy2);
    ctx.stroke();
  }
  // highlight on the trunk
  ctx.strokeStyle = 'rgba(244,208,170,0.3)';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-10, -8);
  ctx.bezierCurveTo(-48, -92, 28, -176, 8, -276);
  ctx.stroke();
  // delicate twigs inside the canopy
  ctx.strokeStyle = '#4a392f';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (const [ax, ay, bx, by, ex, ey] of [
    [-60, -300, -130, -338, -196, -320], [40, -300, 96, -352, 150, -360], [120, -260, 180, -268, 232, -248],
    [-20, -250, -76, -266, -120, -252], [10, -330, -20, -376, -52, -402], [160, -310, 206, -308, 250, -298],
  ] as Array<[number, number, number, number, number, number]>) {
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.quadraticCurveTo(bx, by, ex, ey);
    ctx.stroke();
  }
  // blossom clusters: faint lifting glow + many crisp five-petal blossoms with depth
  const clusters: Array<[number, number, number, number]> = [
    [-198, -310, 108, 0], [-112, -340, 110, 1], [-32, -398, 88, 2], [78, -356, 112, 3], [178, -328, 98, 4], [262, -294, 86, 5],
    [216, -236, 90, 6], [118, -252, 78, 7], [-130, -240, 82, 8], [-46, -298, 84, 9], [150, -394, 80, 10], [-168, -352, 72, 11],
  ];
  for (const [cx2, cy2, rr, id] of clusters) {
    const g = ctx.createRadialGradient(cx2, cy2, rr * 0.08, cx2, cy2, rr * 0.86);
    g.addColorStop(0, 'rgba(250,214,206,0.3)');
    g.addColorStop(0.55, 'rgba(238,168,166,0.14)');
    g.addColorStop(1, 'rgba(228,140,148,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx2, cy2, rr * 0.86, 0, TAU);
    ctx.fill();
    const count = 24;
    for (let k = 0; k < count; k++) {
      const a = rand(seed + id * 3, k) * TAU;
      const d = Math.sqrt(rand(seed + id * 5, k + 40)) * rr * 0.88;
      const fx = cx2 + Math.cos(a) * d;
      const fy = cy2 + Math.sin(a) * d * 0.7;
      const fr = 8 + rand(seed + id * 7, k + 7) * 9;
      const rot = rand(seed + id * 11, k) * TAU + Math.sin(t * 0.8 + k + id) * 0.08;
      const depth = clamp(0.5 + Math.sin(a) * 0.22 + (rand(seed + id * 13, k) - 0.5) * 0.5);
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(rot);
      // soft shadow leaf behind some blossoms for depth
      if (k % 4 === 0) {
        ctx.fillStyle = 'rgba(112,42,62,0.32)';
        ctx.beginPath();
        ctx.ellipse(fr * 0.2, fr * 0.3, fr * 1.08, fr * 0.5, 0.7, 0, TAU);
        ctx.fill();
      }
      if (k % 7 === 3) {
        // a small plum leaf
        ctx.fillStyle = 'rgba(96,128,104,0.78)';
        ctx.beginPath();
        ctx.ellipse(fr * 0.9, fr * 0.3, fr * 0.9, fr * 0.34, 0.5, 0, TAU);
        ctx.fill();
      }
      const cols = depth > 0.62 ? ['#fdeae4', '#f9cfc8', '#f4b3af'] : depth > 0.35 ? ['#fbdad4', '#f4b8b3', '#ea9da0'] : ['#f6c7c2', '#eb9fa3', '#d77e8c'];
      for (let p = 0; p < 5; p++) {
        const pa = (p / 5) * TAU;
        ctx.fillStyle = cols[(k + p) % 3];
        ctx.beginPath();
        ctx.ellipse(Math.cos(pa) * fr * 0.62, Math.sin(pa) * fr * 0.62, fr * 0.68, fr * 0.44, pa, 0, TAU);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.3)';
        ctx.beginPath();
        ctx.ellipse(Math.cos(pa) * fr * 0.8 - fr * 0.1, Math.sin(pa) * fr * 0.8 - fr * 0.08, fr * 0.26, fr * 0.13, pa, 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = '#d95a66';
      ctx.beginPath();
      ctx.arc(0, 0, fr * 0.2, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#ffe4a6';
      ctx.lineWidth = Math.max(1.2, fr * 0.08);
      ctx.lineCap = 'round';
      for (let s2 = 0; s2 < 5; s2++) {
        const sa = (s2 / 5) * TAU + 0.3;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(sa) * fr * 0.42, Math.sin(sa) * fr * 0.42);
        ctx.stroke();
      }
      ctx.restore();
    }
  }
  // hanging twigs with buds
  ctx.strokeStyle = '#4a392f';
  ctx.lineWidth = 5;
  for (let i = 0; i < 5; i++) {
    const sx = -150 + i * 90;
    const sy = -276 + Math.sin(i * 1.8) * 22;
    const sway = Math.sin(t * 1.2 + i) * 12;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(sx + 12, sy + 82, sx - 8 + sway, sy + 162);
    ctx.stroke();
    for (let k = 0; k < 4; k++) {
      const bx = sx + (k % 2 ? 9 : -4) + sway * (k / 4);
      const by = sy + 34 + k * 38;
      glow(ctx, bx, by, 20, '#ffc7bf', 0.18);
      for (let p = 0; p < 5; p++) {
        const pa = (p / 5) * TAU + k;
        ctx.fillStyle = p % 2 ? '#fbe0d9' : '#f4b3ae';
        ctx.beginPath();
        ctx.ellipse(bx + Math.cos(pa) * 6, by + Math.sin(pa) * 6, 6.4, 4.2, pa, 0, TAU);
        ctx.fill();
      }
    }
  }
  ctx.restore();
}

function peachIsland(ctx: CanvasRenderingContext2D, t: number): void {
  // soft jade-and-peach dusk
  fullGradient(ctx, [
    [0, '#172f3b'],
    [0.26, '#2f5961'],
    [0.52, '#7ea9a4'],
    [0.72, '#d8cdb6'],
    [0.82, '#eec9ae'],
    [1, '#162c31'],
  ]);
  // warm low sun through mist
  glow(ctx, 460, 360, 620, '#ffe1b5', 0.44);
  rays(ctx, 460, 360, 1000, 16, '#ffead0', 0.12, t * 0.04, 0.06, 3, 0.3);
  // pale sun
  ctx.fillStyle = 'rgba(253,237,212,0.9)';
  ctx.beginPath();
  ctx.arc(460, 360, 72, 0, TAU);
  ctx.fill();
  cloudBand(ctx, 100, 250, 660, 90, '#f3e3d1', 0.24, 4);
  cloudBand(ctx, 860, 300, 700, 96, '#f3e3d1', 0.18, 9);
  // far misty islands / mountains
  inkMountains(ctx, {
    baseY: 760,
    x0: -40,
    x1: 1960,
    layers: [
      { height: 400, color: 'rgba(52,94,100,0.4)', roughness: 0.7, peaks: 6, seed: 61 },
      { height: 260, color: 'rgba(39,78,86,0.52)', roughness: 0.62, peaks: 5, seed: 73 },
    ],
  });
  cloudBand(ctx, 0, 640, 860, 110, '#e9e7d8', 0.36, 4);
  cloudBand(ctx, 900, 690, 1020, 120, '#e9e7d8', 0.32, 8);

  // water / lake
  ctx.fillStyle = linear(ctx, 0, 742, 0, 1080, [
    [0, '#93b7b2'],
    [0.3, '#5d8c8f'],
    [0.68, '#2f545e'],
    [1, '#10262f'],
  ]);
  ctx.fillRect(0, 742, 1920, 350);
  // sun reflection broken into soft glints on the water
  for (let i = 0; i < 10; i++) {
    const yy = 766 + i * 28;
    const ww = Math.max(18, 86 - i * 6.6);
    ctx.fillStyle = `rgba(255,228,188,${0.34 - i * 0.028})`;
    ctx.beginPath();
    ctx.ellipse(460 + Math.sin(t * 1.1 + i * 1.5) * 12, yy, ww, 7, 0, 0, TAU);
    ctx.fill();
  }
  // water highlights
  ctx.strokeStyle = 'rgba(244,236,214,0.26)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 22; i++) {
    const wy = 776 + (i % 9) * 30;
    const wx = ((i * 113 + Math.sin(t * 0.6 + i) * 40) % 1920 + 1920) % 1920;
    const len = 70 + (i % 4) * 40;
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.quadraticCurveTo(wx + len * 0.5, wy - 4, wx + len, wy);
    ctx.stroke();
  }
  // reflections of peach island
  ctx.save();
  ctx.globalAlpha = 0.2;
  ctx.scale(1, -0.45);
  ctx.translate(0, -3520);
  ctx.fillStyle = '#eab8b1';
  for (const [rx, ry, rr] of [[1120, 640, 170], [1480, 610, 130], [1020, 670, 120]] as Array<[number, number, number]>) {
    ctx.beginPath();
    ctx.arc(rx, ry, rr, 0, TAU);
    ctx.fill();
  }
  ctx.restore();

  // little island shore on the right/center where Huang Rong stands
  ctx.fillStyle = linear(ctx, 0, 850, 0, 1080, [
    [0, '#314a43'],
    [0.3, '#253a36'],
    [1, '#0c1718'],
  ]);
  ctx.beginPath();
  ctx.moveTo(760, 1010);
  ctx.quadraticCurveTo(960, 892, 1220, 904);
  ctx.quadraticCurveTo(1540, 908, 1920, 852);
  ctx.lineTo(1920, 1080);
  ctx.lineTo(640, 1080);
  ctx.closePath();
  ctx.fill();
  // grassy shore edge
  ctx.strokeStyle = 'rgba(201,206,156,0.4)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(760, 1010);
  ctx.quadraticCurveTo(960, 892, 1220, 904);
  ctx.stroke();
  // rocks & small flowers
  for (let i = 0; i < 7; i++) {
    const rx = 860 + i * 128;
    const ry = 942 + (i % 3) * 28;
    ctx.fillStyle = 'rgba(50,74,69,0.8)';
    ctx.beginPath();
    ctx.ellipse(rx, ry, 40 + (i % 2) * 16, 16, 0.1, 0, TAU);
    ctx.fill();
    if (i % 2 === 0) {
      glow(ctx, rx + 30, ry - 18, 26, '#ffe5d6', 0.4);
      for (let k = 0; k < 4; k++) {
        ctx.fillStyle = k % 2 ? '#fbe4dc' : '#f2b6b1';
        ctx.beginPath();
        ctx.arc(rx + 30 + Math.cos(k * 1.57) * 5, ry - 18 + Math.sin(k * 1.57) * 5, 4.6, 0, TAU);
        ctx.fill();
      }
    }
  }

  // distant pavilion on a far island (left, faint)
  ctx.save();
  ctx.globalAlpha = 0.3;
  ctx.translate(240, 760);
  ctx.fillStyle = '#263e42';
  ctx.fillRect(-50, -34, 100, 80);
  roof(ctx, 0, -34, 170, 60, '#22383c', { ridge: '#8da19f', tiles: false, curve: 0.32 });
  ctx.restore();

  // big peach tree behind Huang Rong (right)
  peachTree(ctx, 1460, 932, 1.32, t, 21, 1);
  // smaller tree far right, framing
  peachTree(ctx, 1830, 910, 1.05, t, 37, 0.88, true);

  // Huang Rong under the blossoms; white eagle gliding toward her from the left
  ctx.save();
  // soft aura behind her
  glow(ctx, 1188, 690, 260, '#fff0d4', 0.14);
  huangRong(ctx, 1188, 922, 1.42, {
    t,
    phase: 0.4,
    color: '#d3e5db',
    color2: '#7ea89f',
    rim: '#fff0cf',
    rimAlpha: 0.9,
    branch: false,
    hairFlow: 1.1,
  });
  ctx.restore();

  // white eagle: descends from the upper left, comes to rest in the air near her
  const ep = ease.inOutSine(clamp((t - 150.95) / 3.2));
  const ex = lerp(560, 940, ep) + Math.sin(t * 0.7) * 16;
  const ey = lerp(250, 430, ep) + Math.sin(t * 1.1 + 0.4) * 14;
  glow(ctx, ex + 24, ey + 10, 280, '#fff1d7', 0.28);
  // thin feather trail behind
  for (let i = 0; i < 5; i++) {
    const p = i / 5;
    drawFeather(ctx, ex + 120 + p * 240, ey + 30 + p * 92 + Math.sin(t * 0.8 + i) * 16, 24 + i * 3, 0.6 + p * 0.5, '#fcf7ed', 0.5 * (1 - p * 0.6));
  }
  eagle(ctx, ex, ey, lerp(190, 230, ep), {
    flap: t * 1.7,
    rot: lerp(0.2, -0.05, ep),
    color: '#fffdf6',
    glow: '#fff2d6',
    glowAlpha: 0.52,
    alpha: clamp((t - 150.9) / 0.8, 0, 1),
  });
  // petals drifting everywhere
  petals(ctx, t, 31, 78, { x0: -80, x1: 2000, y0: -80, y1: 1080, color: '#fce3dc', color2: '#f2aaa5', alpha: 0.86, fall: 50, wind: 44, size: 12 });
  petals(ctx, t, 47, 24, { x0: 900, x1: 1900, y0: 240, y1: 900, color: '#f9d2cb', color2: '#ee9f9f', alpha: 0.9, fall: 36, wind: -28, size: 10 });
  // far birds
  farBirds(ctx, t, 640, 300, 0.8, 5, 'rgba(43,79,86,0.44)');
  // floating motes of light
  dots(ctx, t, 53, 44, { x0: 60, x1: 1860, y0: 180, y1: 940, color: '#ffe9cf', alpha: 0.35, minR: 0.8, maxR: 2.6, driftX: 10, driftY: -8, twinkle: 0.8 });
  // soft mist / vignette (kept lighter than other scenes)
  const mist = ctx.createLinearGradient(0, 600, 0, 1080);
  mist.addColorStop(0, 'rgba(20,46,48,0)');
  mist.addColorStop(0.55, 'rgba(20,46,48,0.18)');
  mist.addColorStop(1, 'rgba(10,24,27,0.72)');
  ctx.fillStyle = mist;
  ctx.fillRect(0, 560, 1920, 520);
  ctx.fillStyle = radial(ctx, 1040, 520, 420, 1040, 520, 1300, [
    [0, 'rgba(0,0,0,0)'],
    [0.72, 'rgba(10,24,28,0.08)'],
    [1, 'rgba(8,20,24,0.56)'],
  ]);
  ctx.fillRect(0, 0, 1920, 1080);
}

export function drawCityGate(f: Frame, t: number): void {
  const ctx = f.ctx;
  fillAll(ctx, '#0b0506');
  // A ends around 150.95; B starts at 150.951
  if (t < 151.3) {
    const outA = 1 - smoothstep(150.82, 151.14, t);
    ctx.save();
    ctx.globalAlpha = outA;
    gateSpectacle(ctx, t);
    ctx.restore();
  }
  if (t > 150.72) {
    const inB = smoothstep(150.82, 151.14, t);
    ctx.save();
    ctx.globalAlpha = inB;
    peachIsland(ctx, t);
    ctx.restore();
  }
}
