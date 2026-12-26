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
  windLines,
  gust,
  inkMountains,
  petals,
} from '../art/common';
import { guoJing, yangKang } from '../art/figures';

function skyAndWall(ctx: CanvasRenderingContext2D, t: number): void {
  fullGradient(ctx, [
    [0, '#081624'],
    [0.3, '#15324c'],
    [0.56, '#3e607a'],
    [0.72, '#9aa5a2'],
    [0.82, '#d8c3a2'],
    [1, '#1a1a1e'],
  ]);
  glow(ctx, 1620, 610, 480, '#ffe1ad', 0.34);
  // racing clouds
  cloudBand(ctx, 100 + Math.sin(t * 0.3) * 40, 250, 720, 96, '#d4dfe6', 0.2, 4);
  cloudBand(ctx, 900, 200, 660, 90, '#d4dfe6', 0.16, 9);
  cloudBand(ctx, 1460, 340, 520, 80, '#d4dfe6', 0.14, 13);
  // far ridges
  inkMountains(ctx, {
    baseY: 792,
    layers: [
      { height: 440, color: 'rgba(29,52,73,0.62)', roughness: 0.85, peaks: 6, seed: 31 },
      { height: 280, color: 'rgba(22,40,56,0.78)', roughness: 0.72, peaks: 5, seed: 43 },
    ],
  });
  cloudBand(ctx, 60, 700, 800, 110, '#d9d5c8', 0.26, 4);
  cloudBand(ctx, 880, 716, 980, 120, '#d9d5c8', 0.22, 8);
  // distant city wall / horizon
  ctx.fillStyle = 'rgba(14,24,33,0.86)';
  ctx.fillRect(0, 796, 1920, 90);
  for (let i = 0; i < 26; i++) {
    ctx.fillStyle = 'rgba(14,24,33,0.86)';
    ctx.fillRect(i * 76 + 10, 778, 40, 24);
  }
  // battlement top where Guo Jing stands
  ctx.fillStyle = linear(ctx, 0, 880, 0, 1080, [
    [0, '#394651'],
    [0.24, '#26333d'],
    [1, '#0b1117'],
  ]);
  ctx.fillRect(0, 892, 1920, 200);
  // crenels
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = '#2d3b45';
    ctx.beginPath();
    ctx.roundRect(i * 128 - 10, 844, 74, 64, 4);
    ctx.fill();
    ctx.fillStyle = 'rgba(223,236,245,0.18)';
    ctx.fillRect(i * 128 - 10, 844, 74, 6);
  }
  // top light line
  ctx.fillStyle = 'rgba(238,215,176,0.28)';
  ctx.fillRect(0, 932, 1920, 4);
  // brick lines
  ctx.strokeStyle = 'rgba(8,12,16,0.34)';
  ctx.lineWidth = 3;
  for (let r = 0; r < 3; r++) {
    ctx.beginPath();
    ctx.moveTo(0, 966 + r * 40);
    ctx.lineTo(1920, 966 + r * 40);
    ctx.stroke();
  }
}

function tornBanner(ctx: CanvasRenderingContext2D, x: number, y: number, h: number, color: string, text: string, blow: number, t: number, idx: number): void {
  ctx.save();
  ctx.translate(x + blow * 180, y - blow * 40);
  ctx.rotate(Math.sin(t * 6 + idx) * 0.04 + blow * 0.9);
  ctx.globalAlpha *= 1 - smoothstep(0.45, 0.92, blow);
  // pole
  ctx.strokeStyle = '#1c1410';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -h);
  ctx.stroke();
  ctx.fillStyle = 'rgba(226,186,112,0.7)';
  ctx.beginPath();
  ctx.moveTo(0, -h - 16);
  ctx.lineTo(-9, -h + 4);
  ctx.lineTo(9, -h + 4);
  ctx.closePath();
  ctx.fill();
  // flag
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(4, -h + 18);
  ctx.quadraticCurveTo(66, -h + 8 + Math.sin(t * 5 + idx) * 10, 122, -h + 26);
  ctx.lineTo(116, -h + 160);
  ctx.quadraticCurveTo(62, -h + 144, 4, -h + 166);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(245,211,146,0.56)';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.font = font(46, 700, FONT.serif);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const chars = Array.from(text);
  chars.forEach((ch, i) => {
    ctx.fillStyle = '#f7e1b2';
    ctx.fillText(ch, 56, -h + 72 + i * 46);
  });
  ctx.restore();
}

function trickster(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, idx: number, t: number, blow: number): void {
  if (blow >= 0.99) return;
  const delay = idx * 0.12;
  const b = smoothstep(0, 1, clamp((blow - delay) / 0.7));
  ctx.save();
  ctx.translate(x + b * 360, y - b * 40 + Math.sin(t * 9 + idx) * 6 * b);
  ctx.rotate(b * (0.5 + idx * 0.2));
  ctx.scale(s * (1 - b * 0.2), s * (1 - b * 0.15));
  ctx.globalAlpha *= 1 - smoothstep(0.65, 1, b);
  const palettes = [
    { main: '#7c2b5d', accent: '#e56db0', trim: '#f6d08c' },
    { main: '#1e5c5e', accent: '#7de0cf', trim: '#f3d183' },
    { main: '#7a3d16', accent: '#ffb24e', trim: '#f9e0a8' },
  ];
  const pal = palettes[idx % 3];
  // acrobatic stance: flowing robe, one arm up, one out
  const lean = Math.sin(t * 3.3 + idx * 1.8) * 0.06;
  ctx.rotate(lean);
  const g = ctx.createLinearGradient(-70, -260, 70, 20);
  g.addColorStop(0, pal.accent);
  g.addColorStop(0.35, pal.main);
  g.addColorStop(1, '#130b12');
  // flaring robe
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-52, -184);
  ctx.bezierCurveTo(-94, -118, -112, -44, -124 + Math.sin(t * 4 + idx) * 12, 2);
  ctx.quadraticCurveTo(-56, 18, -14, -6);
  ctx.quadraticCurveTo(26, 18, 76, -2);
  ctx.bezierCurveTo(66, -64, 52, -126, 42, -184);
  ctx.closePath();
  ctx.fill();
  // shoulders
  ctx.beginPath();
  ctx.moveTo(-48, -244);
  ctx.quadraticCurveTo(0, -264, 46, -242);
  ctx.quadraticCurveTo(50, -208, 40, -178);
  ctx.lineTo(-44, -178);
  ctx.quadraticCurveTo(-56, -210, -48, -244);
  ctx.closePath();
  ctx.fill();
  // wide sleeves / arms
  ctx.strokeStyle = pal.main;
  ctx.lineWidth = 34;
  ctx.lineCap = 'round';
  const wave = Math.sin(t * 4.2 + idx * 1.3);
  ctx.beginPath();
  ctx.moveTo(-36, -230);
  ctx.quadraticCurveTo(-86, -216, -100, -262 - wave * 24);
  ctx.moveTo(36, -230);
  ctx.quadraticCurveTo(82, -190, 108 + wave * 16, -216 - wave * 18);
  ctx.stroke();
  // hands
  ctx.fillStyle = '#d4a67d';
  ctx.beginPath();
  ctx.ellipse(-102, -266 - wave * 24, 13, 12, 0, 0, TAU);
  ctx.ellipse(110 + wave * 16, -220 - wave * 18, 13, 12, 0, 0, TAU);
  ctx.fill();
  // head, theatrical hat with horns
  ctx.fillStyle = '#b78b67';
  ctx.beginPath();
  ctx.ellipse(0, -280, 29, 33, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#141018';
  ctx.beginPath();
  ctx.ellipse(0, -294, 31, 22, 0, Math.PI, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-22, -306);
  ctx.quadraticCurveTo(-54, -352, -82, -332);
  ctx.quadraticCurveTo(-48, -324, -32, -292);
  ctx.moveTo(22, -306);
  ctx.quadraticCurveTo(54, -352, 82, -332);
  ctx.quadraticCurveTo(48, -324, 32, -292);
  ctx.fill();
  // opera-mask paint: white ground, crimson eye swooshes, gold brow mark, painted grin
  ctx.fillStyle = 'rgba(250,242,227,0.94)';
  ctx.beginPath();
  ctx.ellipse(0, -277, 23, 25, 0, 0, TAU);
  ctx.fill();
  for (const sd of [-1, 1]) {
    ctx.fillStyle = '#b5312a';
    ctx.beginPath();
    ctx.moveTo(sd * 4, -286);
    ctx.quadraticCurveTo(sd * 13, -298, sd * 23, -288);
    ctx.quadraticCurveTo(sd * 14, -286, sd * 8, -280);
    ctx.closePath();
    ctx.fill();
    // eye slit
    ctx.strokeStyle = '#1b1210';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sd * 5, -280);
    ctx.quadraticCurveTo(sd * 11, -284, sd * 18, -282);
    ctx.stroke();
    // cheek rouge
    ctx.fillStyle = 'rgba(214,72,56,0.6)';
    ctx.beginPath();
    ctx.ellipse(sd * 13, -270, 5.4, 3.6, 0, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = C.gold;
  ctx.beginPath();
  ctx.arc(0, -299, 4.6, 0, TAU);
  ctx.fill();
  ctx.fillStyle = C.vermilionBright;
  ctx.beginPath();
  ctx.arc(0, -299, 2, 0, TAU);
  ctx.fill();
  // painted grin
  ctx.strokeStyle = '#8f2422';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-11, -266);
  ctx.quadraticCurveTo(0, -256, 11, -266);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(143,36,34,0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-8, -262);
  ctx.quadraticCurveTo(0, -256, 8, -262);
  ctx.stroke();
  // trim
  ctx.strokeStyle = rgba(pal.trim, 0.72);
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-48, -244);
  ctx.quadraticCurveTo(0, -264, 46, -242);
  ctx.moveTo(-12, -180);
  ctx.quadraticCurveTo(-26, -92, -48 - b * 40, -18);
  ctx.stroke();

  // --- spinning tricks (props) ---
  const spinA = t * 2.6 + idx;
  if (idx === 0) {
    // juggling fire torches
    for (let k = 0; k < 3; k++) {
      const ang = spinA + (k / 3) * TAU;
      const px = 8 + Math.cos(ang) * 96;
      const py = -356 + Math.sin(ang) * 66;
      glow(ctx, px, py, 74, '#ffb454', 0.46 * (1 - b));
      ctx.fillStyle = '#5b3a22';
      ctx.fillRect(px - 3, py + 12, 6, 36);
      flame(ctx, px, py + 12, 19, t * 1.6 + k * 1.1, 4 + k, ['#ffe5a8', '#ff8e3a'], 1 - b * 0.4);
    }
  } else if (idx === 1) {
    // floating paper talismans orbiting
    for (let k = 0; k < 7; k++) {
      const ang = spinA * 0.7 + (k / 7) * TAU;
      const rad = 150 + (k % 3) * 32;
      const px = Math.cos(ang) * rad * 1.15;
      const py = -220 + Math.sin(ang) * rad * 0.62;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(ang * 1.3);
      ctx.globalAlpha *= 0.92 * (1 - b * 0.7);
      ctx.fillStyle = '#f5dd8f';
      ctx.fillRect(-12, -34, 24, 68);
      ctx.strokeStyle = '#a52d27';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-6, -24);
      ctx.lineTo(6, -12);
      ctx.lineTo(-5, 0);
      ctx.lineTo(6, 12);
      ctx.lineTo(-4, 24);
      ctx.stroke();
      ctx.restore();
    }
  } else {
    // spinning ribbons / plates
    for (let k = 0; k < 3; k++) {
      const ang = spinA * 1.2 + k * 2.1;
      ctx.strokeStyle = rgba(k % 2 ? '#ff9bd0' : '#ffe3a0', 0.74 * (1 - b));
      ctx.lineWidth = 16 - k * 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.ellipse(0, -300, 130 + k * 42, 46 + k * 20, ang, 0, Math.PI * 1.35);
      ctx.stroke();
    }
    // ribbons trailing from sleeve
    for (let k = 0; k < 2; k++) {
      ctx.strokeStyle = rgba(k ? '#f16da8' : '#7fe3d4', 0.78 * (1 - b));
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      const rw = Math.sin(t * 5 + k * 2 + idx) * 26;
      ctx.beginPath();
      ctx.moveTo(104, -212);
      ctx.bezierCurveTo(170, -240 + rw, 154, -154 - rw, 224, -188 + rw);
      ctx.stroke();
    }
  }

  // wind beginning to peel them: dark ink being torn from their edges
  if (b > 0.05) {
    ctx.fillStyle = `rgba(10,13,17,${0.5 * b})`;
    for (let k = 0; k < 5; k++) {
      const px = -80 + k * 38 + b * 90;
      const py = -180 + Math.sin(k * 2.3 + idx) * 90 + b * 120;
      ctx.beginPath();
      ctx.ellipse(px, py, 22 + k * 5, 9, 0.5, 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();
}

/** A haughty aristocratic scion (四类"名门/世子/宗派/后人"), distinct per idx. Origin at feet. */
function scion(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, idx: number, t: number, alpha = 1): void {
  if (alpha <= 0.001) return;
  const pal = [
    { main: '#d9a23f', dark: '#764315', mid: '#b47c2a', lining: '#f3e3c2', accent: '#8e211b', trim: '#f8e2ae' },
    { main: '#b8442e', dark: '#561812', mid: '#8c2f20', lining: '#2e4c60', accent: '#d6b36a', trim: '#f4d496' },
    { main: '#3f7d74', dark: '#1b3a3c', mid: '#2f625d', lining: '#e9e2cd', accent: '#f0d9a2', trim: '#f6e6bf' },
    { main: '#6a4a8f', dark: '#2d1f45', mid: '#523670', lining: '#d9b25e', accent: '#c73c2e', trim: '#f7e2ae' },
  ][idx % 4];
  const sway = Math.sin(t * 1.5 + idx * 1.4) * 2;
  const breathe = Math.sin(t * 1.3 + idx) * 1.2;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.globalAlpha *= alpha;

  // ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.beginPath();
  ctx.ellipse(4, 6, 112, 20, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.beginPath();
  ctx.ellipse(2, 3, 88, 14, 0, 0, TAU);
  ctx.fill();

  // ---- back train / cape pooled behind ----
  ctx.fillStyle = linear(ctx, 20, -236, 128, -4, [
    [0, pal.mid],
    [0.55, pal.dark],
    [1, '#0d0809'],
  ]);
  ctx.beginPath();
  ctx.moveTo(20, -226);
  ctx.bezierCurveTo(72, -218, 108, -164, 122 + sway, -96);
  ctx.bezierCurveTo(134 + sway, -52, 138 + sway * 1.4, -18, 124 + sway * 1.5, -2);
  ctx.quadraticCurveTo(82, 10, 42, -4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = rgba(pal.trim, 0.4);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(22, -222);
  ctx.bezierCurveTo(70, -214, 106, -162, 120 + sway, -96);
  ctx.stroke();

  // ---- floor-length embroidered robe ----
  const skirt = () => {
    ctx.beginPath();
    ctx.moveTo(-50, -166);
    ctx.bezierCurveTo(-72, -116, -96 - sway * 0.6, -56, -90 - sway, -6);
    ctx.quadraticCurveTo(-54, 8, -30, -8);
    ctx.quadraticCurveTo(0, 10, 32, -8);
    ctx.quadraticCurveTo(64, 8, 100 + sway, -6);
    ctx.bezierCurveTo(86, -66, 62, -120, 44, -166);
    ctx.closePath();
  };
  const robeG = ctx.createLinearGradient(-80, -310, 96, 0);
  robeG.addColorStop(0, mixHexLocal(pal.main, '#fff0c8', 0.4));
  robeG.addColorStop(0.24, pal.main);
  robeG.addColorStop(0.6, pal.mid);
  robeG.addColorStop(1, pal.dark);
  ctx.fillStyle = robeG;
  skirt();
  ctx.fill();
  ctx.save();
  skirt();
  ctx.clip();
  // shade on the right, light on the left
  ctx.fillStyle = linear(ctx, -10, 0, 96, 0, [
    [0, 'rgba(10,6,8,0)'],
    [0.55, 'rgba(10,6,8,0.24)'],
    [1, 'rgba(10,6,8,0.56)'],
  ]);
  ctx.fillRect(-110, -190, 230, 216);
  // front panel (inner robe / different lining colour)
  ctx.fillStyle = linear(ctx, 0, -166, 0, -8, [
    [0, pal.lining],
    [0.55, mixHexLocal(pal.lining, '#201018', 0.3)],
    [1, mixHexLocal(pal.lining, '#201018', 0.55)],
  ]);
  ctx.beginPath();
  ctx.moveTo(-18, -166);
  ctx.quadraticCurveTo(-22, -90, -24 - sway * 0.4, -6);
  ctx.quadraticCurveTo(0, 4, 22 - sway * 0.2, -8);
  ctx.quadraticCurveTo(16, -88, 16, -166);
  ctx.closePath();
  ctx.fill();
  // panel pleats
  ctx.strokeStyle = 'rgba(20,12,16,0.28)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-8, -156);
  ctx.quadraticCurveTo(-10, -80, -12 - sway * 0.3, -10);
  ctx.moveTo(6, -156);
  ctx.quadraticCurveTo(6, -82, 4, -10);
  ctx.stroke();
  // gold coat edges
  ctx.strokeStyle = rgba(pal.trim, 0.86);
  ctx.lineWidth = 5.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-22, -166);
  ctx.quadraticCurveTo(-28, -88, -30 - sway * 0.4, -10);
  ctx.moveTo(20, -166);
  ctx.quadraticCurveTo(18, -88, 24 - sway * 0.2, -10);
  ctx.stroke();
  // side folds
  ctx.strokeStyle = rgba(pal.trim, 0.46);
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.moveTo(-58, -144);
  ctx.quadraticCurveTo(-78 - sway * 0.6, -74, -82 - sway, -18);
  ctx.moveTo(40, -148);
  ctx.quadraticCurveTo(72 + sway * 0.6, -74, 88 + sway, -16);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(10,6,8,0.34)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(52, -146);
  ctx.quadraticCurveTo(78, -80, 96 + sway, -14);
  ctx.stroke();
  // hem band with embroidered wave/roundel motifs
  ctx.fillStyle = 'rgba(20,10,14,0.42)';
  ctx.beginPath();
  ctx.moveTo(-94 - sway, -24);
  ctx.quadraticCurveTo(-54, -10, -30, -22);
  ctx.quadraticCurveTo(0, -6, 32, -22);
  ctx.quadraticCurveTo(64, -8, 104 + sway, -20);
  ctx.lineTo(102 + sway, -2);
  ctx.quadraticCurveTo(64, 10, 32, -4);
  ctx.quadraticCurveTo(0, 12, -30, -4);
  ctx.quadraticCurveTo(-54, 10, -92 - sway, -2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = rgba(pal.trim, 0.88);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-92 - sway, -22);
  ctx.quadraticCurveTo(-54, -8, -30, -20);
  ctx.quadraticCurveTo(0, -4, 32, -20);
  ctx.quadraticCurveTo(64, -6, 102 + sway, -18);
  ctx.stroke();
  ctx.strokeStyle = rgba(pal.trim, 0.65);
  ctx.lineWidth = 2;
  for (const mx of [-72, -42, 44, 80] as number[]) {
    const px = mx + sway * (mx > 0 ? 0.8 : -0.8);
    ctx.beginPath();
    ctx.arc(px, -12, 7.5, 0, TAU);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(px, -12, 2.6, 0, TAU);
    ctx.stroke();
  }
  ctx.restore();

  // ---- torso ----
  const torso = () => {
    ctx.beginPath();
    ctx.moveTo(-46, -248 + breathe);
    ctx.quadraticCurveTo(0, -268 + breathe, 46, -246 + breathe);
    ctx.quadraticCurveTo(54, -208, 42, -160);
    ctx.lineTo(-42, -160);
    ctx.quadraticCurveTo(-56, -206, -46, -248 + breathe);
    ctx.closePath();
  };
  ctx.fillStyle = robeG;
  torso();
  ctx.fill();
  ctx.save();
  torso();
  ctx.clip();
  ctx.fillStyle = linear(ctx, -52, -258, 16, -170, [
    [0, 'rgba(255,244,214,0.36)'],
    [1, 'rgba(255,244,214,0)'],
  ]);
  ctx.fillRect(-64, -276, 92, 126);
  ctx.fillStyle = linear(ctx, 8, -262, 56, -164, [
    [0, 'rgba(10,6,8,0)'],
    [1, 'rgba(10,6,8,0.42)'],
  ]);
  ctx.fillRect(6, -276, 62, 126);
  // embroidered chest roundel (varies per house)
  ctx.strokeStyle = rgba(pal.trim, 0.72);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(24, -206, 16, 0, TAU);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(24, -206, 6, 0, TAU);
  ctx.stroke();
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * TAU + 0.6;
    ctx.beginPath();
    ctx.arc(24 + Math.cos(a) * 16, -206 + Math.sin(a) * 16, 3.2, 0, TAU);
    ctx.stroke();
  }
  ctx.restore();

  // collar layers + gold crossing
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.fillStyle = pal.accent;
  ctx.beginPath();
  ctx.moveTo(-20, -254 + breathe);
  ctx.lineTo(4, -212);
  ctx.lineTo(24, -252 + breathe);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = pal.lining;
  ctx.beginPath();
  ctx.moveTo(-10, -256 + breathe);
  ctx.lineTo(4, -230);
  ctx.lineTo(16, -254 + breathe);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = pal.trim;
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.moveTo(-36, -250 + breathe);
  ctx.quadraticCurveTo(-16, -222, 12, -190);
  ctx.lineTo(-8, -164);
  ctx.moveTo(32, -248 + breathe);
  ctx.quadraticCurveTo(12, -222, -4, -194);
  ctx.stroke();
  // wide belt + jade + gold buckle + sash end
  ctx.fillStyle = mixHexLocal(pal.dark, '#0a0608', 0.45);
  ctx.beginPath();
  ctx.roundRect(-46, -172, 92, 18, 3);
  ctx.fill();
  ctx.fillStyle = rgba(pal.trim, 0.9);
  ctx.fillRect(-44, -170, 88, 4.6);
  ctx.fillStyle = C.goldDark;
  ctx.beginPath();
  ctx.roundRect(-13, -179, 26, 30, 6);
  ctx.fill();
  ctx.fillStyle = '#7fb9a8';
  ctx.beginPath();
  ctx.roundRect(-9, -175, 18, 22, 5);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.beginPath();
  ctx.ellipse(-3.5, -168, 3, 4.4, -0.4, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = C.goldBright;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(-13, -179, 26, 30, 6);
  ctx.stroke();

  // ===== left arm folded across the waist (hidden hand in a wide sleeve) =====
  const folded = () => {
    ctx.beginPath();
    ctx.moveTo(-42, -244 + breathe);
    ctx.quadraticCurveTo(-72, -220, -70, -176);
    ctx.quadraticCurveTo(-40, -150, 20, -154);
    ctx.quadraticCurveTo(24, -176, 6, -186);
    ctx.quadraticCurveTo(-26, -190, -30, -214 + breathe);
    ctx.closePath();
  };
  ctx.fillStyle = robeG;
  folded();
  ctx.fill();
  ctx.strokeStyle = rgba(pal.trim, 0.82);
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.moveTo(-68, -176);
  ctx.quadraticCurveTo(-38, -152, 18, -156);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(10,6,8,0.32)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-46, -226 + breathe);
  ctx.quadraticCurveTo(-56, -196, -40, -172);
  ctx.stroke();

  // ===== right arm & prop (differs per scion) =====
  const wave = Math.sin(t * 1.9 + idx * 1.3) * 2.4;
  const armSleeve = (hx: number, hy: number, bendX: number, bendY: number) => {
    const sg = ctx.createLinearGradient(10, -240, hx, hy);
    sg.addColorStop(0, pal.main);
    sg.addColorStop(0.6, pal.mid);
    sg.addColorStop(1, pal.dark);
    ctx.strokeStyle = sg;
    ctx.lineWidth = 30;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(38, -238 + breathe);
    ctx.quadraticCurveTo(bendX, bendY, hx, hy);
    ctx.stroke();
    // hanging bell sleeve
    ctx.fillStyle = pal.mid;
    ctx.beginPath();
    ctx.moveTo((bendX + hx) / 2 - 4, (bendY + hy) / 2 - 6);
    ctx.quadraticCurveTo((bendX + hx) / 2 + 16, (bendY + hy) / 2 + 34, (bendX + hx) / 2 + 2, (bendY + hy) / 2 + 72);
    ctx.quadraticCurveTo((bendX + hx) / 2 - 16, (bendY + hy) / 2 + 36, (bendX + hx) / 2 - 12, (bendY + hy) / 2 - 2);
    ctx.closePath();
    ctx.fill();
    // cuff trim
    ctx.strokeStyle = pal.trim;
    ctx.lineWidth = 4.4;
    ctx.beginPath();
    ctx.moveTo(hx - 12, hy + 8);
    ctx.lineTo(hx + 10, hy - 8);
    ctx.stroke();
    // hand
    ctx.fillStyle = '#e6c8a8';
    ctx.beginPath();
    ctx.ellipse(hx + 4, hy - 8, 11.5, 12.5, 0.3, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,246,230,0.5)';
    ctx.beginPath();
    ctx.ellipse(hx + 1, hy - 12, 5, 6, 0.4, 0, TAU);
    ctx.fill();
  };

  if (idx === 0) {
    // jade ruyi sceptre held up
    const hx = 88 + wave;
    const hy = -186;
    const rx = 104 + wave;
    const ry = -258 + wave;
    // sceptre shaft + cloud head
    ctx.strokeStyle = '#5d8a7c';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(hx - 12, hy + 16);
    ctx.quadraticCurveTo(hx + 20, hy - 20, rx, ry);
    ctx.stroke();
    ctx.strokeStyle = '#b9e0d2';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(hx - 10, hy + 12);
    ctx.quadraticCurveTo(hx + 22, hy - 24, rx - 4, ry + 6);
    ctx.stroke();
    ctx.fillStyle = '#8fc7b2';
    for (const [ox, oy, r] of [[0, -8, 15], [-15, 2, 10], [15, 2, 11], [0, 10, 11]] as Array<[number, number, number]>) {
      ctx.beginPath();
      ctx.arc(rx + ox, ry + oy, r, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.arc(rx - 4, ry - 12, 5, 0, TAU);
    ctx.fill();
    armSleeve(hx, hy, 76, -204);
  } else if (idx === 1) {
    // hand on the sword hilt; drawn sword at hip
    ctx.save();
    ctx.translate(62, -160);
    ctx.rotate(0.18);
    ctx.strokeStyle = '#2a1a12';
    ctx.lineWidth = 15;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.lineTo(-64, 160);
    ctx.stroke();
    ctx.strokeStyle = '#c9a45c';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-3, 8);
    ctx.lineTo(-62, 154);
    ctx.stroke();
    ctx.strokeStyle = C.goldDark;
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.moveTo(-20, -4);
    ctx.lineTo(22, 6);
    ctx.stroke();
    ctx.strokeStyle = C.goldBright;
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(-19, -6);
    ctx.lineTo(21, 4);
    ctx.stroke();
    ctx.strokeStyle = '#4a2f1c';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(16, -44);
    ctx.stroke();
    ctx.fillStyle = C.goldBright;
    ctx.beginPath();
    ctx.arc(18, -48, 8, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#b9372c';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(18, -46);
    ctx.quadraticCurveTo(34 + wave * 2, -26, 26 + wave * 2, -6);
    ctx.stroke();
    ctx.restore();
    armSleeve(74, -148, 74, -196);
  } else if (idx === 2) {
    // horsetail whisk (拂尘) held across the chest
    const hx = 78 + wave;
    const hy = -198;
    ctx.strokeStyle = '#5a3a22';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(hx + 6, hy + 14);
    ctx.lineTo(hx + 40, hy - 66);
    ctx.stroke();
    ctx.fillStyle = C.goldBright;
    ctx.beginPath();
    ctx.arc(hx + 40, hy - 68, 7, 0, TAU);
    ctx.fill();
    // white horsehair flowing
    for (let k = 0; k < 7; k++) {
      const spread = (k - 3) * 0.12;
      const sw = Math.sin(t * 2.4 + k * 0.8) * 8;
      ctx.strokeStyle = k % 2 ? 'rgba(246,242,230,0.92)' : 'rgba(214,220,214,0.86)';
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.moveTo(hx + 40, hy - 72);
      ctx.bezierCurveTo(hx + 40 + 24 + spread * 40, hy - 104 + sw * 0.4, hx + 72 + spread * 80 + sw, hy - 70 + sw, hx + 86 + spread * 110 + sw, hy - 18 + sw * 1.3);
      ctx.stroke();
    }
    armSleeve(hx, hy, 74, -206);
  } else {
    // half-open plum-blossom fan held at the chest
    const hx = 70 + wave;
    const hy = -178;
    ctx.save();
    ctx.translate(hx + 4, hy - 8);
    ctx.rotate(-0.4 + wave * 0.02);
    ctx.fillStyle = '#f6ead2';
    ctx.strokeStyle = C.goldDark;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-30, -76);
    ctx.quadraticCurveTo(6, -98, 44, -80);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(106,74,143,0.36)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(2, -84);
    ctx.quadraticCurveTo(26, -88, 44, -80);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(122,70,23,0.55)';
    ctx.lineWidth = 1.6;
    for (let i = 1; i < 6; i++) {
      const a = -0.42 - i * 0.14;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(Math.PI + a) * 92, Math.sin(Math.PI + a) * 92);
      ctx.stroke();
    }
    ctx.strokeStyle = C.goldDark;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-30, -76);
    ctx.quadraticCurveTo(6, -98, 44, -80);
    ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = C.goldBright;
    ctx.beginPath();
    ctx.arc(0, 0, 5.5, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#c73c2e';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.quadraticCurveTo(8 + wave, 20, 2 + wave * 1.4, 36);
    ctx.stroke();
    ctx.restore();
    armSleeve(hx, hy, 66, -196);
  }

  // ===== neck & head =====
  ctx.fillStyle = '#e3c3a4';
  ctx.beginPath();
  ctx.roundRect(-13, -276 + breathe, 27, 32, 8);
  ctx.fill();
  ctx.fillStyle = 'rgba(140,86,58,0.34)';
  ctx.beginPath();
  ctx.ellipse(0, -270 + breathe, 14, 7, 0.05, 0, TAU);
  ctx.fill();

  ctx.save();
  ctx.translate(0, -294 + breathe);
  // hair back
  ctx.fillStyle = idx === 1 ? '#2a1c14' : '#0e0d10';
  ctx.beginPath();
  ctx.ellipse(0, -2, 29, 32, -0.05, 0, TAU);
  ctx.fill();
  // face base
  const skinG = ctx.createLinearGradient(-28, -18, 24, 26);
  if (idx === 2) {
    skinG.addColorStop(0, '#f6e6d2');
    skinG.addColorStop(0.55, '#e6cdb2');
    skinG.addColorStop(1, '#bf9b7e');
  } else if (idx === 3) {
    skinG.addColorStop(0, '#f3d8ba');
    skinG.addColorStop(0.55, '#e2bf9c');
    skinG.addColorStop(1, '#b88f6e');
  } else {
    skinG.addColorStop(0, '#f8e3cc');
    skinG.addColorStop(0.55, '#e9cdae');
    skinG.addColorStop(1, '#c39c7a');
  }
  ctx.fillStyle = skinG;
  ctx.beginPath();
  ctx.moveTo(-23, -11);
  ctx.bezierCurveTo(-17, -28, 12, -30, 23, -12);
  ctx.bezierCurveTo(30, 2, 26, 20, 14, 28);
  ctx.bezierCurveTo(2, 35, -15, 31, -23, 18);
  ctx.lineTo(-30, 8);
  ctx.quadraticCurveTo(-34, 4, -28, 1);
  ctx.closePath();
  ctx.fill();
  // extra chin for the plump merchant heir
  if (idx === 3) {
    ctx.fillStyle = 'rgba(150,100,72,0.42)';
    ctx.beginPath();
    ctx.ellipse(-6, 25, 17, 8, 0.1, 0, TAU);
    ctx.fill();
  }
  // hairline / sideburn
  ctx.fillStyle = '#0e0d10';
  if (idx !== 1) {
    ctx.beginPath();
    ctx.moveTo(-25, -9);
    ctx.bezierCurveTo(-20, -34, 12, -36, 27, -13);
    ctx.quadraticCurveTo(14, -22, 2, -21);
    ctx.quadraticCurveTo(0, -14, -5, -10);
    ctx.quadraticCurveTo(-8, -16, -14, -19);
    ctx.quadraticCurveTo(-20, -16, -25, -9);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(16, -18);
    ctx.quadraticCurveTo(25, -6, 22, 10);
    ctx.quadraticCurveTo(17, 0, 12, -8);
    ctx.closePath();
    ctx.fill();
  }
  // ear
  ctx.fillStyle = '#dcb996';
  ctx.beginPath();
  ctx.ellipse(21, 4, 5.2, 8.2, 0.2, 0, TAU);
  ctx.fill();

  // ===== face features, headgear and props per scion =====
  ctx.lineCap = 'round';
  if (idx === 0) {
    // smug young marquis: narrow eyes, arched brows, smirk; topknot + small crown
    ctx.fillStyle = '#0e0d10';
    ctx.beginPath();
    ctx.ellipse(-2, -36, 16, 14, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = rgba(C.goldBright, 0.9);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-20, -37);
    ctx.lineTo(24, -41);
    ctx.stroke();
    // crown
    ctx.fillStyle = C.gold;
    ctx.beginPath();
    ctx.moveTo(-16, -42);
    ctx.lineTo(-11, -58);
    ctx.lineTo(-4, -48);
    ctx.lineTo(2, -62);
    ctx.lineTo(8, -48);
    ctx.lineTo(15, -58);
    ctx.lineTo(18, -42);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = C.vermilionBright;
    ctx.beginPath();
    ctx.arc(1, -47, 3.4, 0, TAU);
    ctx.fill();
    // eyes & brows
    ctx.fillStyle = 'rgba(250,244,232,0.9)';
    ctx.beginPath();
    ctx.ellipse(-15, -2, 6.2, 3, 0.06, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(7, -2, 5.6, 2.8, 0.02, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#261a14';
    ctx.beginPath();
    ctx.arc(-17, -2, 2.6, 0, TAU);
    ctx.arc(5.4, -2, 2.4, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,250,238,0.9)';
    ctx.beginPath();
    ctx.arc(-18, -3, 0.9, 0, TAU);
    ctx.arc(4.4, -2.8, 0.8, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#231712';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-22, -1.6);
    ctx.quadraticCurveTo(-15, -6, -8, -2);
    ctx.moveTo(1, -2);
    ctx.quadraticCurveTo(7, -5.6, 14, -2.2);
    ctx.stroke();
    ctx.strokeStyle = '#1c1410';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-23, -9.5);
    ctx.quadraticCurveTo(-15, -14.5, -6, -10.5);
    ctx.moveTo(2, -10.5);
    ctx.quadraticCurveTo(10, -14.4, 20, -9.4);
    ctx.stroke();
    // nose & smirk
    ctx.strokeStyle = 'rgba(132,84,58,0.6)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-27, 3.5);
    ctx.quadraticCurveTo(-31, 9, -26.6, 11);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(104,42,38,0.62)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-21, 17.6);
    ctx.quadraticCurveTo(-14, 19.6, -7.4, 15.4);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-7, 15.2);
    ctx.quadraticCurveTo(-4.6, 13.8, -3.6, 11.8);
    ctx.stroke();
  } else if (idx === 1) {
    // military governor's heir: iron helmet, plume, thick brows, moustache & beard
    // helmet dome
    const helmG = ctx.createLinearGradient(-32, -70, 32, 0);
    helmG.addColorStop(0, '#7f8e9c');
    helmG.addColorStop(0.5, '#495868');
    helmG.addColorStop(1, '#1e2832');
    ctx.fillStyle = helmG;
    ctx.beginPath();
    ctx.moveTo(-34, -12);
    ctx.quadraticCurveTo(-38, -58, 0, -72);
    ctx.quadraticCurveTo(38, -58, 34, -12);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = C.goldBright;
    ctx.lineWidth = 4.4;
    ctx.beginPath();
    ctx.moveTo(-35, -14);
    ctx.quadraticCurveTo(0, -30, 35, -14);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(226,236,244,0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-22, -48);
    ctx.quadraticCurveTo(-4, -70, 6, -68);
    ctx.stroke();
    // top spike + red plume
    ctx.strokeStyle = C.goldDark;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, -70);
    ctx.lineTo(0, -88);
    ctx.stroke();
    ctx.fillStyle = '#c33a2c';
    ctx.beginPath();
    ctx.moveTo(0, -86);
    ctx.quadraticCurveTo(-16 + Math.sin(t * 2.4) * 8, -114, -54 + Math.sin(t * 2.4) * 10, -98 + Math.sin(t * 2) * 6);
    ctx.quadraticCurveTo(-30, -90, -10, -76);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,150,120,0.4)';
    ctx.beginPath();
    ctx.moveTo(-4, -86);
    ctx.quadraticCurveTo(-16, -104, -44, -96);
    ctx.quadraticCurveTo(-24, -92, -10, -80);
    ctx.closePath();
    ctx.fill();
    // cheek guards
    ctx.fillStyle = '#3a4856';
    ctx.beginPath();
    ctx.moveTo(-32, -14);
    ctx.quadraticCurveTo(-38, 8, -26, 24);
    ctx.lineTo(-16, 12);
    ctx.quadraticCurveTo(-22, -2, -18, -14);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(32, -14);
    ctx.quadraticCurveTo(38, 8, 26, 24);
    ctx.lineTo(16, 12);
    ctx.quadraticCurveTo(22, -2, 18, -14);
    ctx.closePath();
    ctx.fill();
    // brows, eyes, moustache, beard
    ctx.strokeStyle = '#1e130e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-23, -8);
    ctx.lineTo(-6, -4);
    ctx.moveTo(3, -4);
    ctx.lineTo(21, -8);
    ctx.stroke();
    ctx.fillStyle = '#201511';
    ctx.beginPath();
    ctx.ellipse(-13, 1.5, 4.6, 3, 0.06, 0, TAU);
    ctx.ellipse(9, 1.5, 4.2, 2.8, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,248,232,0.85)';
    ctx.beginPath();
    ctx.arc(-14, 0.6, 1.1, 0, TAU);
    ctx.arc(8, 0.6, 1, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(132,84,58,0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-27, 4);
    ctx.quadraticCurveTo(-31, 10, -26.4, 12);
    ctx.stroke();
    // moustache
    ctx.strokeStyle = '#1c120e';
    ctx.lineWidth = 4.4;
    ctx.beginPath();
    ctx.moveTo(-24, 17);
    ctx.quadraticCurveTo(-14, 13, -2, 18);
    ctx.quadraticCurveTo(-14, 20, -26, 26);
    ctx.moveTo(-2, 18);
    ctx.quadraticCurveTo(8, 13, 20, 17);
    ctx.stroke();
    // mouth & beard
    ctx.strokeStyle = 'rgba(96,40,34,0.8)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-18, 21);
    ctx.quadraticCurveTo(-10, 22.4, -2, 21);
    ctx.stroke();
    ctx.fillStyle = '#1c120e';
    ctx.beginPath();
    ctx.moveTo(-20, 28);
    ctx.quadraticCurveTo(-14, 44, -8, 58);
    ctx.quadraticCurveTo(0, 44, 4, 27);
    ctx.quadraticCurveTo(-8, 34, -20, 28);
    ctx.closePath();
    ctx.fill();
  } else if (idx === 2) {
    // sect heir: black scholar's cap with ribbons, pale calm face, serene smile
    ctx.fillStyle = '#101216';
    ctx.beginPath();
    ctx.roundRect(-28, -62, 56, 38, 10);
    ctx.fill();
    ctx.fillStyle = 'rgba(96,104,118,0.6)';
    ctx.beginPath();
    ctx.roundRect(-22, -58, 44, 6, 3);
    ctx.fill();
    // cap ribbons
    ctx.strokeStyle = '#101216';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-24, -30);
    ctx.quadraticCurveTo(-44, -10 + Math.sin(t * 1.8) * 4, -50, 22 + Math.sin(t * 1.8) * 6);
    ctx.moveTo(24, -30);
    ctx.quadraticCurveTo(42, -8, 44 + Math.sin(t * 1.6) * 5, 26 + Math.sin(t * 1.6) * 6);
    ctx.stroke();
    // hairline under cap
    ctx.fillStyle = '#0e0d10';
    ctx.beginPath();
    ctx.moveTo(-26, -20);
    ctx.quadraticCurveTo(0, -32, 26, -20);
    ctx.quadraticCurveTo(14, -22, 0, -18);
    ctx.quadraticCurveTo(-14, -22, -26, -20);
    ctx.fill();
    // jade ornament on the cap
    ctx.fillStyle = '#8cc7b5';
    ctx.beginPath();
    ctx.arc(0, -40, 5, 0, TAU);
    ctx.fill();
    // calm closed eyes, brows, nose, lips
    ctx.strokeStyle = '#2a1d18';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-22, -9);
    ctx.quadraticCurveTo(-14, -13, -6, -9);
    ctx.moveTo(3, -9);
    ctx.quadraticCurveTo(11, -13, 19, -8.6);
    ctx.stroke();
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-21, -1);
    ctx.quadraticCurveTo(-14, 3.4, -7, -1);
    ctx.moveTo(3, -1);
    ctx.quadraticCurveTo(9, 3, 16, -1.6);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(132,88,64,0.55)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-27, 4);
    ctx.quadraticCurveTo(-31, 9.6, -26.6, 11.4);
    ctx.stroke();
    ctx.fillStyle = '#b7655c';
    ctx.beginPath();
    ctx.moveTo(-20, 17.4);
    ctx.quadraticCurveTo(-14, 15.4, -8, 17);
    ctx.quadraticCurveTo(-14, 21, -20, 17.4);
    ctx.fill();
    // rosy calm
    ctx.fillStyle = 'rgba(220,130,110,0.22)';
    ctx.beginPath();
    ctx.ellipse(-12, 8, 9, 5, 0, 0, TAU);
    ctx.fill();
  } else {
    // merchant heir: round cap with jade, plump face, thin moustache, sly smile
    const capG = ctx.createLinearGradient(0, -64, 0, -20);
    capG.addColorStop(0, '#5a3c7e');
    capG.addColorStop(0.6, '#3d2758');
    capG.addColorStop(1, '#241536');
    ctx.fillStyle = capG;
    ctx.beginPath();
    ctx.arc(0, -28, 32, Math.PI, TAU);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#241536';
    ctx.beginPath();
    ctx.roundRect(-34, -32, 68, 12, 5);
    ctx.fill();
    ctx.fillStyle = C.goldBright;
    ctx.beginPath();
    ctx.roundRect(-34, -33, 68, 4, 2);
    ctx.fill();
    ctx.fillStyle = C.gold;
    ctx.beginPath();
    ctx.arc(0, -50, 7, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#8cc7b5';
    ctx.beginPath();
    ctx.arc(0, -50, 4, 0, TAU);
    ctx.fill();
    // hairline under the cap
    ctx.fillStyle = '#0e0d10';
    ctx.beginPath();
    ctx.moveTo(-24, -20);
    ctx.quadraticCurveTo(0, -30, 24, -20);
    ctx.quadraticCurveTo(12, -21, 0, -17);
    ctx.quadraticCurveTo(-12, -21, -24, -20);
    ctx.fill();
    // small sly eyes, brows, nose, moustache, smirk
    ctx.strokeStyle = '#221610';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-22, -10);
    ctx.quadraticCurveTo(-14, -14, -6, -10);
    ctx.moveTo(3, -10);
    ctx.quadraticCurveTo(11, -14, 20, -9.6);
    ctx.stroke();
    ctx.strokeStyle = '#221712';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-22, -2);
    ctx.quadraticCurveTo(-15, 1.6, -8, -2);
    ctx.moveTo(2, -2);
    ctx.quadraticCurveTo(8, 1.4, 15, -2.4);
    ctx.stroke();
    ctx.fillStyle = '#1a120f';
    ctx.beginPath();
    ctx.arc(-14, -1.4, 2, 0, TAU);
    ctx.arc(8, -1.4, 1.8, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(132,84,58,0.6)';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(-27, 3.6);
    ctx.quadraticCurveTo(-31, 9, -26.6, 11);
    ctx.stroke();
    // thin moustache
    ctx.strokeStyle = '#1c120e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-24, 16.6);
    ctx.quadraticCurveTo(-14, 13.6, -2, 17.6);
    ctx.quadraticCurveTo(-14, 19, -24, 22);
    ctx.moveTo(-2, 17.6);
    ctx.quadraticCurveTo(8, 13.6, 19, 16.6);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(104,42,38,0.7)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-16, 21.6);
    ctx.quadraticCurveTo(-8, 23, 0, 21);
    ctx.stroke();
  }
  ctx.restore();

  // rim light on the left silhouette
  ctx.strokeStyle = 'rgba(255,236,190,0.68)';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-42, -244 + breathe);
  ctx.quadraticCurveTo(-72, -220, -70, -176);
  ctx.moveTo(-46, -160);
  ctx.bezierCurveTo(-70, -114, -94 - sway * 0.6, -56, -90 - sway, -8);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,236,190,0.5)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -294 + breathe, 32, -2.3, -0.9);
  ctx.stroke();
  ctx.restore();
}

/** tiny local hex mixer for palette highlights */
function mixHexLocal(a: string, b: string, k: number): string {
  const pa = a.replace('#', '');
  const pb = b.replace('#', '');
  const na = parseInt(pa, 16);
  const nb = parseInt(pb, 16);
  const r = Math.round(((na >> 16) & 255) * (1 - k) + ((nb >> 16) & 255) * k);
  const g = Math.round(((na >> 8) & 255) * (1 - k) + ((nb >> 8) & 255) * k);
  const bl = Math.round((na & 255) * (1 - k) + (nb & 255) * k);
  return `rgb(${r},${g},${bl})`;
}

function hourglass(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, t: number, drain: number, alpha = 1): void {
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.rotate(Math.sin(t * 1.1) * 0.025);
  ctx.globalAlpha *= alpha;
  glow(ctx, 0, 0, 260, '#ffd689', 0.28);
  // frame top/bottom
  ctx.fillStyle = '#7b4f22';
  ctx.beginPath();
  ctx.roundRect(-134, -220, 268, 34, 12);
  ctx.roundRect(-134, 186, 268, 34, 12);
  ctx.fill();
  ctx.fillStyle = '#e1b463';
  ctx.beginPath();
  ctx.roundRect(-140, -220, 280, 11, 6);
  ctx.roundRect(-140, 186, 280, 11, 6);
  ctx.fill();
  // pillars
  for (const px of [-116, 116]) {
    ctx.fillStyle = '#9a6b2f';
    ctx.fillRect(px - 8, -196, 16, 386);
    ctx.fillStyle = 'rgba(255,227,160,0.5)';
    ctx.fillRect(px - 8, -196, 5, 386);
  }
  // glass bulbs
  ctx.fillStyle = 'rgba(188,220,232,0.12)';
  ctx.strokeStyle = 'rgba(213,235,244,0.62)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-86, -184);
  ctx.quadraticCurveTo(-86, -66, -16, -6);
  ctx.quadraticCurveTo(-86, 56, -86, 168);
  ctx.lineTo(86, 168);
  ctx.quadraticCurveTo(86, 56, 16, -6);
  ctx.quadraticCurveTo(86, -66, 86, -184);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // sand top: drains from -170 to -20
  const topLevel = lerp(-164, -22, clamp(drain));
  const topW = lerp(66, 4, clamp(drain));
  ctx.fillStyle = '#f0c162';
  ctx.beginPath();
  ctx.moveTo(-topW, topLevel);
  ctx.quadraticCurveTo(0, topLevel + 9, topW, topLevel);
  ctx.lineTo(12, -22);
  ctx.lineTo(-12, -22);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,239,190,0.52)';
  ctx.beginPath();
  ctx.ellipse(0, topLevel + 2, Math.max(2, topW * 0.7), 5, 0, 0, TAU);
  ctx.fill();
  // falling stream
  if (drain > 0.03 && drain < 0.995) {
    ctx.strokeStyle = 'rgba(247,208,128,0.9)';
    ctx.lineWidth = 4;
    ctx.setLineDash([8, 8]);
    ctx.lineDashOffset = -t * 80;
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(0, 158);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // sand bottom pile
  const bottomH = lerp(4, 124, ease.inOutCubic(clamp(drain)));
  ctx.fillStyle = '#dfa94e';
  ctx.beginPath();
  ctx.moveTo(-76, 168);
  ctx.quadraticCurveTo(-34, 168 - bottomH * 0.3, -20, 168 - bottomH * 0.62);
  ctx.quadraticCurveTo(0, 168 - bottomH * 1.02, 20, 168 - bottomH * 0.62);
  ctx.quadraticCurveTo(34, 168 - bottomH * 0.3, 76, 168);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,234,178,0.45)';
  ctx.beginPath();
  ctx.ellipse(-22, 168 - bottomH * 0.48, 18, 6, -0.4, 0, TAU);
  ctx.fill();
  // tiny label
  ctx.fillStyle = 'rgba(244,214,156,0.5)';
  ctx.font = font(22, 600, FONT.serif);
  ctx.textAlign = 'center';
  ctx.fillText('幾分鐘', 0, -236);
  ctx.restore();
}

export function drawWind(f: Frame, t: number): void {
  const ctx = f.ctx;
  fillAll(ctx, '#08131e');
  skyAndWall(ctx, t);

  // wind intensity ramps up through the scene
  const wind = smoothstep(154.8, 158.0, t) * 0.6 + smoothstep(158.4, 160.8, t) * 0.6;
  // big background gusts
  for (let i = 0; i < 7; i++) {
    const ph = (t * (0.34 + rand(3, i) * 0.26) + rand(4, i)) % 1;
    const y = 200 + rand(5, i) * 620;
    const x = -500 + ph * 2600;
    gust(ctx, x, y, 360 + rand(6, i) * 360, 10 + rand(7, i) * 12, '#e6eff5', 0.14 + wind * 0.14, 10 + i);
  }

  // Guo Jing stands rooted on the wall, left, facing right; cloak streaming back-left
  const gx = 560;
  const gy = 952;
  ctx.save();
  glow(ctx, gx, gy - 220, 310, '#ffe0a8', 0.16);
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.beginPath();
  ctx.ellipse(gx + 14, gy - 2, 152, 24, 0, 0, TAU);
  ctx.fill();
  guoJing(ctx, gx, gy, 1.56, {
    color: '#2e4257',
    color2: '#0d1620',
    rim: '#ffe1ab',
    rimAlpha: 0.82,
    cloak: true,
    flip: true,
    t,
    phase: 0.4,
  });
  // wind-buffeted dust around his feet
  for (let i = 0; i < 7; i++) {
    const ph = (t * (0.5 + rand(21, i) * 0.3) + rand(22, i)) % 1;
    glow(ctx, gx + 40 + ph * 260, gy - 10 - ph * 32, 44, '#d8d2c2', (1 - ph) * 0.2);
  }
  ctx.restore();

  // ---------------- Part A: 旁门左道 / 奇淫巧技 (154.788 → 158.625) ----------------
  const outA = 1 - smoothstep(158.28, 158.68, t);
  if (outA > 0.001) {
    ctx.save();
    ctx.globalAlpha = outA;
    // ornate sideshow title plaque? no extra text, keep imagery
    // trickster trio
    const blowA = smoothstep(156.15, 158.0, t);
    trickster(ctx, 1010, 910, 1.16, 0, t, clamp(blowA * 1.05));
    trickster(ctx, 1228, 930, 1.24, 1, t, clamp(blowA * 1.05 - 0.04));
    trickster(ctx, 1442, 916, 1.12, 2, t, clamp(blowA * 1.05 - 0.08));
    // hourglass — time burns away
    const drain = clamp((t - 155.05) / 2.7);
    const hgA = smoothstep(154.8, 155.15, t) * (1 - smoothstep(158.1, 158.65, t));
    hourglass(ctx, 1712, 396, 0.94, t, drain, hgA);
    // blown-off cards, charms, sparks and ribbons
    for (let i = 0; i < 30; i++) {
      const ph = (t * (0.4 + rand(31, i) * 0.3) + rand(32, i)) % 1;
      const px = 900 + ph * 1200 + rand(33, i) * 180;
      const py = 420 + rand(34, i) * 420 - ph * 120 + Math.sin(t * 4 + i) * 40;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(t * 4 + i);
      ctx.globalAlpha = (1 - ph) * 0.72 * (0.4 + wind * 0.6);
      ctx.fillStyle = i % 4 === 0 ? '#f2d88e' : i % 4 === 1 ? '#e66ea4' : i % 4 === 2 ? '#7de0cf' : '#ffb459';
      ctx.fillRect(-11, -5, 22, 10);
      ctx.restore();
    }
    // dust and small fire embers fading
    dots(ctx, t, 51, 30, { x0: 900, x1: 1800, y0: 360, y1: 880, color: '#ffda96', alpha: 0.3, minR: 0.8, maxR: 2.6, driftX: 160, driftY: -20, twinkle: 0.7 });
    ctx.restore();
  }

  // ---------------- Part B: 名门世子 / 宗派后人 (158.625 → 161.962) ----------------
  const inB = smoothstep(158.3, 158.72, t);
  if (inB > 0.001) {
    ctx.save();
    ctx.globalAlpha = inB;
    // a haughty row of gilded scions, each blown away one after another
    const scions: Array<{ x: number; s: number; color: string; color2: string; banner: string; flag: string; flip: boolean; ph: number }> = [
      { x: 1004, s: 1.08, color: '#d9a23f', color2: '#764315', banner: '名門', flag: '#8e211b', flip: false, ph: 0 },
      { x: 1182, s: 1.14, color: '#c96a3a', color2: '#5e2414', banner: '世子', flag: '#2f5566', flip: false, ph: 1 },
      { x: 1362, s: 1.1, color: '#b7a46a', color2: '#5c4a2a', banner: '宗派', flag: '#4e3c6e', flip: false, ph: 2 },
      { x: 1542, s: 1.02, color: '#d0b16a', color2: '#65441c', banner: '後人', flag: '#1f5c4c', flip: false, ph: 3 },
    ];
    scions.forEach((sc, i) => {
      const b = smoothstep(159.28 + i * 0.19, 160.62 + i * 0.15, t);
      tornBanner(ctx, sc.x - 72, 930, 330, sc.flag, sc.banner, b, t, i);
      if (b < 0.995) {
        ctx.save();
        ctx.translate(sc.x + b * 420, 940 - b * 56 + Math.sin(t * 10 + i) * 8 * b);
        ctx.rotate(b * (0.35 + i * 0.1));
        ctx.globalAlpha *= inB * (1 - smoothstep(0.62, 0.98, b));
        // haughty aura before the gust
        glow(ctx, 0, -190, 200, sc.color, 0.2 * (1 - b));
        scion(ctx, 0, 0, sc.s, i, t, 1);
        ctx.restore();
      }
      // wind peels golden flakes off each figure and carries them off
      for (let k = 0; k < 14; k++) {
        const ph = (t * (0.55 + rand(61 + i, k) * 0.4) + rand(62 + i, k)) % 1;
        const px = sc.x + 120 + ph * 720 + Math.sin(t * 5 + k) * 40;
        const py = 440 + rand(63 + i, k) * 380 - ph * 160 + Math.cos(t * 3 + k) * 36;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(t * 5 + k);
        ctx.globalAlpha = (1 - ph) * 0.8 * b;
        ctx.fillStyle = k % 2 ? '#f4cc7c' : sc.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, 15, 6, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
    });
    // ripped cloth / gold dust sweeping across
    for (let i = 0; i < 26; i++) {
      const ph = (t * (0.34 + rand(71, i) * 0.3) + rand(72, i)) % 1;
      const px = 760 + ph * 1300;
      const py = 250 + rand(73, i) * 620 + Math.sin(t * 5 + i) * 30;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(t * 3 + i);
      ctx.globalAlpha = (1 - ph) * 0.6 * inB;
      ctx.fillStyle = i % 3 === 0 ? '#e6c37a' : i % 3 === 1 ? '#9e2a20' : '#d6d0bf';
      ctx.fillRect(-14, -5, 28, 10);
      ctx.restore();
    }
    ctx.restore();
  }

  // heavy wind lines flying across everything
  windLines(ctx, t, 91, 16 + Math.round(wind * 14), { color: '#eff5f8', alpha: 0.2 + wind * 0.2, speed: 820 + wind * 620, width: 2.4 + wind * 1.8, y0: 140, y1: 980, dir: 1 });
  // flying petals / debris
  for (let i = 0; i < 34; i++) {
    const ph = (t * (0.34 + rand(81, i) * 0.3) + rand(82, i)) % 1;
    const px = -160 + ph * 2280;
    const py = 100 + rand(83, i) * 860 + Math.sin(t * 2.6 + i) * 46;
    const size = 7 + rand(84, i) * 12;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(t * 3.2 + i);
    ctx.scale(1, 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i)));
    ctx.globalAlpha = 0.52 + rand(85, i) * 0.34;
    ctx.fillStyle = i % 4 === 0 ? '#f2cc7e' : i % 4 === 1 ? '#d5d0c2' : i % 4 === 2 ? '#e3a15e' : '#b9c5cf';
    ctx.beginPath();
    ctx.ellipse(0, 0, size * 1.3, size * 0.55, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  // strong pale gust approaching the cut into Hook 2
  const white = smoothstep(160.85, 161.96, t);
  if (white > 0.001) {
    ctx.fillStyle = `rgba(244,238,222,${white * 0.6})`;
    ctx.fillRect(0, 0, 1920, 1080);
  }
  // vignette
  ctx.fillStyle = radial(ctx, 960, 530, 400, 960, 530, 1300, [
    [0, 'rgba(0,0,0,0)'],
    [0.72, 'rgba(4,8,12,0.16)'],
    [1, 'rgba(4,8,12,0.74)'],
  ]);
  ctx.fillRect(0, 0, 1920, 1080);
}
