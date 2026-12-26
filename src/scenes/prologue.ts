import type { Frame } from '../engine/frame';
import { clamp, ease, lerp, rand, rgba, smoothstep, TAU, envelope, prog } from '../engine/util';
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
  inkBlob,
  inkSplatter,
  brushStroke,
  sealStamp,
  tracked,
  bottomShade,
  cloudBand,
  verticalText,
  fillAll,
  roof,
} from '../art/common';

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

function snowVillage(ctx: CanvasRenderingContext2D, t: number, alpha: number): void {
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  // winter night sky
  fullGradient(ctx, [
    [0, '#03070f'],
    [0.42, '#0b1a2c'],
    [0.76, '#173047'],
    [1, '#111c27'],
  ]);
  // faint moon glow behind cloud
  glow(ctx, 1450, 240, 360, '#bcd6ea', 0.34);
  ctx.fillStyle = 'rgba(224,236,246,0.8)';
  ctx.beginPath();
  ctx.arc(1450, 240, 54, 0, TAU);
  ctx.fill();
  cloudBand(ctx, 1220, 280, 480, 78, '#9eb5c9', 0.2, 4);
  cloudBand(ctx, 1000, 210, 360, 60, '#9eb5c9', 0.1, 9);
  stars(ctx, t, 4, 70, 360, 0.45);

  // distant hills and village silhouettes
  ctx.fillStyle = '#0a1520';
  ctx.beginPath();
  ctx.moveTo(0, 760);
  for (let x = 0; x <= 1920; x += 24) {
    ctx.lineTo(x, 760 - 44 * Math.sin(x * 0.0038 + 0.5) - 22 * Math.sin(x * 0.009 + 2));
  }
  ctx.lineTo(1920, 1080);
  ctx.lineTo(0, 1080);
  ctx.closePath();
  ctx.fill();
  // snow field
  ctx.fillStyle = linear(ctx, 0, 760, 0, 1080, [
    [0, '#d6e2eb'],
    [0.3, '#b8c9d8'],
    [1, '#657a8e'],
  ]);
  ctx.beginPath();
  ctx.moveTo(0, 800);
  for (let x = 0; x <= 1920; x += 30) {
    ctx.lineTo(x, 800 + 40 * Math.sin(x * 0.0026 + 1.4) + 16 * Math.sin(x * 0.007));
  }
  ctx.lineTo(1920, 1080);
  ctx.lineTo(0, 1080);
  ctx.closePath();
  ctx.fill();
  // blue shadows over snow
  ctx.fillStyle = 'rgba(36,66,96,0.25)';
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.ellipse(260 + i * 380, 890 + (i % 2) * 55, 240, 36, -0.1, 0, TAU);
    ctx.fill();
  }

  // village houses on sides (not blocking names)
  const house = (hx: number, hy: number, hs: number) => {
    ctx.save();
    ctx.translate(hx, hy);
    ctx.scale(hs, hs);
    // wall
    ctx.fillStyle = '#0b121a';
    ctx.fillRect(-96, -110, 192, 150);
    // roof
    roof(ctx, 0, -98, 264, 74, '#0a1119', { ridge: '#182631', tiles: false });
    // snow on roof
    ctx.strokeStyle = 'rgba(226,237,246,0.72)';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-122, -114);
    ctx.quadraticCurveTo(0, -186, 122, -114);
    ctx.stroke();
    // windows with warm light
    for (const wx of [-46, 46]) {
      glow(ctx, wx, -44, 94, '#f3b45e', 0.32);
      ctx.fillStyle = '#e9ad58';
      ctx.fillRect(wx - 22, -62, 44, 52);
      ctx.strokeStyle = '#1b140e';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(wx, -62);
      ctx.lineTo(wx, -10);
      ctx.moveTo(wx - 22, -36);
      ctx.lineTo(wx + 22, -36);
      ctx.stroke();
    }
    ctx.restore();
  };
  house(270, 900, 1.16);
  house(1630, 890, 1.28);
  // snowy tree
  ctx.strokeStyle = '#0a1117';
  ctx.lineCap = 'round';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(590, 960);
  ctx.quadraticCurveTo(570, 790, 610, 660);
  ctx.stroke();
  ctx.lineWidth = 5;
  const branches: Array<[number, number, number, number, number, number]> = [
    [582, 800, 520, 735, 470, 730],
    [594, 752, 648, 692, 708, 676],
    [606, 688, 564, 626, 560, 578],
  ];
  for (const [ax, ay, bx, by, cx, cy] of branches) {
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.quadraticCurveTo(bx, by, cx, cy);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(230,240,248,0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(ax - 2, ay - 4);
    ctx.quadraticCurveTo(bx, by - 4, cx, cy - 4);
    ctx.stroke();
    ctx.strokeStyle = '#0a1117';
    ctx.lineWidth = 5;
  }

  // two lantern posts near the names
  for (const [lx, ly, seed] of [
    [410, 870, 2],
    [1510, 866, 5],
  ] as Array<[number, number, number]>) {
    ctx.strokeStyle = '#0b1118';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(lx, ly + 70);
    ctx.lineTo(lx, ly - 140);
    ctx.quadraticCurveTo(lx + 4, ly - 174, lx + 38, ly - 166);
    ctx.stroke();
    const sway = Math.sin(t * 1.4 + seed) * 0.07;
    ctx.save();
    ctx.translate(lx + 38, ly - 162);
    ctx.rotate(sway);
    glow(ctx, 0, 46, 150, '#f6b45c', 0.46);
    ctx.strokeStyle = '#1a120c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 18);
    ctx.stroke();
    ctx.fillStyle = '#e9a24d';
    ctx.beginPath();
    ctx.ellipse(0, 46, 21, 29, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,225,164,0.8)';
    ctx.beginPath();
    ctx.ellipse(-4, 42, 9, 17, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#7c2e1e';
    ctx.fillRect(-12, 16, 24, 6);
    ctx.fillRect(-11, 69, 22, 6);
    // tassel
    ctx.strokeStyle = '#b43d2d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 76);
    ctx.lineTo(sway * 30, 108);
    ctx.stroke();
    ctx.restore();
  }

  // names written on snow
  const nameData: Array<[string, number, number, number]> = [
    ['靖', 720, 590, 2.15],
    ['康', 1200, 590, 4.65],
  ];
  for (const [ch, nx, ny, st] of nameData) {
    const p = ease.outCubic(clamp((t - st) / 1.5));
    const a = smoothstep(st, st + 0.5, t) * (1 - smoothstep(8.85, 9.5, t));
    if (a <= 0.001) continue;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(nx, ny);
    inkSplatter(ctx, 0, 0, 210, '#eef4f8', 0.25 * p, Math.round(nx), 14);
    ctx.font = font(280, 400, FONT.brush);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(10,24,38,0.34)';
    ctx.fillText(ch, 8, 14);
    // reveal left to right
    ctx.beginPath();
    ctx.rect(-170, -190, 340 * p, 380);
    ctx.clip();
    ctx.fillStyle = linear(ctx, -120, -130, 120, 150, [
      [0, '#f7fbfd'],
      [0.5, '#e4edf4'],
      [1, '#b9cedd'],
    ]);
    ctx.fillText(ch, 0, 0);
    ctx.restore();
    // caption
    const ca = smoothstep(st + 0.8, st + 1.4, t) * (1 - smoothstep(8.85, 9.5, t));
    ctx.save();
    ctx.globalAlpha = ca * 0.8;
    ctx.fillStyle = '#d9e5ee';
    ctx.font = font(23, 600, FONT.serif);
    ctx.textAlign = 'center';
    tracked(ctx, ch === '靖' ? '大漠' : '金殿', nx, ny + 192, 16, { align: 'center' });
    ctx.restore();
  }

  snow(ctx, t, 12, 150, { alpha: 0.86, speed: 56, wind: 24, size: 2.3 });

  // subtle top/bottom vignette
  ctx.fillStyle = radial(ctx, 960, 560, 260, 960, 560, 1180, [
    [0, 'rgba(0,0,0,0)'],
    [0.72, 'rgba(2,5,9,0.18)'],
    [1, 'rgba(2,4,8,0.7)'],
  ]);
  ctx.fillRect(0, 0, 1920, 1080);
  ctx.restore();
}

function walkingMother(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, t: number, alpha: number): void {
  if (alpha <= 0.001) return;
  const step = Math.sin(t * 2.6) * 5;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.globalAlpha = alpha;
  // long shadow on sand
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.beginPath();
  ctx.ellipse(18, 4, 96, 13, 0.06, 0, TAU);
  ctx.fill();
  // robe body
  const g = ctx.createLinearGradient(-50, -210, 60, 0);
  g.addColorStop(0, '#2c3d50');
  g.addColorStop(1, '#0d141d');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-38, -192);
  ctx.quadraticCurveTo(-48, -118, -66 - step * 0.4, -8);
  ctx.quadraticCurveTo(-28, 2, -10, -10);
  ctx.quadraticCurveTo(14, 0, 46 + step * 0.5, -10);
  ctx.quadraticCurveTo(42, -104, 28, -190);
  ctx.closePath();
  ctx.fill();
  // head
  ctx.fillStyle = '#b98d6b';
  ctx.beginPath();
  ctx.ellipse(-6, -222, 22, 25, -0.15, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#0c0c0f';
  ctx.beginPath();
  ctx.arc(0, -228, 24, Math.PI * 0.86, Math.PI * 2.08);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(14, -245, 13, 11, 0.2, 0, TAU);
  ctx.fill();
  // bundle with baby on back
  ctx.fillStyle = '#6e4c39';
  ctx.beginPath();
  ctx.ellipse(42, -180, 34, 46, 0.18, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(232,205,160,0.45)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(20, -194);
  ctx.quadraticCurveTo(48, -188, 66, -170);
  ctx.stroke();
  // rim light
  ctx.strokeStyle = rgba(C.goldBright, 0.2);
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-38, -190);
  ctx.quadraticCurveTo(-48, -118, -64, -14);
  ctx.stroke();
  ctx.restore();
}

function desertNight(ctx: CanvasRenderingContext2D, t: number, alpha: number, withTitle: boolean): void {
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  fullGradient(ctx, [
    [0, '#020611'],
    [0.32, '#06152d'],
    [0.58, '#0c2d55'],
    [0.76, '#1a466f'],
    [0.84, '#3f5d70'],
    [1, '#151a20'],
  ]);
  stars(ctx, t, 21, 180, 560, 0.85);
  // thin moon & clouds
  glow(ctx, 1620, 200, 240, '#c0dcf5', 0.28);
  ctx.fillStyle = 'rgba(236,242,238,0.88)';
  ctx.beginPath();
  ctx.arc(1620, 200, 44, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(8,21,41,0.86)';
  ctx.beginPath();
  ctx.arc(1640, 186, 42, 0, TAU);
  ctx.fill();
  cloudBand(ctx, 240, 250, 500, 78, '#a9c1d6', 0.1, 4);
  cloudBand(ctx, 1050, 350, 600, 92, '#a9c1d6', 0.08, 8);

  // desert horizon glow
  const hg = ctx.createLinearGradient(0, 560, 0, 820);
  hg.addColorStop(0, 'rgba(230,168,92,0)');
  hg.addColorStop(0.6, 'rgba(230,164,86,0.2)');
  hg.addColorStop(1, 'rgba(230,164,86,0)');
  ctx.fillStyle = hg;
  ctx.fillRect(0, 560, 1920, 280);

  // distant dunes
  dunes(
    ctx,
    [
      { y: 760, amp: 34, freq: 0.0022, phase: 1.2, color: '#263c52', alpha: 0.7 },
      { y: 810, amp: 46, freq: 0.0027, phase: 2.6, color: '#3c4d58', alpha: 0.88 },
      { y: 872, amp: 54, freq: 0.0021, phase: 0.6, color: '#655d52' },
      { y: 964, amp: 58, freq: 0.0025, phase: 2.2, color: linear(ctx, 0, 900, 0, 1080, [[0, '#3e352c'], [1, '#17130f']]) },
    ],
  );
  // moonlit sand highlights
  ctx.strokeStyle = 'rgba(238,206,148,0.22)';
  ctx.lineWidth = 2.2;
  for (let k = 0; k < 3; k++) {
    ctx.beginPath();
    for (let x = 0; x <= 1920; x += 24) {
      const y = 872 + Math.sin(x * 0.0021 + 0.6) * 54 + Math.sin(x * 0.0021 * 2.7 + 0.6 * 1.8) * 15 + Math.sin(x * 0.0021 * 0.45 + 0.6 * 0.6) * 27 - k * 4 - 42;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.globalAlpha *= 0.55;
  }
  // walking mother, far — she heads toward the left hand of the sky, clear of the title
  const walkP = clamp((t - 9.4) / 12.0);
  walkingMother(ctx, lerp(1560, 520, ease.inOutSine(walkP)), 880 - Math.sin(walkP * 6) * 6, 0.88, t, 1);

  // eagle soaring
  const ep = clamp((t - 11.2) / 13.5);
  const ex = lerp(1800, 720, ep) + Math.sin(t * 0.4) * 40;
  const ey = 365 - ep * 90 + Math.sin(t * 0.9) * 18;
  eagle(ctx, ex, ey, 130, { flap: t * 2.3, alpha: 0.9 * smoothstep(11.2, 12.4, t), glowAlpha: 0.35, rot: -0.08 });

  if (withTitle) {
    const ta = smoothstep(17.05, 17.8, t);
    // deeper sky wash behind title
    const wash = ctx.createRadialGradient(960, 520, 80, 960, 520, 920);
    wash.addColorStop(0, `rgba(4,12,26,${0.58 * ta})`);
    wash.addColorStop(0.6, `rgba(4,12,26,${0.36 * ta})`);
    wash.addColorStop(1, 'rgba(4,12,26,0)');
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, 1920, 1080);

    // title ink splash
    ctx.save();
    ctx.globalAlpha = ta;
    const centerX = 960;
    const centerY = 500;
    const rv = ease.outCubic(clamp((t - 17.25) / 0.8));
    inkBlob(ctx, centerX, centerY + 12, 310 * rv, 'rgba(1,5,12,0.42)', 0.7, 13, 7);
    inkSplatter(ctx, centerX, centerY, 350, 'rgba(232,206,158,0.38)', 0.65 * rv, 17, 34);

    // glowing backdrop
    glow(ctx, centerX, centerY, 540, '#d8a858', 0.22 * ta, 70);

    ctx.translate(centerX, centerY);
    const sc = lerp(1.14, 1, rv);
    ctx.scale(sc, sc);
    ctx.font = font(500, 400, FONT.brush);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    // deep shadow
    ctx.fillStyle = 'rgba(1,3,8,0.65)';
    ctx.fillText('雕', 16, 26);
    ctx.fillStyle = linear(ctx, -180, -260, 190, 270, [
      [0, '#fbf1db'],
      [0.38, '#f1dfb9'],
      [0.7, '#d6b070'],
      [1, '#b9884b'],
    ]);
    ctx.fillText('雕', 0, 0);
    // thin bright inner edge? faint stroke
    ctx.strokeStyle = 'rgba(255,244,218,0.16)';
    ctx.lineWidth = 2;
    ctx.strokeText('雕', 0, 0);
    ctx.restore();

    // title underline / subtitle
    const sa = smoothstep(18.1, 18.9, t) * ta;
    ctx.save();
    ctx.globalAlpha = sa;
    ctx.fillStyle = 'rgba(233,206,156,0.8)';
    ctx.fillRect(960 - 112, 786, 224, 1.5);
    ctx.font = font(21, 600, FONT.serif);
    ctx.fillStyle = '#ecd9b6';
    ctx.textAlign = 'center';
    tracked(ctx, '卦者灵风 · 2021 初版', 960, 828, 10, { align: 'center' });
    ctx.font = font(12, 500, FONT.sans);
    ctx.fillStyle = 'rgba(228,214,189,0.55)';
    tracked(ctx, '动 画 音 乐 录 像', 960, 864, 8, { align: 'center' });
    ctx.restore();

    // small seal near title
    const sealA = smoothstep(18.5, 19.1, t) * ta;
    if (sealA > 0.01) {
      sealStamp(ctx, 1428, 666, 58, '初版', { rot: 0.04, alpha: sealA, color: '#af362a', seed: 8, fontScale: 0.55 });
    }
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

  // tiny hint of dawn approaching at the end of prologue
  const dawn = smoothstep(22.6, 24.69, t);
  if (dawn > 0.001) {
    const g = ctx.createLinearGradient(0, 760, 0, 1080);
    g.addColorStop(0, 'rgba(235,168,90,0)');
    g.addColorStop(1, `rgba(236,166,88,${0.24 * dawn})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 680, 1920, 400);
  }
}

/** Looping poster behind the intro overlay. */
export function drawPoster(f: Frame, t: number): void {
  const ctx = f.ctx;
  fullGradient(ctx, [
    [0, '#020510'],
    [0.34, '#05142b'],
    [0.62, '#0b2a50'],
    [0.82, '#1d4368'],
    [1, '#0b1018'],
  ]);
  stars(ctx, t, 31, 190, 640, 0.86);
  // pale moon, right side
  glow(ctx, 1430, 268, 300, '#b9d5ee', 0.3);
  ctx.fillStyle = 'rgba(236,241,236,0.9)';
  ctx.beginPath();
  ctx.arc(1430, 268, 52, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(7,18,36,0.9)';
  ctx.beginPath();
  ctx.arc(1452, 252, 50, 0, TAU);
  ctx.fill();
  // clouds
  cloudBand(ctx, 200, 420, 600, 96, '#8eabc8', 0.1, 4);
  cloudBand(ctx, 980, 590, 760, 110, '#8eabc8', 0.08, 9);
  cloudBand(ctx, 1480, 470, 420, 76, '#8eabc8', 0.08, 12);

  // soaring white eagle
  const ex = 1420 + Math.sin(t * 0.35) * 60;
  const ey = 392 + Math.sin(t * 0.62) * 24;
  eagle(ctx, ex, ey, 158, { flap: t * 2.0, rot: -0.06, glowAlpha: 0.42, alpha: 0.95 });

  // dunes
  dunes(ctx, [
    { y: 852, amp: 42, freq: 0.0022, phase: 0.4, color: '#182c44', alpha: 0.8 },
    { y: 912, amp: 52, freq: 0.0027, phase: 2.1, color: '#243747', alpha: 0.95 },
    { y: 988, amp: 54, freq: 0.002, phase: 1.3, color: linear(ctx, 0, 940, 0, 1080, [[0, '#1f2529'], [1, '#07090c']]) },
  ]);
  // lonely archer silhouette on the distant ridge (small, clear of the title)
  ctx.save();
  ctx.translate(1610, 892);
  ctx.scale(0.55, 0.55);
  ctx.fillStyle = '#070c12';
  ctx.beginPath();
  ctx.ellipse(0, -74, 10, 12, 0, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-13, 0);
  ctx.quadraticCurveTo(-16, -40, -9, -64);
  ctx.lineTo(10, -64);
  ctx.quadraticCurveTo(18, -34, 17, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#070c12';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-8, 0);
  ctx.lineTo(-9, -32);
  ctx.stroke();
  ctx.restore();

  // title calligraphy
  ctx.save();
  const cx = 1090;
  const cy = 500;
  glow(ctx, cx, cy, 560, '#d9a958', 0.22, 80);
  inkSplatter(ctx, cx, cy, 360, 'rgba(236,213,170,0.36)', 0.55, 18, 30);
  inkBlob(ctx, cx, cy + 16, 280, 'rgba(1,4,10,0.36)', 0.65, 12, 7);
  ctx.translate(cx + Math.sin(t * 0.5) * 4, cy + Math.sin(t * 0.7) * 5);
  ctx.font = font(500, 400, FONT.brush);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(0,2,6,0.66)';
  ctx.fillText('雕', 16, 26);
  ctx.fillStyle = linear(ctx, -200, -260, 200, 280, [
    [0, '#fdf4e1'],
    [0.4, '#f2e1bf'],
    [0.74, '#d5ae6d'],
    [1, '#b68547'],
  ]);
  ctx.fillText('雕', 0, 0);
  ctx.restore();

  // lower vignette for UI copy
  const vg = ctx.createLinearGradient(0, 600, 0, 1080);
  vg.addColorStop(0, 'rgba(2,4,8,0)');
  vg.addColorStop(0.55, 'rgba(2,4,8,0.4)');
  vg.addColorStop(1, 'rgba(2,4,8,0.86)');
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
