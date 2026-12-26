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
  roof,
  fillAll as fill,
} from '../art/common';
import { horseAndRider, farBirds } from '../art/figures';

function jiangnanHouse(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, seed: number, lantern = true, t = 0): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  const w = 210;
  const h = 132;
  // white wall
  const wall = ctx.createLinearGradient(0, -h, 0, 0);
  wall.addColorStop(0, '#d7dbd1');
  wall.addColorStop(0.6, '#c3cbc3');
  wall.addColorStop(1, '#929f9b');
  ctx.fillStyle = wall;
  ctx.fillRect(-w * 0.44, -h, w * 0.88, h);
  // weather stains
  ctx.fillStyle = 'rgba(64,85,86,0.16)';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(-w * 0.32 + i * w * 0.3, -h + 12 + (i % 2) * 18, 28, 44 + i * 8, 0.1, 0, TAU);
    ctx.fill();
  }
  // horse-head gable walls
  const gableSteps = [
    [-w * 0.52, -h - 12, 36, 38],
    [-w * 0.44, -h - 48, 44, 42],
    [w * 0.1, -h - 14, 34, 34],
    [w * 0.18, -h - 46, 40, 36],
  ];
  for (const [gx, gy, gw, gh] of gableSteps) {
    ctx.fillStyle = '#d1d6cc';
    ctx.fillRect(gx, gy, gw, gh);
    ctx.fillStyle = '#1b2528';
    ctx.beginPath();
    ctx.moveTo(gx - 12, gy + 2);
    ctx.lineTo(gx + gw * 0.5, gy - 16);
    ctx.lineTo(gx + gw + 12, gy + 2);
    ctx.closePath();
    ctx.fill();
  }
  // roof
  roof(ctx, 0, -h - 2, w * 1.08, 78, '#162024', { ridge: '#2e3d40', tiles: true, curve: 0.3 });
  // side extension roof
  roof(ctx, w * 0.42, -h + 54, w * 0.54, 62, '#1a2629', { ridge: '#2e3d40', tiles: true, curve: 0.24 });
  // windows and door
  for (let i = 0; i < 2; i++) {
    const wx = -w * 0.26 + i * w * 0.33;
    glow(ctx, wx, -h * 0.52, 52, '#ffc36f', 0.32);
    ctx.fillStyle = '#f2b45c';
    ctx.fillRect(wx - 22, -h * 0.68, 44, 46);
    ctx.strokeStyle = '#2a2420';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(wx, -h * 0.68);
    ctx.lineTo(wx, -h * 0.68 + 46);
    ctx.moveTo(wx - 22, -h * 0.52);
    ctx.lineTo(wx + 22, -h * 0.52);
    ctx.stroke();
  }
  // door
  ctx.fillStyle = '#3b2b21';
  ctx.beginPath();
  ctx.roundRect(w * 0.02, -68, 38, 68, 4);
  ctx.fill();
  // lanterns
  if (lantern) {
    for (const lx of [-w * 0.4, w * 0.36]) {
      const ly = -h + 20 + Math.sin(t * 1.6 + seed + lx) * 4;
      glow(ctx, lx, ly, 56, '#ffad5b', 0.5);
      ctx.fillStyle = '#c7432e';
      ctx.beginPath();
      ctx.ellipse(lx, ly, 11, 15, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,220,150,0.7)';
      ctx.beginPath();
      ctx.ellipse(lx - 2, ly, 4, 8, 0, 0, TAU);
      ctx.fill();
    }
  }
  // reflection hint on water
  ctx.globalAlpha = 0.2;
  ctx.scale(1, -0.55);
  ctx.translate(0, -18);
  ctx.fillStyle = '#e6e5da';
  ctx.fillRect(-w * 0.42, -h * 0.7, w * 0.84, h * 0.7);
  ctx.restore();
}

function willow(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, t: number, seed: number, alpha = 1): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.globalAlpha *= alpha;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // leaning trunk with a little twist
  ctx.strokeStyle = '#1c2a26';
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.bezierCurveTo(-12, -46, 22, -78, 20, -120);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(126,160,128,0.24)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-5, 0);
  ctx.bezierCurveTo(-16, -46, 16, -78, 16, -118);
  ctx.stroke();

  // main boughs as cubic beziers: [P1, P2, P3] from the crown base (18,-112)
  const baseX = 18;
  const baseY = -112;
  const boughs: Array<[number, number, number, number, number, number]> = [
    [-46, -190, -136, -232, -206, -204],
    [58, -196, 152, -240, 232, -196],
    [22, -186, 76, -250, 152, -252],
    [-44, -150, -112, -180, -168, -146],
    [62, -150, 124, -172, 180, -136],
  ];
  ctx.strokeStyle = 'rgba(24,40,34,0.9)';
  for (const [c1x, c1y, c2x, c2y, ex, ey] of boughs) {
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(baseX, baseY);
    ctx.bezierCurveTo(c1x, c1y, c2x, c2y, ex, ey);
    ctx.stroke();
  }

  // soft canopy mass behind the strands
  for (let i = 0; i < 5; i++) {
    const [c1x, c1y, c2x, c2y, ex, ey] = boughs[i];
    const mx = (baseX + 3 * c1x + 3 * c2x + ex) / 8;
    const my = (baseY + 3 * c1y + 3 * c2y + ey) / 8;
    glow(ctx, mx, my - 6, 118 + (i % 2) * 20, '#3f6a58', 0.2);
  }

  // weeping strands hanging from points along every bough
  const strandColors = ['rgba(62,102,80,0.86)', 'rgba(92,134,98,0.82)', 'rgba(130,164,118,0.76)', 'rgba(48,86,72,0.84)'];
  for (let b = 0; b < boughs.length; b++) {
    const [c1x, c1y, c2x, c2y, ex, ey] = boughs[b];
    const n = 8;
    for (let i = 0; i < n; i++) {
      const p = 0.22 + (i / (n - 1)) * 0.78;
      const q = 1 - p;
      const ax = q * q * q * baseX + 3 * q * q * p * c1x + 3 * q * p * p * c2x + p * p * p * ex;
      const ay = q * q * q * baseY + 3 * q * q * p * c1y + 3 * q * p * p * c2y + p * p * p * ey;
      const r1 = rand(seed + b * 13, i * 3);
      const r2 = rand(seed + b * 13 + 5, i * 3 + 1);
      const len = 120 + r1 * 150 + p * 40;
      const sway = Math.sin(t * 1.15 + i * 0.55 + b * 1.3 + seed) * (14 + r2 * 16);
      // slight root lift so strands look attached to the twig
      const color = strandColors[(i + b) % strandColors.length];
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.6 + r2 * 1.2;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.bezierCurveTo(ax + 4 + sway * 0.28, ay + len * 0.3, ax - 5 + sway * 0.72, ay + len * 0.66, ax + sway * 0.95 + (r2 - 0.5) * 16, ay + len);
      ctx.stroke();
      // paired leaf ticks along the outer half
      ctx.fillStyle = i % 3 === 0 ? 'rgba(170,196,142,0.7)' : 'rgba(116,152,112,0.65)';
      for (let k = 2; k <= 5; k++) {
        const lp = k / 6;
        const lx = ax + sway * lp + (k % 2 ? 5 : -5);
        const ly = ay + len * lp * 0.98;
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate((k % 2 ? 0.55 : -0.55) + sway * 0.004);
        ctx.beginPath();
        ctx.ellipse(0, 0, 7.5, 2.4, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
    }
  }
  ctx.restore();
}

function stoneBridge(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, alpha = 1): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = '#596b6c';
  ctx.beginPath();
  ctx.moveTo(-260, 0);
  ctx.quadraticCurveTo(-140, -118, 0, -126);
  ctx.quadraticCurveTo(140, -118, 260, 0);
  ctx.lineTo(260, 22);
  ctx.lineTo(-260, 22);
  ctx.closePath();
  ctx.fill();
  // arch
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.moveTo(-142, 22);
  ctx.quadraticCurveTo(-80, -62, 0, -68);
  ctx.quadraticCurveTo(80, -62, 142, 22);
  ctx.closePath();
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  // railing / top light
  ctx.strokeStyle = 'rgba(219,227,217,0.5)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-248, -4);
  ctx.quadraticCurveTo(-136, -122, 0, -130);
  ctx.quadraticCurveTo(136, -122, 248, -4);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(24,38,40,0.5)';
  ctx.lineWidth = 3;
  for (let i = -3; i <= 3; i++) {
    if (i === 0) continue;
    const px = i * 62;
    const topY = -118 + Math.abs(i) * 24;
    ctx.beginPath();
    ctx.moveTo(px, topY + 6);
    ctx.lineTo(px, topY + 34);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawJourney(f: Frame, t: number): void {
  const ctx = f.ctx;
  const start = 55.155;
  const end = 62.596;
  const u = clamp((t - start) / (end - start));
  const j = smoothstep(0.3, 0.68, u); // desert -> Jiangnan
  const scroll = u * 4100;

  // Sky base (desert warm) then Jiangnan misty overlay
  fullGradient(ctx, [
    [0, '#1f466e'],
    [0.3, '#4f84a9'],
    [0.54, '#b8cad2'],
    [0.7, '#f6d39e'],
    [0.78, '#caa06c'],
    [1, '#6a4a2f'],
  ]);
  if (j > 0.001) {
    ctx.save();
    ctx.globalAlpha = j;
    fullGradient(ctx, [
      [0, '#183b48'],
      [0.3, '#3c6e77'],
      [0.56, '#9bbdba'],
      [0.72, '#d8d6bd'],
      [0.82, '#7e9a91'],
      [1, '#2a403c'],
    ]);
    // soft sun through mist
    glow(ctx, 1320, 300, 480, '#f7e2b9', 0.44);
    ctx.fillStyle = 'rgba(250,238,214,0.42)';
    ctx.beginPath();
    ctx.arc(1320, 300, 74, 0, TAU);
    ctx.fill();
    ctx.restore();
  } else {
    glow(ctx, 1540, 280, 440, '#ffe1a6', 0.5);
    ctx.fillStyle = 'rgba(255,241,208,0.9)';
    ctx.beginPath();
    ctx.arc(1540, 280, 52, 0, TAU);
    ctx.fill();
  }
  if (j > 0.05) {
    // Jiangnan far mountains
    ctx.save();
    ctx.globalAlpha = j * 0.86;
    inkMountains(ctx, {
      baseY: 760,
      x0: -300,
      x1: 2300,
      layers: [
        { height: 360, color: '#3f6168', alpha: 0.42, roughness: 0.75, peaks: 8, seed: 57 },
        { height: 240, color: '#335259', alpha: 0.58, roughness: 0.65, peaks: 7, seed: 71 },
      ],
    });
    // mist layers
    cloudBand(ctx, 80, 640, 720, 96, '#e4e8db', 0.36, 4);
    cloudBand(ctx, 1000, 690, 820, 108, '#e4e8db', 0.32, 8);
    ctx.restore();
  }
  if (j < 0.99) {
    // desert far mesas
    ctx.save();
    ctx.globalAlpha = 1 - j;
    for (let i = -1; i < 4; i++) {
      const mx = ((i * 1200 - scroll * 0.16) % 3600 + 3600) % 3600 - 700;
      if (mx < -500 || mx > 2200) continue;
      ctx.fillStyle = 'rgba(125,112,103,0.62)';
      ctx.beginPath();
      ctx.moveTo(mx - 280, 740);
      ctx.lineTo(mx - 210, 640);
      ctx.lineTo(mx - 80, 622);
      ctx.lineTo(mx - 30, 560);
      ctx.lineTo(mx + 60, 560);
      ctx.lineTo(mx + 100, 642);
      ctx.lineTo(mx + 230, 664);
      ctx.lineTo(mx + 300, 740);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,224,174,0.2)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(mx - 204, 644);
      ctx.lineTo(mx - 80, 626);
      ctx.lineTo(mx - 30, 564);
      ctx.lineTo(mx + 60, 564);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Desert cloud bands
  cloudBand(ctx, 160, 350 + Math.sin(t * 0.1) * 8, 620, 86, '#f4e3c8', 0.2 * (1 - j), 3);
  cloudBand(ctx, 1000, 250, 520, 74, '#f4e3c8', 0.16 * (1 - j), 9);

  // ------------------- midground layers (parallax) -------------------
  // Desert: far dunes scrolling
  ctx.save();
  ctx.globalAlpha = 1 - j;
  dunes(ctx, [
    { y: 742, amp: 28, freq: 0.0029, phase: 0.2 - scroll * 0.0008, color: '#cf9e67' },
    { y: 800, amp: 38, freq: 0.0033, phase: 1.2 - scroll * 0.001, color: '#aa7648' },
    { y: 878, amp: 40, freq: 0.0031, phase: 2.0 - scroll * 0.0012, color: '#6f4a2e' },
  ]);
  // distant desert caravan/tents scrolling by
  for (let i = 0; i < 4; i++) {
    const tx = ((i * 1050 + 200 - scroll * 0.38) % 4200 + 4200) % 4200 - 500;
    if (tx < -300 || tx > 2200) continue;
    ctx.save();
    ctx.translate(tx, 760);
    ctx.fillStyle = 'rgba(42,28,19,0.9)';
    ctx.beginPath();
    ctx.moveTo(-110, 0);
    ctx.quadraticCurveTo(-104, -68, 0, -108);
    ctx.quadraticCurveTo(104, -68, 110, 0);
    ctx.closePath();
    ctx.fill();
    glow(ctx, 0, -26, 80, '#ffad58', 0.4);
    ctx.fillStyle = '#eda750';
    ctx.beginPath();
    ctx.moveTo(-22, 0);
    ctx.lineTo(-16, -44);
    ctx.quadraticCurveTo(0, -54, 16, -44);
    ctx.lineTo(22, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // Jiangnan middle layer: houses, willows, bridge, water
  if (j > 0.001) {
    ctx.save();
    ctx.globalAlpha = j;
    // river / lake band
    const water = ctx.createLinearGradient(0, 760, 0, 960);
    water.addColorStop(0, '#9bb8b3');
    water.addColorStop(0.35, '#5c8583');
    water.addColorStop(1, '#213c3c');
    ctx.fillStyle = water;
    ctx.fillRect(0, 770, 1920, 190);
    // water streaks
    ctx.strokeStyle = 'rgba(238,236,215,0.24)';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 16; i++) {
      const wy = 790 + (i % 7) * 22;
      const wx = ((i * 190 - scroll * 0.26 + Math.sin(t * 0.8 + i) * 30) % 2100 + 2100) % 2100 - 80;
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.quadraticCurveTo(wx + 50, wy - 4, wx + 100 + (i % 3) * 40, wy);
      ctx.stroke();
    }
    // row of houses on far bank
    for (let i = 0; i < 6; i++) {
      const hx = ((i * 440 + 130 - scroll * 0.34) % 2800 + 2800) % 2800 - 340;
      if (hx < -280 || hx > 2220) continue;
      jiangnanHouse(ctx, hx, 806, 0.86 + (i % 3) * 0.08, 30 + i, i % 2 === 0, t);
    }
    // bridge
    const bx = ((1350 - scroll * 0.4) % 3000 + 3000) % 3000 - 400;
    stoneBridge(ctx, bx, 838, 0.92, 0.96);
    // willows on near bank
    for (let i = 0; i < 4; i++) {
      const wx = ((i * 760 + 520 - scroll * 0.58) % 3300 + 3300) % 3300 - 500;
      if (wx < -360 || wx > 2260) continue;
      willow(ctx, wx, 900, 0.95, t, 20 + i, 0.95);
    }
    // small boat
    const boatX = 1500 - ((scroll * 0.44) % 2600);
    if (boatX > -200 && boatX < 2100) {
      ctx.save();
      ctx.translate(boatX, 900);
      ctx.fillStyle = '#1f2b2b';
      ctx.beginPath();
      ctx.moveTo(-66, 0);
      ctx.quadraticCurveTo(0, 20, 76, -2);
      ctx.quadraticCurveTo(58, 22, 0, 20);
      ctx.quadraticCurveTo(-46, 18, -66, 0);
      ctx.fill();
      ctx.strokeStyle = '#1f2b2b';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(12, -4);
      ctx.lineTo(28, -58);
      ctx.stroke();
      // boatman silhouette
      ctx.fillStyle = '#172220';
      ctx.beginPath();
      ctx.ellipse(10, -36, 8, 9, 0, 0, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-8, 0);
      ctx.quadraticCurveTo(-8, -28, 4, -28);
      ctx.lineTo(18, -26);
      ctx.quadraticCurveTo(32, -10, 30, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#4f615d';
      ctx.beginPath();
      ctx.moveTo(-20, -44);
      ctx.lineTo(10, -62);
      ctx.lineTo(38, -44);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  // foreground path / ground band
  if (j < 0.999) {
    ctx.save();
    ctx.globalAlpha = 1 - j;
    const ground = ctx.createLinearGradient(0, 860, 0, 1080);
    ground.addColorStop(0, '#6a4a2d');
    ground.addColorStop(0.35, '#4d3521');
    ground.addColorStop(1, '#1c130d');
    ctx.fillStyle = ground;
    ctx.beginPath();
    ctx.moveTo(0, 898);
    for (let x = 0; x <= 1920; x += 30) {
      ctx.lineTo(x, 884 + 22 * Math.sin((x + scroll * 1.3) * 0.0035) + 10 * Math.sin((x + scroll) * 0.011));
    }
    ctx.lineTo(1920, 1080);
    ctx.lineTo(0, 1080);
    ctx.closePath();
    ctx.fill();
    // scrolling ground streaks
    ctx.strokeStyle = 'rgba(246,205,142,0.28)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 14; i++) {
      const gx = ((i * 210 - scroll * 1.35) % 2940 + 2940) % 2940 - 200;
      const gy = 920 + (i % 5) * 24;
      const len = 70 + (i % 4) * 40;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.quadraticCurveTo(gx + len * 0.5, gy - 7, gx + len, gy);
      ctx.stroke();
    }
    ctx.restore();
  }
  if (j > 0.001) {
    ctx.save();
    ctx.globalAlpha = j;
    const ground = ctx.createLinearGradient(0, 880, 0, 1080);
    ground.addColorStop(0, '#4f6f63');
    ground.addColorStop(0.3, '#36534a');
    ground.addColorStop(1, '#14231f');
    ctx.fillStyle = ground;
    ctx.beginPath();
    ctx.moveTo(0, 916);
    for (let x = 0; x <= 1920; x += 30) {
      ctx.lineTo(x, 900 + 18 * Math.sin((x + scroll * 1.2) * 0.0037) + 8 * Math.sin((x + scroll) * 0.009));
    }
    ctx.lineTo(1920, 1080);
    ctx.lineTo(0, 1080);
    ctx.closePath();
    ctx.fill();
    // tufts
    for (let i = 0; i < 16; i++) {
      const gx = ((i * 180 - scroll * 1.3) % 2880 + 2880) % 2880 - 160;
      const gy = 930 + (i % 5) * 24;
      ctx.strokeStyle = 'rgba(136,170,142,0.4)';
      ctx.lineWidth = 2.4;
      for (let k = -1; k <= 1; k++) {
        ctx.beginPath();
        ctx.moveTo(gx, gy);
        ctx.quadraticCurveTo(gx + k * 8, gy - 15, gx + k * 16, gy - 22);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // dust/speed streaks behind the horse
  for (let i = 0; i < 14; i++) {
    const ph = (t * (0.9 + rand(4, i) * 0.5) + rand(5, i)) % 1;
    const dx = 690 - ph * 560;
    const dy = 804 + rand(6, i) * 116 + Math.sin(ph * 5 + i) * 12;
    glow(ctx, dx, dy, 80 + rand(7, i) * 80, j > 0.5 ? '#cfd8ca' : '#e6c18e', (1 - ph) * 0.18);
  }
  for (let i = 0; i < 8; i++) {
    const y = 470 + i * 44;
    const x = ((t * 900 + i * 260) % 2300) - 250;
    ctx.strokeStyle = rgba(j > 0.5 ? '#ecf1e5' : '#ffe6be', 0.14);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 120 - i * 16, y);
    ctx.stroke();
  }

  // the rider — Xiao Hong Ma carrying Guo Jing south
  const bob = Math.sin(t * 9) * 6;
  ctx.save();
  ctx.translate(0, bob * 0.3);
  // long shadow on ground
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(720, 906, 250, 28, 0, 0, TAU);
  ctx.fill();
  horseAndRider(ctx, 730, 910, 1.36, t, {
    color: '#8b2f21',
    rim: j > 0.5 ? '#fff2d2' : '#ffe0a4',
    bundle: true,
    phase: 0.3,
    flip: true,
  });
  ctx.restore();

  // big loud mnemonic characters (58.792–62.596)
  const reciteA = smoothstep(58.75, 59.05, t);
  if (reciteA > 0.01) {
    const starts = [58.8, 59.28, 59.76, 60.24, 60.72, 61.2, 61.68, 62.16];
    const words = ['气', '沉', '丹', '田', '气', '沉', '丹', '田'];
    ctx.save();
    starts.forEach((st, i) => {
      const age = t - st;
      if (age < 0 || age > 1.55) return;
      const p = age / 1.55;
      const a = Math.min(1, age / 0.12) * (1 - smoothstep(0.62, 1, p));
      const bx = 664 - p * 470 + Math.sin(p * 6 + i) * 22;
      const by = 500 - Math.sin(p * Math.PI) * 130 - (i % 3) * 26 + Math.cos(p * 5 + i) * 14;
      const size = (i % 4 === 1 ? 108 : 92) + (i % 2) * 12;
      ctx.save();
      ctx.globalAlpha = a * reciteA * 0.9;
      ctx.translate(bx, by);
      ctx.rotate((rand(31, i) - 0.5) * 0.28 + Math.sin(p * 6) * 0.06);
      ctx.font = font(size, 400, FONT.brush);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(8,10,12,0.55)';
      ctx.fillText(words[i], 5, 6);
      ctx.fillStyle = i % 2 === 0 ? '#f5dfb2' : '#f1c981';
      ctx.fillText(words[i], 0, 0);
      ctx.restore();
      // sound arcs from mouth
      const arcP = age / 0.42;
      if (arcP < 1) {
        ctx.save();
        ctx.globalAlpha = (1 - arcP) * 0.55 * reciteA;
        ctx.strokeStyle = '#f6e3bd';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        for (let k = 0; k < 3; k++) {
          const r = 32 + arcP * 92 + k * 22;
          ctx.beginPath();
          ctx.arc(690, 568, r, Math.PI * 0.78, Math.PI * 1.08);
          ctx.stroke();
        }
        ctx.restore();
      }
    });
    ctx.restore();
  }

  // far birds in the new sky
  farBirds(ctx, t, 1460, 320, 1.0, 5, j > 0.4 ? 'rgba(30,56,58,0.5)' : 'rgba(40,50,60,0.42)');

  // light vignette
  ctx.fillStyle = radial(ctx, 960, 540, 360, 960, 540, 1260, [
    [0, 'rgba(0,0,0,0)'],
    [0.72, 'rgba(2,5,8,0.16)'],
    [1, 'rgba(2,5,8,0.68)'],
  ]);
  ctx.fillRect(0, 0, 1920, 1080);
}
