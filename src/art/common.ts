import { TAU, clamp, lerp, rand, rgba, srand, hash, noise1, ease } from '../engine/util';

export const C = {
  ink: '#07090c',
  inkSoft: '#0d1218',
  night: '#070c16',
  midnight: '#0a1830',
  skyDeep: '#0a2752',
  sky: '#1b4f86',
  skyLight: '#6ba2cf',
  skyPale: '#b8d5e6',
  paper: '#f3ead8',
  paperDim: '#cdbfa4',
  paperDark: '#9e8e76',
  cream: '#f8f1e3',
  gold: '#d8a64a',
  goldBright: '#f5d488',
  goldPale: '#f8e8c0',
  goldDark: '#7d5320',
  goldDeep: '#4a2f12',
  vermilion: '#b7372a',
  vermilionBright: '#dd5b3d',
  crimson: '#6b1a19',
  crimsonDeep: '#32100f',
  ember: '#ff8b3d',
  sand: '#d2a66a',
  sandLight: '#efcf98',
  sandDark: '#8c6238',
  sandDeep: '#56401f',
  teal: '#1c5a5a',
  celadon: '#9ebfae',
  mist: '#bfd2cf',
  peach: '#efa49e',
  peachLight: '#f9d2c6',
  peachDeep: '#c26f70',
  snow: '#e8eff6',
  steel: '#8a9cae',
  cloth: '#4d4138',
  clothDark: '#201b18',
  brown: '#5a3b28',
} as const;

export const FONT = {
  serif: "'MV Serif', 'Noto Serif SC', 'Songti SC', 'SimSun', serif",
  sans: "'MV Sans', 'Noto Sans SC', 'Microsoft YaHei', sans-serif",
  brush: "'MV Brush', 'MV Serif', 'STKaiti', serif",
} as const;

export function font(size: number, weight: number | string = 700, family: string = FONT.serif, style = ''): string {
  return `${style ? style + ' ' : ''}${weight} ${size}px ${family}`;
}

/** linear gradient helper with stops [[offset,color],...] */
export function linear(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  stops: Array<[number, string]>,
): CanvasGradient {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [p, c] of stops) g.addColorStop(clamp(p), c);
  return g;
}

export function radial(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  r0: number,
  x1: number,
  y1: number,
  r1: number,
  stops: Array<[number, string]>,
): CanvasGradient {
  const g = ctx.createRadialGradient(x0, y0, r0, x1, y1, r1);
  for (const [p, c] of stops) g.addColorStop(clamp(p), c);
  return g;
}

export function rect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, fill: string | CanvasGradient): void {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

export function vGradient(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  stops: Array<[number, string]>,
): void {
  ctx.fillStyle = linear(ctx, 0, y, 0, y + h, stops);
  ctx.fillRect(x, y, w, h);
}

export function fullGradient(
  ctx: CanvasRenderingContext2D,
  stops: Array<[number, string]>,
  W = 1920,
  H = 1080,
): void {
  ctx.fillStyle = linear(ctx, 0, 0, 0, H, stops);
  ctx.fillRect(0, 0, W, H);
}

export function glow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
  alpha = 1,
  inner = 0,
): void {
  if (alpha <= 0 || r <= 0) return;
  ctx.save();
  ctx.globalAlpha *= clamp(alpha);
  const g = ctx.createRadialGradient(x, y, inner, x, y, r);
  const c0 = rgba(color, 1);
  const c1 = rgba(color, 0.5);
  const c2 = rgba(color, 0.14);
  const c3 = rgba(color, 0);
  g.addColorStop(0, c0);
  g.addColorStop(0.26, c1);
  g.addColorStop(0.58, c2);
  g.addColorStop(1, c3);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  ctx.restore();
}

export function fillAll(ctx: CanvasRenderingContext2D, fill: string | CanvasGradient, W = 1920, H = 1080): void {
  ctx.fillStyle = fill;
  ctx.fillRect(0, 0, W, H);
}

/** radial vignette overlay; strength 0..1 */
export function vignette(
  ctx: CanvasRenderingContext2D,
  strength = 0.55,
  color = '#020305',
  W = 1920,
  H = 1080,
  inner = 0.38,
): void {
  const g = ctx.createRadialGradient(W / 2, H / 2, H * inner, W / 2, H / 2, W * 0.72);
  g.addColorStop(0, rgba(color, 0));
  g.addColorStop(0.62, rgba(color, 0.26 * strength));
  g.addColorStop(1, rgba(color, 1 * strength));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

export function sideShade(
  ctx: CanvasRenderingContext2D,
  side: 'left' | 'right',
  w = 800,
  color = '#030507',
  alpha = 0.8,
  H = 1080,
): void {
  const x0 = side === 'left' ? 0 : 1920;
  const x1 = side === 'left' ? w : 1920 - w;
  ctx.fillStyle = linear(ctx, x0, 0, x1, 0, [
    [0, rgba(color, alpha)],
    [0.55, rgba(color, alpha * 0.55)],
    [1, rgba(color, 0)],
  ]);
  ctx.fillRect(Math.min(x0, x1), 0, w, H);
}

export function bottomShade(
  ctx: CanvasRenderingContext2D,
  h = 420,
  color = '#020305',
  alpha = 0.82,
  W = 1920,
  H = 1080,
): void {
  ctx.fillStyle = linear(ctx, 0, H - h, 0, H, [
    [0, rgba(color, 0)],
    [0.55, rgba(color, alpha * 0.58)],
    [1, rgba(color, alpha)],
  ]);
  ctx.fillRect(0, H - h, W, h);
}

export function topShade(
  ctx: CanvasRenderingContext2D,
  h = 280,
  color = '#020305',
  alpha = 0.72,
  W = 1920,
): void {
  ctx.fillStyle = linear(ctx, 0, 0, 0, h, [
    [0, rgba(color, alpha)],
    [1, rgba(color, 0)],
  ]);
  ctx.fillRect(0, 0, W, h);
}

/** deterministic soft dot particle field (stars / dust) */
export function dots(
  ctx: CanvasRenderingContext2D,
  t: number,
  seed: number,
  count: number,
  opts: {
    x0?: number;
    x1?: number;
    y0?: number;
    y1?: number;
    minR?: number;
    maxR?: number;
    color?: string;
    alpha?: number;
    twinkle?: number;
    driftX?: number;
    driftY?: number;
  } = {},
): void {
  const {
    x0 = 0,
    x1 = 1920,
    y0 = 0,
    y1 = 1080,
    minR = 0.6,
    maxR = 2.4,
    color = C.paper,
    alpha = 0.7,
    twinkle = 0.5,
    driftX = 0,
    driftY = 0,
  } = opts;
  ctx.save();
  ctx.fillStyle = color;
  for (let i = 0; i < count; i++) {
    const rx = rand(seed, i * 7);
    const ry = rand(seed + 11, i * 7 + 1);
    const rr = lerp(minR, maxR, rand(seed + 23, i * 7 + 2) ** 2);
    const ph = rand(seed + 37, i) * TAU;
    let x = x0 + rx * (x1 - x0) + driftX * t + Math.sin(t * 0.25 + ph) * 8;
    let y = y0 + ry * (y1 - y0) + driftY * t + Math.cos(t * 0.21 + ph) * 5;
    // wrap around area
    x = x0 + ((((x - x0) % (x1 - x0)) + (x1 - x0)) % (x1 - x0));
    y = y0 + ((((y - y0) % (y1 - y0)) + (y1 - y0)) % (y1 - y0));
    const tw = 1 - twinkle + twinkle * (0.5 + 0.5 * Math.sin(t * (1.2 + rand(seed + 5, i) * 2.4) + ph));
    ctx.globalAlpha = alpha * tw;
    ctx.beginPath();
    ctx.arc(x, y, rr, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

export function stars(ctx: CanvasRenderingContext2D, t: number, seed = 3, count = 130, maxY = 540, alpha = 0.75): void {
  dots(ctx, t, seed, count, { y0: 0, y1: maxY, minR: 0.5, maxR: 2.1, color: '#e9f1ff', alpha, twinkle: 0.75 });
  // a few larger glints
  ctx.save();
  for (let i = 0; i < 9; i++) {
    const x = rand(seed + 91, i) * 1920;
    const y = rand(seed + 93, i) * maxY * 0.82;
    const a = (0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 1.8 + i * 2.3))) * alpha;
    glow(ctx, x, y, 14, '#cfe4ff', a * 0.9);
  }
  ctx.restore();
}

/** slow drifting snow */
export function snow(
  ctx: CanvasRenderingContext2D,
  t: number,
  seed: number,
  count = 120,
  opts: { color?: string; alpha?: number; speed?: number; wind?: number; maxY?: number; size?: number } = {},
): void {
  const { color = '#e9f1f8', alpha = 0.8, speed = 60, wind = 26, maxY = 1080, size = 2.4 } = opts;
  ctx.save();
  ctx.fillStyle = color;
  for (let i = 0; i < count; i++) {
    const depth = 0.35 + rand(seed + 1, i * 3) * 0.9;
    const r = (0.7 + rand(seed + 2, i * 3 + 1) * 1.5) * size * depth;
    const sp = speed * (0.45 + depth * 0.85);
    const startX = rand(seed + 3, i * 3 + 2) * 2200 - 140;
    const phase = rand(seed + 4, i) * TAU;
    const y = ((rand(seed + 5, i * 5) * 1240 + t * sp) % 1240) - 80;
    const x = startX + t * wind * depth + Math.sin(t * (0.5 + depth * 0.4) + phase) * 32 * depth;
    const xx = ((x % 2080) + 2080) % 2080 - 80;
    ctx.globalAlpha = alpha * (0.35 + depth * 0.55);
    ctx.beginPath();
    ctx.arc(xx, y, r, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

/** falling peach petals or autumn leaves */
export function petals(
  ctx: CanvasRenderingContext2D,
  t: number,
  seed: number,
  count: number,
  opts: {
    x0?: number;
    x1?: number;
    y0?: number;
    y1?: number;
    color?: string;
    color2?: string;
    alpha?: number;
    fall?: number;
    wind?: number;
    size?: number;
    kind?: 'petal' | 'leaf';
  } = {},
): void {
  const {
    x0 = -100,
    x1 = 2020,
    y0 = -80,
    y1 = 1160,
    color = C.peachLight,
    color2 = C.peach,
    alpha = 0.85,
    fall = 70,
    wind = 40,
    size = 11,
    kind = 'petal',
  } = opts;
  ctx.save();
  for (let i = 0; i < count; i++) {
    const depth = 0.4 + rand(seed + 1, i * 5) * 0.9;
    const ph = rand(seed + 2, i * 5 + 1) * TAU;
    const sp = fall * (0.45 + depth * 0.8);
    const x = x0 + rand(seed + 3, i * 5 + 2) * (x1 - x0) + t * wind * depth + Math.sin(t * (0.55 + depth * 0.35) + ph) * 44 * depth;
    const yy = y0 + (((rand(seed + 4, i * 5 + 3) * (y1 - y0) + t * sp) % (y1 - y0)) + (y1 - y0)) % (y1 - y0);
    const r = size * (0.55 + depth * 0.75);
    const rot = t * (0.5 + depth * 0.7) * (i % 2 ? 1 : -1) + ph;
    const flip = 0.45 + 0.55 * Math.abs(Math.sin(t * (0.9 + depth) + ph));
    ctx.save();
    ctx.translate(x, yy);
    ctx.rotate(rot);
    ctx.scale(1, flip);
    ctx.globalAlpha = alpha * (0.5 + depth * 0.45);
    ctx.fillStyle = i % 3 === 0 ? color2 : color;
    ctx.beginPath();
    if (kind === 'petal') {
      ctx.moveTo(-r, 0);
      ctx.bezierCurveTo(-r * 0.5, -r * 0.72, r * 0.45, -r * 0.8, r, 0);
      ctx.bezierCurveTo(r * 0.4, r * 0.6, -r * 0.55, r * 0.55, -r, 0);
    } else {
      ctx.moveTo(-r * 1.25, 0);
      ctx.quadraticCurveTo(-r * 0.2, -r * 0.7, r * 1.3, -r * 0.05);
      ctx.quadraticCurveTo(r * 0.1, r * 0.62, -r * 1.25, 0);
    }
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

/** wind streaks across the screen */
export function windLines(
  ctx: CanvasRenderingContext2D,
  t: number,
  seed: number,
  count: number,
  opts: { color?: string; alpha?: number; speed?: number; width?: number; y0?: number; y1?: number; dir?: 1 | -1 } = {},
): void {
  const { color = '#f1e8d7', alpha = 0.35, speed = 900, width = 2.4, y0 = 80, y1 = 1000, dir = 1 } = opts;
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const y = lerp(y0, y1, rand(seed + 1, i * 4));
    const len = 180 + rand(seed + 2, i * 4 + 1) * 560;
    const sp = speed * (0.45 + rand(seed + 3, i * 4 + 2) * 0.9);
    const gap = 2300;
    const offset = rand(seed + 4, i * 4 + 3) * gap;
    const x = ((t * sp + offset) % gap) - 300;
    const px = dir === 1 ? x : 1920 - x - len;
    const bend = (rand(seed + 5, i) - 0.5) * 60;
    ctx.strokeStyle = rgba(color, alpha * (0.4 + rand(seed + 6, i) * 0.6));
    ctx.lineWidth = width * (0.5 + rand(seed + 7, i));
    ctx.beginPath();
    ctx.moveTo(px, y);
    ctx.bezierCurveTo(px + len * 0.35, y - bend, px + len * 0.62, y + bend, px + len, y + bend * 0.25);
    ctx.stroke();
  }
  ctx.restore();
}

/** radiating light rays */
export function rays(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  count: number,
  color: string,
  alpha: number,
  t = 0,
  speed = 0.1,
  seed = 1,
  spread = 0.42,
): void {
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < count; i++) {
    const base = (i / count) * TAU + t * speed + rand(seed, i) * 0.3;
    const w = (0.02 + rand(seed + 3, i) * 0.075) * (spread / 0.42);
    const len = r * (0.55 + rand(seed + 5, i) * 0.55);
    const a = alpha * (0.25 + 0.75 * rand(seed + 7, i)) * (0.78 + 0.22 * Math.sin(t * 0.8 + i));
    const g = ctx.createLinearGradient(cx, cy, cx + Math.cos(base) * len, cy + Math.sin(base) * len);
    g.addColorStop(0, rgba(color, a));
    g.addColorStop(0.5, rgba(color, a * 0.42));
    g.addColorStop(1, rgba(color, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(base - w) * len, cy + Math.sin(base - w) * len);
    ctx.lineTo(cx + Math.cos(base + w) * len, cy + Math.sin(base + w) * len);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/** soft rotating conic-style light wedges behind a figure */
export function halo(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  color: string,
  alpha = 0.5,
  t = 0,
  ring = true,
): void {
  glow(ctx, cx, cy, r * 1.35, color, alpha * 0.7);
  if (ring) {
    ctx.save();
    ctx.strokeStyle = rgba(color, alpha);
    ctx.lineWidth = Math.max(1.5, r * 0.012);
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.73, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = rgba(color, alpha * 0.4);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.8 + Math.sin(t * 1.2) * 4, 0, TAU);
    ctx.stroke();
    ctx.restore();
  }
}

/** rough ink blob */
export function inkBlob(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
  alpha = 0.85,
  seed = 1,
  lobes = 9,
): void {
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i <= 72; i++) {
    const a = (i / 72) * TAU;
    const rr = r * (0.78 + 0.22 * noise1(i * 0.11 + seed * 9.1, seed) + 0.12 * Math.sin(a * lobes + seed));
    const px = x + Math.cos(a) * rr;
    const py = y + Math.sin(a) * rr * 0.86;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** small ink splashes around a point */
export function inkSplatter(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
  alpha = 0.7,
  seed = 2,
  count = 18,
): void {
  ctx.save();
  ctx.fillStyle = color;
  for (let i = 0; i < count; i++) {
    const a = rand(seed, i * 3) * TAU;
    const d = r * (0.45 + rand(seed + 1, i * 3 + 1) * 1.3);
    const rr = r * (0.015 + rand(seed + 2, i * 3 + 2) ** 2 * 0.11);
    ctx.globalAlpha = alpha * (0.35 + rand(seed + 4, i) * 0.65);
    ctx.beginPath();
    ctx.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, rr, rr * (0.65 + rand(seed + 8, i) * 0.6), a, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

/** tapered dry-brush stroke between two points */
export function brushStroke(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  width: number,
  color: string,
  alpha = 0.8,
  seed = 1,
  bend = 0,
): void {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const mx = (x1 + x2) / 2 + nx * bend;
  const my = (y1 + y2) / 2 + ny * bend;
  ctx.save();
  ctx.globalAlpha *= alpha;
  for (let pass = 0; pass < 3; pass++) {
    const w = width * (1 - pass * 0.28);
    ctx.fillStyle = color;
    ctx.globalAlpha = alpha * (0.78 - pass * 0.18);
    ctx.beginPath();
    const n = 14;
    // top edge
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const taper = Math.sin(Math.PI * clamp(t * 0.94 + 0.03)) ** 0.45;
      const off = (noise1(t * 7 + pass * 9 + seed, seed + pass) - 0.5) * w * 0.4;
      const px = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2 + nx * off;
      const py = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * my + t * t * y2 + ny * off;
      const hw = (w * taper) / 2;
      if (i === 0) ctx.moveTo(px + nx * hw, py + ny * hw);
      else ctx.lineTo(px + nx * hw, py + ny * hw);
    }
    for (let i = n; i >= 0; i--) {
      const t = i / n;
      const taper = Math.sin(Math.PI * clamp(t * 0.94 + 0.03)) ** 0.45;
      const off = (noise1(t * 7 + pass * 9 + seed + 3, seed + pass + 1) - 0.5) * w * 0.4;
      const px = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2 + nx * off;
      const py = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * my + t * t * y2 + ny * off;
      const hw = (w * taper) / 2;
      ctx.lineTo(px - nx * hw, py - ny * hw);
    }
    ctx.closePath();
    ctx.fill();
  }
  // dry bristle lines
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(0.8, width * 0.035);
  for (let k = 0; k < 4; k++) {
    ctx.globalAlpha = alpha * 0.35;
    ctx.beginPath();
    const o = (rand(seed + 40, k) - 0.5) * width * 0.7;
    ctx.moveTo(x1 + nx * o, y1 + ny * o);
    ctx.quadraticCurveTo(mx + nx * o, my + ny * o, x2 + nx * o * 0.4, y2 + ny * o * 0.4);
    ctx.stroke();
  }
  ctx.restore();
}

/** draw text with optional spacing (manual per-char for precise tracking) */
export function tracked(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  spacing: number,
  opts: {
    align?: 'left' | 'center' | 'right';
    fill?: string | CanvasGradient;
    stroke?: string;
    lineWidth?: number;
    alpha?: number;
    charDraw?: (ch: string, cx: number, cy: number, i: number, width: number) => void;
  } = {},
): number {
  const chars = Array.from(text);
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const total = widths.reduce((a, b) => a + b, 0) + spacing * Math.max(0, chars.length - 1);
  let cur = x;
  if (opts.align === 'center') cur = x - total / 2;
  else if (opts.align === 'right') cur = x - total;
  ctx.save();
  if (opts.alpha !== undefined) ctx.globalAlpha *= opts.alpha;
  const prevAlign = ctx.textAlign;
  ctx.textAlign = 'center';
  for (let i = 0; i < chars.length; i++) {
    const w = widths[i];
    const cx = cur + w / 2;
    if (opts.charDraw) {
      opts.charDraw(chars[i], cx, y, i, w);
    } else {
      if (opts.fill !== undefined) ctx.fillStyle = opts.fill;
      ctx.fillText(chars[i], cx, y);
      if (opts.stroke) {
        ctx.strokeStyle = opts.stroke;
        ctx.lineWidth = opts.lineWidth ?? 1;
        ctx.strokeText(chars[i], cx, y);
      }
    }
    cur += w + spacing;
  }
  ctx.textAlign = prevAlign;
  ctx.restore();
  return total;
}

export function verticalText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  size: number,
  gap: number,
  fill: string | CanvasGradient,
  opts: { font?: string; alpha?: number; stroke?: string; lineWidth?: number } = {},
): void {
  ctx.save();
  ctx.font = opts.font ?? font(size, 700, FONT.serif);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = fill;
  if (opts.alpha !== undefined) ctx.globalAlpha *= opts.alpha;
  Array.from(text).forEach((ch, i) => {
    const cy = y + i * (size + gap);
    if (opts.stroke) {
      ctx.strokeStyle = opts.stroke;
      ctx.lineWidth = opts.lineWidth ?? 2;
      ctx.strokeText(ch, x, cy);
    }
    ctx.fillText(ch, x, cy);
  });
  ctx.restore();
}

/** rough seal stamp; supports 1–4 chars stacked vertically */
export function sealStamp(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  text: string,
  opts: {
    color?: string;
    textColor?: string;
    rot?: number;
    alpha?: number;
    rough?: number;
    seed?: number;
    square?: boolean;
    family?: string;
    fontScale?: number;
  } = {},
): void {
  const {
    color = C.vermilion,
    textColor = '#f8ead0',
    rot = 0,
    alpha = 1,
    seed = 3,
    family = FONT.serif,
    fontScale = 0.64,
  } = opts;
  const chars = Array.from(text);
  const cols = chars.length > 2 ? 2 : 1;
  const rows = Math.ceil(chars.length / cols);
  const w = cols === 2 ? size : size;
  const h = rows >= 3 ? size * 1.35 : size;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = color;
  // rough-edged rounded square by layering slightly offset rectangles
  ctx.beginPath();
  const r = size * 0.06;
  ctx.roundRect(-w / 2, -h / 2, w, h, r);
  ctx.fill();
  ctx.strokeStyle = rgba(textColor, 0.62);
  ctx.lineWidth = Math.max(1.5, size * 0.03);
  ctx.strokeRect(-w / 2 + size * 0.075, -h / 2 + size * 0.075, w - size * 0.15, h - size * 0.15);
  // worn edges / holes
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let i = 0; i < 22; i++) {
    const px = (rand(seed, i * 3) - 0.5) * w;
    const py = (rand(seed + 1, i * 3 + 1) - 0.5) * h;
    const edge = Math.max(Math.abs(px) / (w / 2), Math.abs(py) / (h / 2));
    if (edge > 0.78) {
      ctx.beginPath();
      ctx.arc(px, py, size * (0.012 + rand(seed + 2, i) * 0.035), 0, TAU);
      ctx.fill();
    }
  }
  // characters: traditional seal order right-to-left columns
  const fs = size * fontScale;
  ctx.font = font(fs, 800, family);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = textColor;
  if (cols === 1) {
    const step = (h - size * 0.25) / rows;
    chars.forEach((ch, i) => {
      ctx.fillText(ch, 0, -h / 2 + size * 0.13 + step * (i + 0.5) - step * 0.03);
    });
  } else {
    chars.forEach((ch, i) => {
      const col = Math.floor(i / rows);
      const row = i % rows;
      const cx = (col === 0 ? 1 : -1) * size * 0.215;
      const cy = -h / 2 + size * 0.68 * (row + 0.5) + (rows === 1 ? 0 : 0);
      ctx.fillText(ch, cx, cy);
    });
  }
  ctx.restore();
}

/** pointed ink mountains layered for parallax; baseline at bottom */
export function inkMountains(
  ctx: CanvasRenderingContext2D,
  opts: {
    baseY: number;
    bottom?: number;
    x0?: number;
    x1?: number;
    layers?: Array<{
      height: number;
      color: string;
      alpha?: number;
      roughness?: number;
      peaks?: number;
      seed?: number;
      snowCap?: string;
      snowAlpha?: number;
    }>;
  },
): void {
  const { baseY, bottom = 1080, x0 = -40, x1 = 1960, layers = [] } = opts;
  layers.forEach((layer, li) => {
    const {
      height,
      color,
      alpha = 1,
      roughness = 0.55,
      peaks = 4,
      seed = 11 + li * 7,
      snowCap,
      snowAlpha = 0.55,
    } = layer;
    const step = 18;
    const pts: Array<[number, number]> = [];
    const peakCenters: number[] = [];
    for (let p = 0; p < peaks; p++) peakCenters.push(x0 + ((p + 0.35 + rand(seed + 31, p) * 0.3) / peaks) * (x1 - x0));
    for (let x = x0; x <= x1; x += step) {
      let h = 0.2 + 0.26 * noise1(x * 0.0023 + li * 7, seed) + roughness * 0.24 * noise1(x * 0.007 + li * 3, seed + 9);
      for (const pc of peakCenters) {
        const width = (x1 - x0) / peaks * (0.32 + rand(seed + 7, Math.round(pc)) * 0.22);
        const d = Math.abs(x - pc) / width;
        const peak = Math.max(0, 1 - d);
        h += Math.pow(peak, 1.35) * (0.62 + rand(seed + 13, Math.round(pc)) * 0.38);
      }
      h += roughness * 0.08 * Math.sin(x * 0.055 + seed);
      h = clamp(h, 0.08, 1.7);
      pts.push([x, baseY - height * h]);
    }
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x0, bottom);
    for (const [x, y] of pts) ctx.lineTo(x, y);
    ctx.lineTo(x1, bottom);
    ctx.closePath();
    ctx.fill();
    if (snowCap) {
      // snow along the top edge
      ctx.fillStyle = rgba(snowCap, snowAlpha);
      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const [x, y] = pts[i];
        const localH = baseY - y;
        const cap = clamp((localH - height * 0.56) / (height * 0.42)) * 34 + 3;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
        if (i === pts.length - 1) {
          for (let j = pts.length - 1; j >= 0; j--) {
            const [xx, yy] = pts[j];
            const lh = baseY - yy;
            const cc = clamp((lh - height * 0.56) / (height * 0.42)) * 34 + 3;
            ctx.lineTo(xx, yy + cc * (0.7 + 0.3 * noise1(xx * 0.07, seed)));
          }
        }
      }
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  });
}

/** rolling sand dunes */
export function dunes(
  ctx: CanvasRenderingContext2D,
  layers: Array<{
    y: number;
    amp: number;
    freq: number;
    phase: number;
    color: string | CanvasGradient;
    alpha?: number;
    bottom?: number;
  }>,
  x0 = 0,
  x1 = 1920,
): void {
  for (const l of layers) {
    ctx.save();
    ctx.globalAlpha *= l.alpha ?? 1;
    ctx.fillStyle = l.color;
    ctx.beginPath();
    ctx.moveTo(x0, l.bottom ?? 1080);
    for (let x = x0; x <= x1; x += 12) {
      const y =
        l.y +
        Math.sin(x * l.freq + l.phase) * l.amp +
        Math.sin(x * l.freq * 2.7 + l.phase * 1.8) * l.amp * 0.28 +
        Math.sin(x * l.freq * 0.45 + l.phase * 0.6) * l.amp * 0.5;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(x1, l.bottom ?? 1080);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

/** flame silhouette with wobble */
export function flame(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  t: number,
  seed = 1,
  colors: [string, string] = [C.goldBright, C.ember],
  alpha = 1,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha *= alpha;
  const fc = 1 + Math.sin(t * 15 + seed * 3) * 0.08;
  const hs = 1 + Math.sin(t * 11.3 + seed) * 0.12;
  ctx.fillStyle = radial(ctx, 0, -s * 0.3, 0, 0, -s * 0.3, s * 2.8, [
    [0, rgba(colors[1], 0.36)],
    [0.5, rgba(colors[1], 0.12)],
    [1, rgba(colors[1], 0)],
  ]);
  ctx.beginPath();
  ctx.arc(0, -s * 0.25, s * 2.6, 0, TAU);
  ctx.fill();
  // outer
  ctx.fillStyle = colors[1];
  ctx.beginPath();
  ctx.moveTo(-s * 0.3, 0);
  ctx.bezierCurveTo(-s * 0.55 * fc, -s * 0.4, -s * 0.1, -s * 0.72 * hs, s * 0.08 * fc, -s * 1.18 * hs);
  ctx.bezierCurveTo(s * 0.1, -s * 0.78, s * 0.52 * fc, -s * 0.55, s * 0.3, 0);
  ctx.closePath();
  ctx.fill();
  // inner
  ctx.fillStyle = colors[0];
  ctx.beginPath();
  ctx.moveTo(-s * 0.17, 0);
  ctx.bezierCurveTo(-s * 0.3 * fc, -s * 0.25, -s * 0.02, -s * 0.48 * hs, s * 0.05, -s * 0.77 * hs);
  ctx.bezierCurveTo(s * 0.1, -s * 0.45, s * 0.28 * fc, -s * 0.3, s * 0.17, 0);
  ctx.closePath();
  ctx.fill();
  // core
  ctx.fillStyle = rgba('#fff3cd', 0.8);
  ctx.beginPath();
  ctx.ellipse(0, -s * 0.1, s * 0.09, s * 0.2, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
}

/** concentric water ripples */
export function ripples(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  t: number,
  color: string,
  alpha = 0.45,
  count = 5,
  speed = 0.4,
  squash = 0.32,
): void {
  ctx.save();
  for (let i = 0; i < count; i++) {
    const p = (t * speed + i / count) % 1;
    const r = rx * (0.18 + p * 0.82);
    const a = alpha * (1 - p) * Math.min(1, p * 6);
    ctx.strokeStyle = rgba(color, a);
    ctx.lineWidth = 1.5 + (1 - p) * 1.6;
    ctx.beginPath();
    ctx.ellipse(cx, cy, r, r * squash, 0, 0, TAU);
    ctx.stroke();
  }
  ctx.restore();
}

/** simple white eagle (or dark silhouette) with subtle wing flap.
 *  x,y is the body center; span is roughly `s` pixels. */
export function eagle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  opts: {
    color?: string;
    alpha?: number;
    rot?: number;
    flap?: number; // phase in radians
    shade?: string;
    glow?: string;
    glowAlpha?: number;
    flip?: boolean;
  } = {},
): void {
  const {
    color = '#f6f2e9',
    alpha = 1,
    rot = 0,
    flap = 0,
    shade = 'rgba(110,140,170,0.28)',
    glow: glowColor = '#cfe5ff',
    glowAlpha = 0.35,
    flip = false,
  } = opts;
  const fl = Math.sin(flap);
  const fl2 = Math.cos(flap * 0.9 + 0.5);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  if (flip) ctx.scale(-1, 1);
  ctx.scale(s / 100, s / 100);
  ctx.globalAlpha *= alpha;
  if (glowAlpha > 0) {
    const g = ctx.createRadialGradient(0, -6, 4, 0, -6, 115);
    g.addColorStop(0, rgba(glowColor, glowAlpha * 0.55));
    g.addColorStop(0.55, rgba(glowColor, glowAlpha * 0.18));
    g.addColorStop(1, rgba(glowColor, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, -6, 118, 0, TAU);
    ctx.fill();
  }

  const tipL = -44 - fl * 10;
  const tipR = -42 + fl2 * 8;
  const bendL = -15 - fl * 14;
  const bendR = -12 + fl2 * 10;

  // far wing (right) — slight shadow tone
  ctx.fillStyle = shade;
  ctx.beginPath();
  ctx.moveTo(3, -2);
  ctx.bezierCurveTo(16, -13, 28, bendR - 10, 54, tipR + 2);
  ctx.bezierCurveTo(44, tipR + 11, 30, bendR - 1, 17, 5);
  ctx.bezierCurveTo(10, 8, 6, 6, 3, 3);
  ctx.closePath();
  ctx.fill();

  // left wing (near) — main
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-4, -3);
  ctx.bezierCurveTo(-16, bendL - 8, -31, bendL - 12, -54, tipL + 4);
  ctx.bezierCurveTo(-47, tipL + 13, -36, bendL + 3, -27, 2);
  ctx.bezierCurveTo(-19, 7, -10, 8, -3, 4);
  ctx.closePath();
  ctx.fill();
  // feather notches on left wing
  ctx.fillStyle = shade;
  ctx.beginPath();
  ctx.moveTo(-47, tipL + 11);
  ctx.quadraticCurveTo(-38, tipL + 17, -37, tipL + 15);
  ctx.quadraticCurveTo(-44, tipL + 16, -47, tipL + 11);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-36, bendL + 6);
  ctx.quadraticCurveTo(-28, bendL + 10, -26, 2);
  ctx.quadraticCurveTo(-31, 4, -36, bendL + 6);
  ctx.fill();

  // right wing main fill
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(4, -4);
  ctx.bezierCurveTo(17, -14, 31, bendR - 10, 55, tipR + 1);
  ctx.bezierCurveTo(47, tipR + 10, 33, bendR - 2, 20, 3);
  ctx.bezierCurveTo(12, 6, 8, 5, 4, 2);
  ctx.closePath();
  ctx.fill();

  // tail
  ctx.beginPath();
  ctx.moveTo(-7, 2);
  ctx.lineTo(-27, 13);
  ctx.lineTo(-22, 18);
  ctx.lineTo(-14, 14);
  ctx.lineTo(-11, 19);
  ctx.lineTo(-3, 8);
  ctx.closePath();
  ctx.fill();

  // body
  ctx.beginPath();
  ctx.moveTo(-12, 4);
  ctx.bezierCurveTo(-7, -7, 5, -9, 13, -5);
  ctx.bezierCurveTo(18, -3, 18, 3, 12, 6);
  ctx.bezierCurveTo(4, 10, -6, 9, -12, 4);
  ctx.closePath();
  ctx.fill();

  // head + beak
  ctx.beginPath();
  ctx.ellipse(16, -5.5, 7.2, 5.2, -0.15, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(21, -6.5);
  ctx.quadraticCurveTo(29, -5, 31, -2.5);
  ctx.quadraticCurveTo(25, -2.2, 21, -2.8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** small feather */
export function feather(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  len: number,
  rot: number,
  color: string,
  alpha = 0.9,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-len / 2, 0);
  ctx.bezierCurveTo(-len * 0.25, -len * 0.22, len * 0.25, -len * 0.2, len / 2, 0);
  ctx.bezierCurveTo(len * 0.2, len * 0.14, -len * 0.2, len * 0.16, -len / 2, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = rgba('#25303a', 0.35);
  ctx.lineWidth = Math.max(1, len * 0.025);
  ctx.beginPath();
  ctx.moveTo(-len / 2, 0);
  ctx.lineTo(len / 2, 0);
  ctx.stroke();
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo((i / 5) * len * 0.62, 0);
    ctx.lineTo((i / 5) * len * 0.62 + len * 0.12, -len * 0.11);
    ctx.stroke();
  }
  ctx.restore();
}

/** Draw a row/group of people silhouettes, used as crowds, soldiers, banquet guests.
 *  Origin baseline yBase; figures stand upward. */
export function crowd(
  ctx: CanvasRenderingContext2D,
  opts: {
    x0: number;
    x1: number;
    yBase: number;
    count: number;
    seed?: number;
    color?: string;
    alpha?: number;
    minH?: number;
    maxH?: number;
    t?: number;
    bob?: number;
    arms?: number; // 0..1 chance of raised arms
    hats?: number; // 0..1 chance of conical hats
    spears?: number; // 0..1 chance of spear/banner
    lanterns?: number;
    lanternColor?: string;
    bow?: number; // bowing lean
    rim?: string;
    rimAlpha?: number;
    headGap?: number;
  },
): void {
  const {
    x0,
    x1,
    yBase,
    count,
    seed = 7,
    color = '#0a0c10',
    alpha = 1,
    minH = 80,
    maxH = 150,
    t = 0,
    bob = 2,
    arms = 0,
    hats = 0,
    spears = 0,
    lanterns = 0,
    lanternColor = C.goldBright,
    bow = 0,
    rim,
    rimAlpha = 0,
  } = opts;
  ctx.save();
  for (let i = 0; i < count; i++) {
    const r1 = rand(seed, i * 11);
    const r2 = rand(seed + 3, i * 11 + 1);
    const r3 = rand(seed + 5, i * 11 + 2);
    const x = lerp(x0, x1, (i + 0.25 + r1 * 0.5) / count) + (r2 - 0.5) * ((x1 - x0) / count) * 0.4;
    const h = lerp(minH, maxH, r2 ** 0.8);
    const w = h * (0.3 + r3 * 0.12);
    const bobY = Math.sin(t * (1.6 + r3 * 1.8) + r1 * 9) * bob;
    const lean = (r3 - 0.5) * 0.13 + bow * (0.25 + r3 * 0.25);
    ctx.save();
    ctx.translate(x, yBase + bobY);
    ctx.rotate(lean * 0.75);
    ctx.fillStyle = color;
    ctx.globalAlpha = alpha;
    // torso / robe shape
    ctx.beginPath();
    ctx.moveTo(-w * 0.62, 0);
    ctx.quadraticCurveTo(-w * 0.68, -h * 0.52, -w * 0.42, -h * 0.7);
    ctx.quadraticCurveTo(0, -h * 0.8, w * 0.42, -h * 0.7);
    ctx.quadraticCurveTo(w * 0.68, -h * 0.52, w * 0.62, 0);
    ctx.closePath();
    ctx.fill();
    // head
    const hx = 0;
    const hy = -h * 0.83;
    const hr = h * 0.105;
    ctx.beginPath();
    ctx.arc(hx, hy, hr, 0, TAU);
    ctx.fill();
    // neck / hair
    if (r1 > 0.35) {
      ctx.beginPath();
      ctx.arc(hx - hr * 0.3, hy - hr * 0.65, hr * 0.48, 0, TAU);
      ctx.fill();
    }
    // hat
    if (r3 < hats) {
      ctx.beginPath();
      ctx.moveTo(-hr * 2.4, hy - hr * 0.45);
      ctx.quadraticCurveTo(0, hy - hr * 2.15, hr * 2.4, hy - hr * 0.45);
      ctx.quadraticCurveTo(0, hy - hr * 0.15, -hr * 2.4, hy - hr * 0.45);
      ctx.closePath();
      ctx.fill();
    }
    // raised arms
    if (r1 < arms) {
      const side = i % 2 === 0 ? 1 : -1;
      const armH = h * (0.35 + r2 * 0.24);
      ctx.strokeStyle = color;
      ctx.lineWidth = w * 0.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(side * w * 0.42, -h * 0.61);
      ctx.quadraticCurveTo(side * w * 0.72, -h * 0.8, side * (w * 0.35 + armH * 0.22), -h * 0.68 - armH);
      ctx.stroke();
      // small hand
      ctx.beginPath();
      ctx.arc(side * (w * 0.35 + armH * 0.22), -h * 0.68 - armH, w * 0.1, 0, TAU);
      ctx.fill();
    }
    // spear / pole
    if (r2 < spears) {
      const sx = w * 0.42;
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(2, w * 0.055);
      ctx.beginPath();
      ctx.moveTo(sx, h * 0.02);
      ctx.lineTo(sx + (r1 - 0.5) * 14, -h * 2.3);
      ctx.stroke();
      // spearhead triangle
      ctx.beginPath();
      ctx.moveTo(sx + (r1 - 0.5) * 14 - 6, -h * 2.28);
      ctx.lineTo(sx + (r1 - 0.5) * 14, -h * 2.5);
      ctx.lineTo(sx + (r1 - 0.5) * 14 + 6, -h * 2.28);
      ctx.closePath();
      ctx.fill();
    }
    // lantern hanging from pole
    if (r3 > 1 - lanterns) {
      const lx = -w * 0.5 - h * 0.15;
      const ly = -h * 0.85 - h * 0.25 + Math.sin(t * 2 + i) * 3;
      ctx.strokeStyle = rgba(color, 0.9);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-w * 0.42, -h * 0.62);
      ctx.lineTo(lx, -h * 1.25);
      ctx.lineTo(lx, ly - h * 0.07);
      ctx.stroke();
      glow(ctx, lx, ly, h * 0.38, lanternColor, 0.5);
      ctx.fillStyle = lanternColor;
      ctx.beginPath();
      ctx.ellipse(lx, ly, h * 0.07, h * 0.095, 0, 0, TAU);
      ctx.fill();
    }
    if (rim) {
      ctx.globalAlpha = alpha * rimAlpha;
      ctx.strokeStyle = rim;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(hx, hy, hr, -2.5, -0.7);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-w * 0.42, -h * 0.7);
      ctx.quadraticCurveTo(0, -h * 0.8, w * 0.42, -h * 0.7);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}

/** stylized cloud band / auspicious cloud */
export function cloudBand(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  alpha = 0.3,
  seed = 3,
): void {
  // Soft, painterly cloud bank: overlapping radial-gradient puffs with no hard edges.
  ctx.save();
  const n = 9;
  for (let i = 0; i < n; i++) {
    const p = i / (n - 1);
    const env = Math.sin(Math.PI * clamp(p * 0.9 + 0.08));
    const cx = x + p * w + (rand(seed + 5, i) - 0.5) * w * 0.08;
    const cy = y + Math.sin(i * 1.4 + seed) * h * 0.12 + (rand(seed + 6, i) - 0.5) * h * 0.16;
    const rx = (w / n) * (1.9 + rand(seed + 1, i) * 1.1) * (0.65 + env * 0.5);
    const ry = h * (0.34 + rand(seed + 2, i) * 0.28) * (0.6 + env * 0.5);
    const a = alpha * (0.34 + rand(seed + 3, i) * 0.48) * (0.55 + env * 0.45);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    g.addColorStop(0, rgba(color, a));
    g.addColorStop(0.46, rgba(color, a * 0.58));
    g.addColorStop(0.78, rgba(color, a * 0.2));
    g.addColorStop(1, rgba(color, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

/** paper scroll unrolled (for edicts, legends) */
export function scroll(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  opts: { paper?: string; edge?: string; roller?: string; open?: number; alpha?: number; rot?: number } = {},
): void {
  const { paper = C.paper, edge = C.goldDark, roller = C.gold, open = 1, alpha = 1, rot = 0 } = opts;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.globalAlpha *= alpha;
  const ow = w;
  const oh = h * clamp(open);
  // drop shadow
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(-ow / 2 + 10, -oh / 2 + 14, ow, oh);
  // paper
  ctx.fillStyle = linear(ctx, -ow / 2, 0, ow / 2, 0, [
    [0, rgba(edge, 0.35)],
    [0.06, paper],
    [0.5, paper],
    [0.94, paper],
    [1, rgba(edge, 0.35)],
  ]);
  ctx.fillRect(-ow / 2, -oh / 2, ow, oh);
  // top & bottom rollers
  ctx.fillStyle = roller;
  ctx.beginPath();
  ctx.roundRect(-ow / 2 - 18, -oh / 2 - 12, ow + 36, 20, 9);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(-ow / 2 - 18, oh / 2 - 8, ow + 36, 20, 9);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.fillRect(-ow / 2 - 12, -oh / 2 - 8, ow + 24, 4);
  ctx.fillRect(-ow / 2 - 12, oh / 2 - 4, ow + 24, 4);
  // rollers ends
  ctx.fillStyle = C.vermilion;
  ctx.beginPath();
  ctx.arc(-ow / 2 - 20, -oh / 2 - 2, 13, 0, TAU);
  ctx.arc(ow / 2 + 20, -oh / 2 - 2, 13, 0, TAU);
  ctx.arc(-ow / 2 - 20, oh / 2 + 2, 13, 0, TAU);
  ctx.arc(ow / 2 + 20, oh / 2 + 2, 13, 0, TAU);
  ctx.fill();
  ctx.restore();
}

/** teahouse / palace-style tiled roof silhouette */
export function roof(
  ctx: CanvasRenderingContext2D,
  cx: number,
  y: number,
  w: number,
  h: number,
  color: string,
  opts: { ridge?: string; alpha?: number; curve?: number; tiles?: boolean } = {},
): void {
  const { ridge = color, alpha = 1, curve = 0.22, tiles = true } = opts;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx - w / 2, y);
  ctx.quadraticCurveTo(cx - w * 0.36, y - h * (0.28 + curve * 0.2), cx - w * 0.26, y - h * 0.62);
  ctx.quadraticCurveTo(cx - w * 0.12, y - h * 0.95, cx - w * 0.36, y - h * (1.02 + curve * 0.2));
  ctx.quadraticCurveTo(cx, y - h * 1.08, cx + w * 0.36, y - h * (1.02 + curve * 0.2));
  ctx.quadraticCurveTo(cx + w * 0.12, y - h * 0.95, cx + w * 0.26, y - h * 0.62);
  ctx.quadraticCurveTo(cx + w * 0.36, y - h * (0.28 + curve * 0.2), cx + w / 2, y);
  ctx.quadraticCurveTo(cx, y + h * 0.13, cx - w / 2, y);
  ctx.closePath();
  ctx.fill();
  // ridge line
  ctx.strokeStyle = ridge;
  ctx.lineWidth = Math.max(2, h * 0.055);
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.37, y - h * (1.03 + curve * 0.2));
  ctx.quadraticCurveTo(cx, y - h * 1.1, cx + w * 0.37, y - h * (1.03 + curve * 0.2));
  ctx.stroke();
  if (tiles) {
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = Math.max(1, h * 0.02);
    for (let i = -6; i <= 6; i++) {
      const x = cx + (i / 6.5) * w * 0.45;
      ctx.beginPath();
      ctx.moveTo(cx + (i / 6.5) * w * 0.2, y - h * 0.95);
      ctx.quadraticCurveTo(x * 0.98, y - h * 0.45, cx + (i / 6.5) * w * 0.52, y + h * 0.02);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/** simple Chinese lattice / window pattern for interiors */
export function latticeWindow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  bgColor: string,
  alpha = 0.9,
): void {
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = bgColor;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(3, Math.min(w, h) * 0.022);
  ctx.strokeRect(x, y, w, h);
  // inner grid
  const cols = 5;
  const rows = 5;
  for (let i = 1; i < cols; i++) {
    const xx = x + (i / cols) * w;
    ctx.beginPath();
    ctx.moveTo(xx, y);
    ctx.lineTo(xx, y + h);
    ctx.stroke();
  }
  for (let j = 1; j < rows; j++) {
    const yy = y + (j / rows) * h;
    ctx.beginPath();
    ctx.moveTo(x, yy);
    ctx.lineTo(x + w, yy);
    ctx.stroke();
  }
  // diamond center pattern
  const cx = x + w / 2;
  const cy = y + h / 2;
  const r = Math.min(w, h) * 0.3;
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx + r, cy);
  ctx.lineTo(cx, cy + r);
  ctx.lineTo(cx - r, cy);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

/** animated wind streak gusts for transitions */
export function gust(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  len: number,
  thickness: number,
  color: string,
  alpha = 0.5,
  seed = 1,
): void {
  ctx.save();
  ctx.lineCap = 'round';
  for (let k = 0; k < 5; k++) {
    const off = (rand(seed, k) - 0.5) * thickness * 3;
    ctx.strokeStyle = rgba(color, alpha * (0.3 + rand(seed + 3, k) * 0.6));
    ctx.lineWidth = Math.max(1, thickness * (0.25 + rand(seed + 7, k) * 0.65));
    ctx.beginPath();
    ctx.moveTo(x, y + off);
    ctx.bezierCurveTo(x + len * 0.3, y + off - thickness * 1.3, x + len * 0.65, y + off + thickness * 1.2, x + len, y + off * 0.3);
    ctx.stroke();
  }
  ctx.restore();
}

/** helper for quick color fill with alpha */
export function withAlpha(ctx: CanvasRenderingContext2D, alpha: number, fn: () => void): void {
  ctx.save();
  ctx.globalAlpha *= clamp(alpha);
  fn();
  ctx.restore();
}

/** pseudo-3D facing side detection (unused placeholder to keep helper file tree-shakeable) */
export const _hash = hash;
