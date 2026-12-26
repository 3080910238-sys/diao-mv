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
  snow,
  dots,
  dunes,
  eagle,
  feather,
  inkSplatter,
  brushStroke,
  sealStamp,
  tracked,
  cloudBand,
  fillAll,
  roof,
  inkMountains,
  pine,
  mistBand,
  embers,
} from '../art/common';
import { guoJing } from '../art/figures';

function creditBlock(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  label: string,
  name: string,
  alpha: number,
  t: number,
  start: number,
  align: 'left' | 'center' = 'left',
): void {
  if (alpha <= 0.001) return;
  const dt = t - start;
  const e = ease.outCubic(clamp(dt / 0.6));
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(0, (1 - e) * 14);
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  // line + label
  ctx.fillStyle = rgba(C.goldBright, 0.85);
  ctx.fillRect(align === 'left' ? x : x - 22, y - 42, align === 'left' ? 38 : 44, 2.5);
  ctx.font = font(17, 500, FONT.sans);
  ctx.fillStyle = 'rgba(238,220,190,0.7)';
  const labelChars = Array.from(label);
  if (align === 'left') {
    let cx = x + 52;
    for (const ch of labelChars) {
      ctx.fillText(ch, cx, y - 33);
      cx += ctx.measureText(ch).width + 8;
    }
    ctx.font = font(36, 700, FONT.serif);
    ctx.fillStyle = '#f5e8d2';
    ctx.fillText(name, x, y + 12);
  } else {
    ctx.font = font(36, 700, FONT.serif);
    ctx.fillStyle = '#f5e8d2';
    ctx.textAlign = 'center';
    ctx.fillText(name, x, y + 12);
    ctx.font = font(17, 500, FONT.sans);
    ctx.fillStyle = 'rgba(238,220,190,0.7)';
    tracked(ctx, label, x, y - 33, 8, { align: 'center' });
  }
  ctx.restore();
}

/** soft diagonal Milky Way dust band (edge-free radial haze + dense star dust) */
function milkyWay(ctx: CanvasRenderingContext2D, x: number, y: number, len: number, thick: number, angle: number, alpha: number, seed = 5): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  // soft elliptical haze: radial gradient inside a scaled context, so it fades on every side
  ctx.save();
  ctx.scale(1, thick / len);
  const R = len / 2;
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, R);
  g.addColorStop(0, rgba('#9fc0ea', 0.15 * alpha));
  g.addColorStop(0.32, rgba('#86aede', 0.1 * alpha));
  g.addColorStop(0.66, rgba('#6f97c8', 0.04 * alpha));
  g.addColorStop(1, rgba('#6f97c8', 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, TAU);
  ctx.fill();
  // darker dust lane winding through the middle
  const g2 = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 0.78);
  g2.addColorStop(0, rgba('#030814', 0.26 * alpha));
  g2.addColorStop(0.55, rgba('#030814', 0.1 * alpha));
  g2.addColorStop(1, rgba('#030814', 0));
  ctx.save();
  ctx.translate(12, 46);
  ctx.scale(1, 0.22);
  ctx.fillStyle = g2;
  ctx.beginPath();
  ctx.arc(0, 0, R * 0.78, 0, TAU);
  ctx.fill();
  ctx.restore();
  ctx.restore();
  // dense star dust concentrated near the band
  for (let i = 0; i < 110; i++) {
    const px = (rand(seed, i * 3) - 0.5) * len * 0.92;
    const spread = 1 - Math.abs(px) / (len * 0.5);
    const py = (rand(seed + 1, i * 3 + 1) - 0.5) * thick * (0.14 + spread * 0.62) * (0.3 + 0.7 * rand(seed + 9, i));
    const r = 0.5 + rand(seed + 2, i * 3 + 2) * 1.15;
    ctx.globalAlpha = alpha * (0.2 + rand(seed + 3, i) * 0.62) * (0.35 + spread * 0.65);
    ctx.fillStyle = i % 4 === 0 ? '#ffe9c8' : '#dce9fa';
    ctx.beginPath();
    ctx.arc(px, py, r, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

/** golden brush calligraphy title with thin rings and dry-brush sweep behind it */
function titleBackdrop(ctx: CanvasRenderingContext2D, cx: number, cy: number, t: number, rv: number, alpha: number, size: number): void {
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  // deep wash behind the glyph
  ctx.fillStyle = radial(ctx, cx, cy, 60, cx, cy, size * 2.5, [
    [0, `rgba(2,8,18,${0.62 * rv})`],
    [0.55, `rgba(3,10,22,${0.34 * rv})`],
    [1, 'rgba(3,10,22,0)'],
  ]);
  ctx.fillRect(cx - size * 2.8, cy - size * 2.2, size * 5.6, size * 4.4);
  // thin golden enso rings (rotating very slowly)
  ctx.save();
  ctx.translate(cx, cy + size * 0.02);
  ctx.rotate(t * 0.035);
  for (const [r, a, lw, dash] of [
    [size * 1.12, 0.3 * rv, 2.4, 1],
    [size * 1.2, 0.16 * rv, 1.6, 0.75],
    [size * 1.33, 0.1 * rv, 1.4, 0.6],
  ] as Array<[number, number, number, number]>) {
    ctx.strokeStyle = rgba(C.goldBright, a * dash);
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.arc(0, 0, r, -0.35, TAU - 0.62);
    ctx.stroke();
  }
  // tick marks like an old astrolabe ring
  ctx.strokeStyle = rgba(C.goldPale, 0.2 * rv);
  ctx.lineWidth = 2;
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * TAU;
    const r0 = size * 1.24;
    const r1 = r0 + (i % 4 === 0 ? 18 : 9);
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
    ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
    ctx.stroke();
  }
  ctx.restore();
  // dry-brush ink sweep under the glyph
  const sweep = ease.outCubic(clamp(rv));
  brushStroke(ctx, cx - size * 0.86, cy + size * 0.665, cx - size * 0.86 + size * 1.72 * sweep, cy + size * 0.645, size * 0.115, '#05111f', 0.62 * rv, 23, -14);
  brushStroke(ctx, cx - size * 0.8, cy + size * 0.68, cx - size * 0.8 + size * 1.6 * sweep, cy + size * 0.66, size * 0.02, C.goldBright, 0.5 * rv, 31, -10);
  // drifting gold dust
  for (let i = 0; i < 26; i++) {
    const ph = rand(41, i) * TAU;
    const orbit = size * (0.62 + rand(43, i) * 0.62);
    const a = ph + t * (0.05 + rand(45, i) * 0.06);
    const px = cx + Math.cos(a) * orbit;
    const py = cy + Math.sin(a) * orbit * 0.62 + Math.sin(t * 0.5 + ph) * 20;
    const tw = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * 1.2 + ph * 3));
    glow(ctx, px, py, 9, '#f5d48f', 0.35 * tw * rv);
    ctx.fillStyle = rgba('#ffeac0', 0.7 * tw * rv);
    ctx.beginPath();
    ctx.arc(px, py, 1.3 + rand(47, i) * 1.4, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

/** draw the big golden 雕 with layered shadow and foil gradient */
function drawTitleGlyph(ctx: CanvasRenderingContext2D, cx: number, cy: number, t: number, rv: number, alpha: number, size: number): void {
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.translate(cx + Math.sin(t * 0.5) * 4, cy + Math.sin(t * 0.7) * 5);
  const sc = lerp(1.16, 1, rv);
  ctx.scale(sc, sc);
  ctx.globalAlpha *= alpha * clamp(rv * 1.25);
  ctx.font = font(size, 400, FONT.brush);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  glow(ctx, 0, 10, size * 0.95, '#d9a552', 0.22 + 0.04 * Math.sin(t * 1.4));
  // layered shadows: deep blue-black + faint vermilion echo
  ctx.fillStyle = 'rgba(1,4,10,0.66)';
  ctx.fillText('雕', size * 0.036, size * 0.058);
  ctx.fillStyle = 'rgba(122,36,24,0.4)';
  ctx.fillText('雕', size * 0.018, size * 0.03);
  // golden foil body
  ctx.fillStyle = linear(ctx, -size * 0.34, -size * 0.48, size * 0.36, size * 0.5, [
    [0, '#fff9ea'],
    [0.26, '#f7e5ba'],
    [0.54, '#e3ba70'],
    [0.8, '#c28c44'],
    [1, '#9c6b33'],
  ]);
  ctx.fillText('雕', 0, 0);
  // bright inner edge + dark lower edge for dimension
  ctx.strokeStyle = 'rgba(255,247,224,0.28)';
  ctx.lineWidth = 2.2;
  ctx.strokeText('雕', 0, 0);
  ctx.restore();
}

function snowVillage(ctx: CanvasRenderingContext2D, t: number, alpha: number): void {
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  // winter night sky
  fullGradient(ctx, [
    [0, '#02060d'],
    [0.36, '#081828'],
    [0.68, '#122b41'],
    [1, '#16242f'],
  ]);
  // faint milky way
  milkyWay(ctx, 880, 170, 1500, 360, -0.42, 0.75, 8);
  stars(ctx, t, 4, 150, 430, 0.62);

  // moon: halo, soft disc with craters, wisps of cloud
  glow(ctx, 1450, 228, 460, '#9fc2e2', 0.26);
  glow(ctx, 1450, 228, 190, '#d7e8f6', 0.42);
  const mg = ctx.createRadialGradient(1434, 212, 6, 1450, 228, 58);
  mg.addColorStop(0, '#ffffff');
  mg.addColorStop(0.55, '#eaf1f8');
  mg.addColorStop(1, '#c0d2e2');
  ctx.fillStyle = mg;
  ctx.beginPath();
  ctx.arc(1450, 228, 54, 0, TAU);
  ctx.fill();
  // maria (craters) for texture
  ctx.fillStyle = 'rgba(140,168,196,0.32)';
  for (const [cx, cy, r] of [
    [1432, 210, 11],
    [1468, 242, 14],
    [1442, 246, 7],
    [1472, 208, 5.5],
    [1454, 224, 4.5],
  ] as Array<[number, number, number]>) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, r, r * 0.82, 0.4, 0, TAU);
    ctx.fill();
  }
  cloudBand(ctx, 1170, 286, 540, 74, '#9fb6ca', 0.22, 4);
  cloudBand(ctx, 960, 218, 380, 56, '#9fb6ca', 0.11, 9);
  cloudBand(ctx, 1500, 360, 420, 64, '#9fb6ca', 0.14, 14);

  // distant ink mountains
  inkMountains(ctx, {
    baseY: 792,
    x0: -60,
    x1: 1980,
    layers: [
      { height: 160, color: '#0e2236', alpha: 0.9, peaks: 6, roughness: 0.5, seed: 21, snowCap: '#c9d9e6', snowAlpha: 0.22 },
      { height: 105, color: '#0a1929', alpha: 0.95, peaks: 5, roughness: 0.42, seed: 27, snowCap: '#d5e2ec', snowAlpha: 0.3 },
    ],
  });
  mistBand(ctx, 792, 130, '#9ab7cf', 0.18, 5);

  // pine grove along the ridge
  for (let i = 0; i < 14; i++) {
    const px = 40 + i * 138 + (rand(61, i) - 0.5) * 80;
    const ps = 0.15 + rand(63, i) * 0.11;
    if (px > 420 && px < 1520) continue; // keep the centre clear for names
    pine(ctx, px, 812 + rand(65, i) * 14, ps, '#07131d', {
      alpha: 0.88,
      seed: 67 + i,
      highlight: 'rgba(186,214,236,0.34)',
      lean: (rand(69, i) - 0.5) * 0.5,
    });
  }

  // snow field
  ctx.fillStyle = linear(ctx, 0, 780, 0, 1080, [
    [0, '#dbe6ee'],
    [0.26, '#c2d2df'],
    [0.62, '#93a9bd'],
    [1, '#5f7489'],
  ]);
  ctx.beginPath();
  ctx.moveTo(0, 804);
  for (let x = 0; x <= 1920; x += 30) {
    ctx.lineTo(x, 804 + 34 * Math.sin(x * 0.0026 + 1.4) + 14 * Math.sin(x * 0.007));
  }
  ctx.lineTo(1920, 1080);
  ctx.lineTo(0, 1080);
  ctx.closePath();
  ctx.fill();
  // moonlit snow crests
  ctx.strokeStyle = 'rgba(246,252,255,0.55)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  for (let x = 0; x <= 1920; x += 30) {
    const y = 804 + 34 * Math.sin(x * 0.0026 + 1.4) + 14 * Math.sin(x * 0.007);
    if (x === 0) ctx.moveTo(x, y + 3);
    else ctx.lineTo(x, y + 3);
  }
  ctx.stroke();
  // blue shadows over snow
  const snowShadows: Array<[number, number, number, number, number]> = [
    [230, 900, 260, 36, -0.08],
    [640, 972, 300, 38, 0.05],
    [980, 916, 250, 30, -0.04],
    [1420, 962, 320, 40, 0.06],
    [1720, 900, 240, 34, -0.1],
    [780, 1052, 360, 40, 0.02],
  ];
  for (const [sx, sy, rx, ry, rot] of snowShadows) {
    ctx.save();
    ctx.fillStyle = radial(ctx, sx, sy, rx * 0.2, sx, sy, rx, [
      [0, 'rgba(34,66,98,0.34)'],
      [0.65, 'rgba(34,66,98,0.2)'],
      [1, 'rgba(34,66,98,0)'],
    ]);
    ctx.translate(sx, sy);
    ctx.rotate(rot);
    ctx.scale(1, ry / rx);
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  // sparkles on the snow
  for (let i = 0; i < 34; i++) {
    const sx = rand(81, i) * 1920;
    const sy = 840 + rand(83, i) * 220;
    const tw = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * (1.5 + rand(85, i) * 2) + i));
    glow(ctx, sx, sy, 7, '#e8f4ff', 0.5 * tw);
  }
  // footprints leading from the right foreground toward the village
  ctx.fillStyle = 'rgba(58,88,116,0.34)';
  for (let i = 0; i < 16; i++) {
    const p = i / 15;
    const fx = 1010 - p * 420 + Math.sin(p * 9) * 26 + (i % 2 ? 12 : -12);
    const fy = 1046 - p * 172;
    const fs = 0.55 + (1 - p) * 0.5;
    ctx.beginPath();
    ctx.ellipse(fx, fy, 13 * fs, 5 * fs, -0.3, 0, TAU);
    ctx.fill();
  }

  // ---- warm snow-covered house ----
  const house = (hx: number, hy: number, hs: number) => {
    ctx.save();
    ctx.translate(hx, hy);
    ctx.scale(hs, hs);
    // ground light pool
    glow(ctx, 0, 16, 240, '#f0b25c', 0.2);
    // wall: dark timber + plaster
    ctx.fillStyle = '#0b131c';
    ctx.fillRect(-96, -116, 192, 156);
    ctx.fillStyle = 'rgba(120,150,176,0.1)';
    ctx.fillRect(-96, -116, 192, 26);
    // timber posts
    ctx.fillStyle = '#060c13';
    ctx.fillRect(-96, -116, 12, 156);
    ctx.fillRect(84, -116, 12, 156);
    ctx.fillRect(-96, -76, 192, 8);
    // door
    ctx.fillStyle = '#0a0f15';
    ctx.beginPath();
    ctx.roundRect(-18, -66, 38, 106, 4);
    ctx.fill();
    ctx.strokeStyle = 'rgba(214,170,100,0.3)';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(-15, -62, 32, 98);
    ctx.fillStyle = rgba(C.goldBright, 0.6);
    ctx.beginPath();
    ctx.arc(10, -12, 3, 0, TAU);
    ctx.fill();
    // windows with warm light + lattice
    for (const wx of [-58, 58]) {
      glow(ctx, wx, -44, 104, '#f3b45e', 0.3);
      ctx.fillStyle = linear(ctx, wx - 24, -66, wx + 24, -10, [
        [0, '#f6c777'],
        [0.6, '#e9ad58'],
        [1, '#c9873d'],
      ]);
      ctx.fillRect(wx - 24, -66, 48, 56);
      // curtain glow gradient
      ctx.fillStyle = 'rgba(255,238,196,0.35)';
      ctx.fillRect(wx - 20, -62, 18, 48);
      // lattice
      ctx.strokeStyle = '#1a130c';
      ctx.lineWidth = 4;
      ctx.strokeRect(wx - 24, -66, 48, 56);
      ctx.beginPath();
      ctx.moveTo(wx, -66);
      ctx.lineTo(wx, -10);
      ctx.moveTo(wx - 24, -38);
      ctx.lineTo(wx + 24, -38);
      ctx.moveTo(wx - 12, -66);
      ctx.lineTo(wx - 12, -10);
      ctx.moveTo(wx + 12, -66);
      ctx.lineTo(wx + 12, -10);
      ctx.stroke();
      // window sill snow
      ctx.fillStyle = 'rgba(232,241,248,0.92)';
      ctx.beginPath();
      ctx.roundRect(wx - 28, -10, 56, 8, 4);
      ctx.fill();
    }
    // roof (tiles + gold ridge)
    roof(ctx, 0, -108, 272, 82, '#0a131c', { ridge: '#1f3141', tiles: true });
    // thick snow on the roof
    ctx.strokeStyle = 'rgba(236,244,250,0.9)';
    ctx.lineWidth = 15;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-128, -114);
    ctx.quadraticCurveTo(-70, -158, 0, -172);
    ctx.quadraticCurveTo(74, -158, 130, -114);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(182,206,226,0.5)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-124, -108);
    ctx.quadraticCurveTo(-68, -148, 0, -162);
    ctx.quadraticCurveTo(72, -148, 126, -108);
    ctx.stroke();
    // icicles under the eaves
    ctx.fillStyle = 'rgba(222,238,250,0.8)';
    for (let i = 0; i < 7; i++) {
      const ix = -108 + i * 36 + (i % 2) * 6;
      const il = 12 + (i * 37) % 16;
      ctx.beginPath();
      ctx.moveTo(ix - 3.5, -108 + Math.abs(i - 3) * -2);
      ctx.lineTo(ix + 3.5, -108 + Math.abs(i - 3) * -2);
      ctx.lineTo(ix + 1, -108 + il);
      ctx.closePath();
      ctx.fill();
    }
    // chimney + smoke
    ctx.fillStyle = '#0c151f';
    ctx.fillRect(48, -186, 26, 56);
    ctx.fillStyle = 'rgba(232,241,248,0.92)';
    ctx.beginPath();
    ctx.roundRect(43, -192, 36, 11, 5);
    ctx.fill();
    ctx.fillStyle = 'rgba(214,226,238,0.2)';
    for (let k = 0; k < 4; k++) {
      const ph = k / 4;
      const sy = -206 - ph * 130 - ((t * 12) % 24);
      const sx = 60 + Math.sin(t * 0.8 + k * 1.6) * 14 + ph * 26;
      ctx.beginPath();
      ctx.ellipse(sx, sy, 10 + ph * 26, 7 + ph * 16, 0, 0, TAU);
      ctx.fill();
    }
    // firewood stack by the door
    ctx.fillStyle = '#1e150e';
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3 - r; c++) {
        const lx = 34 + c * 15 + r * 7;
        const ly = -8 - r * 12;
        ctx.beginPath();
        ctx.arc(lx, ly, 7, 0, TAU);
        ctx.fill();
      }
    }
    ctx.fillStyle = 'rgba(206,170,112,0.5)';
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3 - r; c++) {
        ctx.beginPath();
        ctx.arc(34 + c * 15 + r * 7, -8 - r * 12, 3.4, 0, TAU);
        ctx.fill();
      }
    }
    ctx.restore();
  };
  house(262, 902, 1.16);
  house(1640, 892, 1.3);
  // snow drifts piled against the houses
  ctx.fillStyle = 'rgba(210,224,236,0.85)';
  for (const [dx, dy, rx, ry] of [
    [150, 908, 130, 26],
    [1530, 898, 140, 26],
    [1780, 900, 120, 28],
  ] as Array<[number, number, number, number]>) {
    ctx.beginPath();
    ctx.ellipse(dx, dy, rx, ry, 0, Math.PI, TAU);
    ctx.fill();
  }

  // ---- snow-laden tree ----
  const treeDx = 0;
  ctx.save();
  ctx.translate(treeDx, 0);
  ctx.strokeStyle = '#08121a';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 15;
  ctx.beginPath();
  ctx.moveTo(590, 968);
  ctx.bezierCurveTo(576, 860, 588, 760, 614, 664);
  ctx.stroke();
  ctx.lineWidth = 8;
  const branches: Array<[number, number, number, number, number, number]> = [
    [584, 806, 510, 742, 452, 738],
    [594, 754, 656, 692, 722, 676],
    [606, 692, 560, 628, 552, 572],
    [612, 672, 646, 612, 704, 590],
    [590, 856, 528, 826, 500, 828],
  ];
  branches.forEach(([ax, ay, bx, by, cx, cy]) => {
    ctx.strokeStyle = '#08121a';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.quadraticCurveTo(bx, by, cx, cy);
    ctx.stroke();
    // twigs
    ctx.lineWidth = 3.4;
    const mx = (ax + 2 * bx + cx) / 4;
    const my = (ay + 2 * by + cy) / 4;
    ctx.beginPath();
    ctx.moveTo(mx, my);
    ctx.lineTo(mx - 26, my - 30);
    ctx.moveTo(mx + 8, my + 2);
    ctx.lineTo(mx + 30, my - 22);
    ctx.stroke();
    // snow resting on the upper side of the branch
    ctx.strokeStyle = 'rgba(238,246,252,0.86)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(ax - 2, ay - 6);
    ctx.quadraticCurveTo(bx, by - 6, cx, cy - 5);
    ctx.stroke();
  });
  // snow clumps on the twigs
  ctx.fillStyle = 'rgba(240,247,252,0.9)';
  for (const [sx, sy, r] of [
    [446, 734, 15],
    [724, 672, 17],
    [548, 568, 14],
    [706, 586, 15],
    [604, 650, 12],
    [520, 706, 10],
  ] as Array<[number, number, number]>) {
    ctx.beginPath();
    ctx.ellipse(sx, sy, r, r * 0.52, -0.1, 0, TAU);
    ctx.fill();
  }
  ctx.restore();

  // ---- lantern posts near the names ----
  for (const [lx, ly, seed] of [
    [410, 872, 2],
    [1512, 868, 5],
  ] as Array<[number, number, number]>) {
    // post
    ctx.strokeStyle = '#0a1118';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(lx, ly + 74);
    ctx.lineTo(lx, ly - 150);
    ctx.quadraticCurveTo(lx + 4, ly - 186, lx + 42, ly - 178);
    ctx.stroke();
    // post base snow
    ctx.fillStyle = 'rgba(232,241,248,0.85)';
    ctx.beginPath();
    ctx.ellipse(lx, ly + 76, 22, 8, 0, 0, TAU);
    ctx.fill();
    const sway = Math.sin(t * 1.4 + seed) * 0.07;
    ctx.save();
    ctx.translate(lx + 42, ly - 174);
    ctx.rotate(sway);
    glow(ctx, 0, 48, 170, '#f6b45c', 0.48);
    ctx.strokeStyle = '#1a120c';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 18);
    ctx.stroke();
    // lantern body
    const lg = ctx.createLinearGradient(-22, 0, 22, 0);
    lg.addColorStop(0, '#f7c06a');
    lg.addColorStop(0.5, '#ea9f48');
    lg.addColorStop(1, '#b9652c');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.ellipse(0, 48, 21, 30, 0, 0, TAU);
    ctx.fill();
    // ribs
    ctx.strokeStyle = 'rgba(120,58,24,0.45)';
    ctx.lineWidth = 1.8;
    for (const k of [-0.6, 0, 0.6]) {
      ctx.beginPath();
      ctx.ellipse(0, 48, 21 * Math.abs(k) + 2, 30, 0, 0, TAU);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,232,180,0.82)';
    ctx.beginPath();
    ctx.ellipse(-5, 43, 7.5, 15, 0.1, 0, TAU);
    ctx.fill();
    // caps
    ctx.fillStyle = '#6f2a1b';
    ctx.beginPath();
    ctx.roundRect(-13, 16, 26, 7, 3);
    ctx.roundRect(-12, 72, 24, 7, 3);
    ctx.fill();
    ctx.fillStyle = C.goldBright;
    ctx.fillRect(-13, 17, 26, 2);
    // tassel
    const sw = sway * 40;
    ctx.strokeStyle = '#b43d2d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 80);
    ctx.quadraticCurveTo(sw * 0.4, 94, sw, 112);
    ctx.moveTo(3, 80);
    ctx.quadraticCurveTo(4 + sw * 0.4, 94, 5 + sw, 108);
    ctx.stroke();
    ctx.restore();
  }

  // ---- names written on snow ----
  const nameData: Array<[string, number, number, number]> = [
    ['靖', 720, 592, 2.0],
    ['康', 1200, 592, 4.65],
  ];
  for (const [ch, nx, ny, st] of nameData) {
    const p = ease.outCubic(clamp((t - st) / 1.5));
    const a = smoothstep(st, st + 0.5, t) * (1 - smoothstep(8.85, 9.5, t));
    if (a <= 0.001) continue;
    // soft cold glow behind the name
    glow(ctx, nx, ny, 260, '#cfe2f4', 0.16 * a * p);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(nx, ny);
    inkSplatter(ctx, 0, 0, 218, '#eef4f8', 0.26 * p, Math.round(nx), 16);
    ctx.font = font(280, 400, FONT.brush);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    // pressed shadow in the snow
    ctx.fillStyle = 'rgba(8,22,38,0.42)';
    ctx.fillText(ch, 9, 16);
    ctx.fillStyle = 'rgba(80,112,142,0.5)';
    ctx.fillText(ch, 5, 9);
    // reveal left to right
    ctx.beginPath();
    ctx.rect(-175, -195, 350 * p, 390);
    ctx.clip();
    ctx.fillStyle = linear(ctx, -120, -130, 120, 150, [
      [0, '#ffffff'],
      [0.45, '#eef4f9'],
      [1, '#b9cfdf'],
    ]);
    ctx.fillText(ch, 0, 0);
    // inner snow highlight edge
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 2;
    ctx.strokeText(ch, 0, 0);
    ctx.restore();
    // caption
    const ca = smoothstep(st + 0.8, st + 1.4, t) * (1 - smoothstep(8.85, 9.5, t));
    ctx.save();
    ctx.globalAlpha = ca * 0.86;
    ctx.fillStyle = '#e3edf5';
    ctx.font = font(23, 600, FONT.serif);
    ctx.textAlign = 'center';
    tracked(ctx, ch === '靖' ? '大漠' : '金殿', nx, ny + 194, 16, { align: 'center' });
    // small dash ornament
    ctx.fillStyle = rgba(C.goldBright, 0.6);
    ctx.fillRect(nx - 22, ny + 212, 44, 2);
    ctx.restore();
  }

  // falling snow: fine flakes + a few large soft ones
  snow(ctx, t, 12, 170, { alpha: 0.88, speed: 58, wind: 22, size: 2.2 });
  snow(ctx, t, 53, 36, { alpha: 0.42, speed: 96, wind: 36, size: 4.4 });

  // warm firelight-tinted mist near the ground + cool vignette
  ctx.fillStyle = linear(ctx, 0, 860, 0, 1080, [
    [0, 'rgba(8,16,26,0)'],
    [1, 'rgba(4,9,16,0.55)'],
  ]);
  ctx.fillRect(0, 860, 1920, 220);
  ctx.fillStyle = radial(ctx, 960, 560, 260, 960, 560, 1180, [
    [0, 'rgba(0,0,0,0)'],
    [0.72, 'rgba(2,5,9,0.18)'],
    [1, 'rgba(2,4,8,0.72)'],
  ]);
  ctx.fillRect(0, 0, 1920, 1080);
  ctx.restore();
}

function walkingMother(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, t: number, alpha: number, stepPhase = 0): void {
  if (alpha <= 0.001) return;
  const step = Math.sin(stepPhase) * 6;
  const bobY = -Math.abs(Math.sin(stepPhase)) * 3;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.globalAlpha = alpha;
  // long moonlit shadow on sand
  ctx.fillStyle = 'rgba(0,0,0,0.26)';
  ctx.beginPath();
  ctx.ellipse(26, 5, 118, 15, 0.05, 0, TAU);
  ctx.fill();

  ctx.translate(0, bobY);
  // boots peeking under hem (walking)
  ctx.fillStyle = '#17110d';
  ctx.beginPath();
  ctx.ellipse(-26 - step * 0.6, -3, 15, 6, 0, 0, TAU);
  ctx.ellipse(22 + step * 0.6, -2, 15, 6, 0, 0, TAU);
  ctx.fill();

  // robe body
  const g = ctx.createLinearGradient(-54, -212, 62, 0);
  g.addColorStop(0, '#40546a');
  g.addColorStop(0.4, '#26384a');
  g.addColorStop(1, '#0c131c');
  const robe = () => {
    ctx.beginPath();
    ctx.moveTo(-38, -194);
    ctx.quadraticCurveTo(-48, -120, -68 - step * 0.5, -8);
    ctx.quadraticCurveTo(-44, 2, -24, -8);
    ctx.quadraticCurveTo(-4, 0, 14, -9);
    ctx.quadraticCurveTo(34, 0, 48 + step * 0.6, -8);
    ctx.quadraticCurveTo(44, -104, 28, -192);
    ctx.closePath();
  };
  ctx.fillStyle = g;
  robe();
  ctx.fill();
  ctx.save();
  robe();
  ctx.clip();
  // folds & lit left side
  ctx.fillStyle = linear(ctx, -60, 0, -14, 0, [
    [0, 'rgba(226,188,124,0.3)'],
    [1, 'rgba(226,188,124,0)'],
  ]);
  ctx.fillRect(-80, -200, 70, 210);
  ctx.strokeStyle = 'rgba(3,6,10,0.42)';
  ctx.lineWidth = 2.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -170);
  ctx.quadraticCurveTo(-14, -90, -22 - step * 0.3, -14);
  ctx.moveTo(14, -168);
  ctx.quadraticCurveTo(20, -90, 32 + step * 0.3, -16);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(200,216,232,0.16)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-16, -172);
  ctx.quadraticCurveTo(-24, -90, -34 - step * 0.3, -18);
  ctx.stroke();
  // hem trim
  ctx.strokeStyle = rgba(C.goldPale, 0.3);
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-64 - step * 0.5, -16);
  ctx.quadraticCurveTo(-44, -6, -24, -16);
  ctx.quadraticCurveTo(-4, -8, 14, -17);
  ctx.quadraticCurveTo(34, -8, 46 + step * 0.6, -16);
  ctx.stroke();
  ctx.restore();

  // near arm holding the strap of the bundle
  ctx.strokeStyle = '#2b3d50';
  ctx.lineWidth = 20;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-22, -178);
  ctx.quadraticCurveTo(-40, -160, -30, -134);
  ctx.stroke();
  ctx.fillStyle = '#bd8f6a';
  ctx.beginPath();
  ctx.ellipse(-28, -128, 9, 10, 0.3, 0, TAU);
  ctx.fill();

  // head
  ctx.save();
  ctx.translate(4, -210);
  // hair bun
  ctx.fillStyle = '#0c0c0f';
  ctx.beginPath();
  ctx.ellipse(18, -25, 13, 11, 0.2, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#6f5334';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(4, -32);
  ctx.lineTo(32, -22);
  ctx.stroke();
  // back hair
  ctx.beginPath();
  ctx.ellipse(2, -2, 23, 25, -0.05, 0, TAU);
  ctx.fill();
  // face (profile, looking down-left)
  const faceG = ctx.createLinearGradient(-26, -14, 16, 18);
  faceG.addColorStop(0, '#d8aa7e');
  faceG.addColorStop(1, '#a27451');
  ctx.fillStyle = faceG;
  ctx.beginPath();
  ctx.moveTo(-22, -8);
  ctx.bezierCurveTo(-17, -22, 7, -24, 16, -11);
  ctx.bezierCurveTo(22, 0, 20, 14, 10, 20);
  ctx.bezierCurveTo(2, 25, -12, 22, -19, 13);
  ctx.lineTo(-25, 6);
  ctx.quadraticCurveTo(-28, 3, -22, 1);
  ctx.closePath();
  ctx.fill();
  // hairline
  ctx.fillStyle = '#0c0c0f';
  ctx.beginPath();
  ctx.moveTo(-20, -8);
  ctx.bezierCurveTo(-16, -25, 8, -28, 20, -12);
  ctx.quadraticCurveTo(6, -18, -4, -15);
  ctx.quadraticCurveTo(-12, -13, -20, -8);
  ctx.fill();
  // brow, eye, lips
  ctx.strokeStyle = '#241712';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-18, -2);
  ctx.lineTo(-7, -3.5);
  ctx.stroke();
  ctx.fillStyle = '#1a120f';
  ctx.beginPath();
  ctx.arc(-11, 2.6, 2.1, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(110,54,44,0.7)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-18, 12);
  ctx.quadraticCurveTo(-12, 13.6, -7, 11.6);
  ctx.stroke();
  ctx.restore();

  // bundle with baby on her back
  ctx.save();
  ctx.translate(42, -180 + Math.sin(stepPhase * 2) * 1.5);
  ctx.rotate(0.1);
  ctx.fillStyle = '#6e4c39';
  ctx.beginPath();
  ctx.ellipse(0, 0, 34, 46, 0.18, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(240,200,140,0.2)';
  ctx.beginPath();
  ctx.ellipse(-8, -8, 18, 28, 0.18, 0, TAU);
  ctx.fill();
  // swaddle bands
  ctx.strokeStyle = 'rgba(40,24,16,0.5)';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(-26, -14);
  ctx.quadraticCurveTo(0, -2, 30, -6);
  ctx.moveTo(-28, 12);
  ctx.quadraticCurveTo(0, 22, 30, 14);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(236,206,156,0.5)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-24, -18);
  ctx.quadraticCurveTo(0, -6, 28, -10);
  ctx.stroke();
  // hanging knot
  ctx.fillStyle = '#7f5a40';
  ctx.beginPath();
  ctx.ellipse(-30, 34, 10, 7, 0.5, 0, TAU);
  ctx.fill();
  ctx.restore();

  // rim light from the moon / horizon
  ctx.strokeStyle = rgba(C.goldBright, 0.36);
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-38, -192);
  ctx.quadraticCurveTo(-48, -120, -67 - step * 0.5, -12);
  ctx.stroke();
  ctx.strokeStyle = rgba('#d9e8f6', 0.34);
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(58, -212);
  ctx.quadraticCurveTo(82, -200, 92, -152);
  ctx.stroke();
  ctx.restore();
}

function desertNight(ctx: CanvasRenderingContext2D, t: number, alpha: number, withTitle: boolean): void {
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  fullGradient(ctx, [
    [0, '#02050e'],
    [0.28, '#05132a'],
    [0.52, '#0a274e'],
    [0.7, '#16406b'],
    [0.8, '#31546d'],
    [0.86, '#3c4a52'],
    [1, '#11151b'],
  ]);
  // milky way & stars
  milkyWay(ctx, 760, 230, 1700, 420, -0.5, 0.9, 21);
  stars(ctx, t, 21, 220, 600, 0.9);

  // crescent moon with soft glow and earthshine
  glow(ctx, 1620, 196, 300, '#a9cdf0', 0.3);
  glow(ctx, 1620, 196, 130, '#d2e6fa', 0.36);
  const mG = ctx.createRadialGradient(1608, 184, 4, 1620, 196, 48);
  mG.addColorStop(0, '#ffffff');
  mG.addColorStop(0.6, '#ecf3f8');
  mG.addColorStop(1, '#bcd2e4');
  ctx.fillStyle = mG;
  ctx.beginPath();
  ctx.arc(1620, 196, 46, 0, TAU);
  ctx.fill();
  // dark disc carving the crescent (shifted up-right)
  ctx.fillStyle = '#081a34';
  ctx.beginPath();
  ctx.arc(1640, 182, 43, 0, TAU);
  ctx.fill();
  // earthshine: faint outline of the dark side
  ctx.strokeStyle = 'rgba(150,186,222,0.16)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(1620, 196, 47, 0, TAU);
  ctx.stroke();

  cloudBand(ctx, 200, 236, 560, 82, '#a9c1d6', 0.13, 4);
  cloudBand(ctx, 1020, 350, 660, 96, '#a9c1d6', 0.09, 8);
  cloudBand(ctx, 1360, 122, 420, 62, '#a9c1d6', 0.12, 11);

  // thin high clouds crossing the star field (soft, tapered)
  for (const [cx0, cy0, cw, ch, cs] of [
    [110, 404, 760, 74, 23],
    [1080, 452, 720, 68, 29],
  ] as Array<[number, number, number, number, number]>) {
    cloudBand(ctx, cx0, cy0, cw, ch, '#9db9d4', 0.1, cs);
  }

  // desert horizon glow (last light of dusk)
  const hg = ctx.createLinearGradient(0, 560, 0, 840);
  hg.addColorStop(0, 'rgba(230,168,92,0)');
  hg.addColorStop(0.55, 'rgba(236,160,84,0.3)');
  hg.addColorStop(0.82, 'rgba(236,150,80,0.14)');
  hg.addColorStop(1, 'rgba(230,164,86,0)');
  ctx.fillStyle = hg;
  ctx.fillRect(0, 560, 1920, 290);
  // narrow warm ribbon right at the horizon
  ctx.fillStyle = linear(ctx, 0, 742, 0, 792, [
    [0, 'rgba(255,190,110,0)'],
    [0.5, 'rgba(255,196,120,0.34)'],
    [1, 'rgba(255,190,110,0)'],
  ]);
  ctx.fillRect(0, 742, 1920, 52);

  // far dune ridges
  dunes(ctx, [
    { y: 760, amp: 34, freq: 0.0022, phase: 1.2, color: '#233a52', alpha: 0.75 },
    { y: 810, amp: 46, freq: 0.0027, phase: 2.6, color: '#35495a', alpha: 0.9 },
    { y: 872, amp: 54, freq: 0.0021, phase: 0.6, color: '#625b52' },
    { y: 964, amp: 58, freq: 0.0025, phase: 2.2, color: linear(ctx, 0, 900, 0, 1080, [[0, '#3f352b'], [1, '#14110e']]) },
  ]);
  // moonlit dune crest highlights (three parallax ridges)
  ctx.lineCap = 'round';
  for (let k = 0; k < 4; k++) {
    const baseY = [764, 814, 874, 918][k];
    const amp = [34, 46, 54, 30][k];
    const freq = [0.0022, 0.0027, 0.0021, 0.0034][k];
    const phase = [1.2, 2.6, 0.6, 1.7][k];
    ctx.strokeStyle = `rgba(255,214,156,${0.24 - k * 0.04})`;
    ctx.lineWidth = 2.6 - k * 0.3;
    ctx.beginPath();
    for (let x = 0; x <= 1920; x += 24) {
      const y = baseY + Math.sin(x * freq + phase) * amp + Math.sin(x * freq * 2.7 + phase * 1.8) * amp * 0.28 + Math.sin(x * freq * 0.45 + phase * 0.6) * amp * 0.5;
      if (x === 0) ctx.moveTo(x, y + 2);
      else ctx.lineTo(x, y + 2);
    }
    ctx.stroke();
  }
  // fine wind ripples on the foreground sand (very soft)
  ctx.strokeStyle = 'rgba(232,196,140,0.06)';
  ctx.lineWidth = 2;
  for (let k = 0; k < 3; k++) {
    const yy = 1002 + k * 26;
    ctx.beginPath();
    ctx.moveTo(0, yy);
    for (let x = 0; x <= 1920; x += 60) {
      ctx.lineTo(x, yy + Math.sin(x * 0.004 + k * 1.7) * 7);
    }
    ctx.stroke();
  }
  mistBand(ctx, 872, 110, '#cfd8dc', 0.12, 7);

  // walking mother, far — she heads toward the left hand of the sky, clear of the title
  const walkP = clamp((t - 9.4) / 12.0);
  const mx = lerp(1560, 520, ease.inOutSine(walkP));
  const my = 884 - Math.sin(walkP * 6) * 6;
  const mStep = walkP * 30;
  // footprints in the sand behind her
  for (let i = 1; i < 13; i++) {
    const pp = clamp(walkP - i * 0.016);
    if (pp <= 0) break;
    const fx = lerp(1560, 520, ease.inOutSine(pp)) + 16 + (i % 2 ? 9 : -9);
    const fy = 884 + 4 - Math.sin(pp * 6) * 6 + (i % 2 ? 6 : 12);
    ctx.fillStyle = `rgba(16,12,10,${0.26 * (1 - i / 15) * smoothstep(0, 0.08, walkP)})`;
    ctx.beginPath();
    ctx.ellipse(fx, fy, 15 - i * 0.5, 5, 0.02, 0, TAU);
    ctx.fill();
  }
  walkingMother(ctx, mx, my, 0.92, t, 1, mStep);

  // eagle soaring — crosses the sky and drifts toward the moonlit side
  const ep = clamp((t - 11.2) / 13.5);
  const ex = lerp(1830, 700, ep) + Math.sin(t * 0.4) * 44;
  const ey = 372 - ep * 96 + Math.sin(t * 0.9) * 18;
  const ea = smoothstep(11.2, 12.6, t);
  eagle(ctx, ex, ey, 150, { flap: t * 2.3, alpha: 0.95 * ea, glowAlpha: 0.42, rot: -0.1 + Math.sin(t * 0.7) * 0.05 });
  // a couple of loose feathers drifting down behind the eagle
  for (let i = 0; i < 3; i++) {
    const fp = clamp((t - (17.4 + i * 0.9)) / 5.5);
    if (fp <= 0 || fp >= 1) continue;
    const fx = ex + 70 + fp * 150 + Math.sin(fp * 9 + i * 2) * 34;
    const fy = ey + 40 + fp * 250 + Math.sin(fp * 6 + i) * 22;
    feather(ctx, fx, fy, 26, Math.sin(fp * 8 + i) * 0.8 + fp * 2, '#f3eee2', (1 - fp) * 0.7 * ea);
  }

  if (withTitle) {
    const ta = smoothstep(17.05, 17.8, t);
    const rv = ease.outCubic(clamp((t - 17.15) / 0.95));
    titleBackdrop(ctx, 960, 470, t, rv, ta, 500);
    drawTitleGlyph(ctx, 960, 470, t, rv, ta, 500);

    // subtitle & fine rules
    const sa = smoothstep(18.1, 18.9, t) * ta;
    ctx.save();
    ctx.globalAlpha = sa;
    // rules with small center diamond
    ctx.fillStyle = 'rgba(233,206,156,0.75)';
    ctx.fillRect(960 - 168, 796, 150, 1.6);
    ctx.fillRect(960 + 18, 796, 150, 1.6);
    ctx.save();
    ctx.translate(960, 797);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = rgba(C.goldBright, 0.85);
    ctx.fillRect(-5, -5, 10, 10);
    ctx.restore();
    ctx.font = font(22, 600, FONT.serif);
    ctx.fillStyle = '#efdfc0';
    ctx.textAlign = 'center';
    tracked(ctx, '卦者灵风 · 2021 初版', 960, 840, 10, { align: 'center' });
    ctx.font = font(12.5, 500, FONT.sans);
    ctx.fillStyle = 'rgba(228,214,189,0.6)';
    tracked(ctx, '动 画 音 乐 录 像', 960, 876, 8, { align: 'center' });
    ctx.restore();

    // small seal near title
    const sealA = smoothstep(18.5, 19.1, t) * ta;
    if (sealA > 0.01) {
      sealStamp(ctx, 1420, 690, 58, '初版', { rot: 0.04, alpha: sealA, color: '#af362a', seed: 8, fontScale: 0.55 });
    }
    // gentle rising embers from the foreground dunes
    embers(ctx, t, 0, 960, 1920, 340, 16, '#ffcf8a', 17, 0.55 * ta);
  }
  ctx.restore();
}

export function drawPrologue(f: Frame, t: number): void {
  const ctx = f.ctx;
  // base black
  fillAll(ctx, '#03060b');

  const snowA = 1 - smoothstep(9.15, 10.05, t);
  const desertA = smoothstep(9.1, 10.0, t);
  snowVillage(ctx, t, snowA);
  desertNight(ctx, t, desertA, t >= 17.05);

  // fade from black at the very beginning
  const introFade = 1 - smoothstep(0.0, 1.35, t);
  if (introFade > 0.001) {
    ctx.fillStyle = `rgba(2,4,8,${introFade})`;
    ctx.fillRect(0, 0, 1920, 1080);
  }

  // credit 1: 1.90–9.51
  const c1 = envelope(t, 1.9, 9.48, 0.45, 0.4);
  creditBlock(ctx, 126, 176, '词曲唱视', '卦者灵风', c1, t, 1.9, 'left');

  // credit 2: 9.51–17.25
  const c2 = envelope(t, 9.55, 17.25, 0.5, 0.38);
  if (c2 > 0.001) {
    creditBlock(ctx, 126, 176, '编曲', 'Mr Nine', c2, t, 9.55, 'left');
    creditBlock(ctx, 126, 286, '混', '神兔小P', c2, t, 9.85, 'left');
  }

  // falling snow overlay across transition
  if (t < 10.5) {
    snow(ctx, t, 29, 70, { alpha: 0.5 * (1 - smoothstep(9.2, 10.4, t)), speed: 70, wind: 35, size: 2 });
  }

  // dawn approaching at the end of prologue
  const dawn = smoothstep(22.6, 24.69, t);
  if (dawn > 0.001) {
    const g = ctx.createLinearGradient(0, 720, 0, 1080);
    g.addColorStop(0, 'rgba(235,168,90,0)');
    g.addColorStop(1, `rgba(238,166,88,${0.34 * dawn})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 680, 1920, 400);
    // warm light creeping over the horizon
    glow(ctx, 1300, 900, 700, '#f0a45c', 0.22 * dawn);
  }
}

/** Looping poster behind the intro overlay. */
export function drawPoster(f: Frame, t: number): void {
  const ctx = f.ctx;
  fullGradient(ctx, [
    [0, '#020510'],
    [0.3, '#04132a'],
    [0.58, '#0a264b'],
    [0.8, '#1b4268'],
    [1, '#0a1018'],
  ]);
  milkyWay(ctx, 820, 240, 1700, 420, -0.46, 0.95, 31);
  stars(ctx, t, 31, 230, 660, 0.9);

  // pale crescent moon, right side
  glow(ctx, 1430, 262, 340, '#a8c9e8', 0.28);
  glow(ctx, 1430, 262, 150, '#d3e6f8', 0.34);
  const mg = ctx.createRadialGradient(1416, 248, 5, 1430, 262, 54);
  mg.addColorStop(0, '#ffffff');
  mg.addColorStop(0.6, '#e9f1f7');
  mg.addColorStop(1, '#bdd1e2');
  ctx.fillStyle = mg;
  ctx.beginPath();
  ctx.arc(1430, 262, 52, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#06142c';
  ctx.beginPath();
  ctx.arc(1452, 247, 49, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(150,186,222,0.16)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(1430, 262, 53, 0, TAU);
  ctx.stroke();

  cloudBand(ctx, 200, 428, 640, 98, '#8eabc8', 0.12, 4);
  cloudBand(ctx, 960, 596, 800, 112, '#8eabc8', 0.09, 9);
  cloudBand(ctx, 1460, 472, 460, 80, '#8eabc8', 0.09, 12);
  cloudBand(ctx, 1000, 170, 520, 72, '#8eabc8', 0.1, 17);

  // hazy warm horizon
  ctx.fillStyle = linear(ctx, 0, 700, 0, 900, [
    [0, 'rgba(226,152,84,0)'],
    [0.6, 'rgba(226,152,84,0.16)'],
    [1, 'rgba(226,152,84,0)'],
  ]);
  ctx.fillRect(0, 700, 1920, 200);

  // distant mountains framing the desert
  inkMountains(ctx, {
    baseY: 850,
    x0: -60,
    x1: 1980,
    layers: [
      { height: 220, color: '#0d2138', alpha: 0.85, peaks: 6, roughness: 0.5, seed: 51 },
      { height: 150, color: '#081726', alpha: 0.95, peaks: 5, roughness: 0.45, seed: 57 },
    ],
  });
  mistBand(ctx, 850, 130, '#8fa9c2', 0.16, 9);

  // dunes
  dunes(ctx, [
    { y: 852, amp: 42, freq: 0.0022, phase: 0.4, color: '#182c44', alpha: 0.85 },
    { y: 916, amp: 52, freq: 0.0027, phase: 2.1, color: '#243747', alpha: 0.96 },
    { y: 990, amp: 54, freq: 0.002, phase: 1.3, color: linear(ctx, 0, 940, 0, 1080, [[0, '#1f2529'], [1, '#07090c']]) },
  ]);
  // moonlit dune crest
  ctx.strokeStyle = 'rgba(230,196,142,0.25)';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let x = 0; x <= 1920; x += 24) {
    const y = 852 + Math.sin(x * 0.0022 + 0.4) * 42 + Math.sin(x * 0.0022 * 2.7 + 0.4 * 1.8) * 42 * 0.28 + Math.sin(x * 0.0022 * 0.45 + 0.4 * 0.6) * 42 * 0.5;
    if (x === 0) ctx.moveTo(x, y + 3);
    else ctx.lineTo(x, y + 3);
  }
  ctx.stroke();

  // soaring white eagle
  const ex = 1420 + Math.sin(t * 0.35) * 60;
  const ey = 392 + Math.sin(t * 0.62) * 24;
  eagle(ctx, ex, ey, 170, { flap: t * 2.0, rot: -0.06 + Math.sin(t * 0.5) * 0.05, glowAlpha: 0.46, alpha: 0.96 });

  // lonely archer silhouette on the distant ridge (small, clear of the title)
  ctx.save();
  ctx.globalAlpha = 0.96;
  guoJing(ctx, 1612, 904, 0.64, {
    color: '#0b1622',
    color2: '#040910',
    cloak: true,
    bow: true,
    rim: '#e3b878',
    rimAlpha: 0.55,
    t,
    phase: 0.4,
  });
  ctx.restore();
  // tiny warm campfire glimmer beside him
  glow(ctx, 1548, 902, 52, '#ffb35e', 0.5 + 0.1 * Math.sin(t * 5));
  ctx.fillStyle = '#ffcf85';
  ctx.beginPath();
  ctx.ellipse(1548, 901, 4.5, 7, 0, 0, TAU);
  ctx.fill();

  // title calligraphy
  const rv = 1;
  titleBackdrop(ctx, 1090, 486, t, rv, 0.95, 500);
  drawTitleGlyph(ctx, 1090, 486, t, rv, 1, 500);
  // seal beside the title
  sealStamp(ctx, 1352, 648, 56, '初版', { rot: 0.04, alpha: 0.92, color: '#af362a', seed: 8, fontScale: 0.55 });

  // lower vignette for UI copy
  const vg = ctx.createLinearGradient(0, 600, 0, 1080);
  vg.addColorStop(0, 'rgba(2,4,8,0)');
  vg.addColorStop(0.55, 'rgba(2,4,8,0.4)');
  vg.addColorStop(1, 'rgba(2,4,8,0.88)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 560, 1920, 520);
  const lg = ctx.createLinearGradient(0, 0, 780, 0);
  lg.addColorStop(0, 'rgba(2,4,8,0.68)');
  lg.addColorStop(0.6, 'rgba(2,4,8,0.26)');
  lg.addColorStop(1, 'rgba(2,4,8,0)');
  ctx.fillStyle = lg;
  ctx.fillRect(0, 0, 900, 1080);

  // floating dust
  dots(ctx, t, 44, 50, { x0: 0, x1: 1920, y0: 100, y1: 900, color: '#f2dcae', alpha: 0.35, minR: 0.6, maxR: 2.2, driftX: 8, driftY: -5, twinkle: 0.7 });
}

