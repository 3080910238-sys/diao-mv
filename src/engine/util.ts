export const TAU = Math.PI * 2;

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const invLerp = (a: number, b: number, v: number) => clamp((v - a) / (b - a || 1));
export const remap = (v: number, a: number, b: number, c: number, d: number) => lerp(c, d, invLerp(a, b, v));
export const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a || 1));
  return t * t * (3 - 2 * t);
};

export const ease = {
  linear: (t: number) => t,
  inQuad: (t: number) => t * t,
  outQuad: (t: number) => 1 - (1 - t) * (1 - t),
  inOutQuad: (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
  inCubic: (t: number) => t * t * t,
  outCubic: (t: number) => 1 - Math.pow(1 - t, 3),
  inOutCubic: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  outQuart: (t: number) => 1 - Math.pow(1 - t, 4),
  outQuint: (t: number) => 1 - Math.pow(1 - t, 5),
  inOutSine: (t: number) => -(Math.cos(Math.PI * t) - 1) / 2,
  outExpo: (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)),
  outBack: (t: number) => {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  },
  outElastic: (t: number) => {
    if (t === 0 || t === 1) return t;
    const c4 = (2 * Math.PI) / 3;
    return Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1;
  },
};

/** Smooth 0→1→0 envelope for something active between a and b. */
export function envelope(t: number, a: number, b: number, fadeIn = 0.3, fadeOut = 0.3): number {
  if (t <= a || t >= b) return 0;
  return Math.min(smoothstep(a, a + fadeIn, t), 1 - smoothstep(b - fadeOut, b, t));
}

/** Progress of a window [start, start+dur], clamped. */
export function prog(t: number, start: number, dur: number): number {
  return clamp((t - start) / dur);
}

/** 0→1 quick rise, then slow decay pulse that starts at `start`. */
export function kick(t: number, start: number, attack = 0.06, decay = 0.6): number {
  if (t < start) return 0;
  const x = (t - start) / (attack + decay);
  if (x >= 1) return 0;
  if (t - start < attack) return (t - start) / attack;
  return 1 - ease.outCubic((t - start - attack) / decay);
}

/** deterministic 32-bit hash */
export function hash(n: number): number {
  let x = (n | 0) + 0x9e3779b9;
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
  x ^= x >>> 16;
  return (x >>> 0) / 4294967296;
}

export function hash2(a: number, b: number): number {
  return hash((a | 0) * 374761393 + (b | 0) * 668265263);
}

/** seeded PRNG */
export function rng(seed: number): () => number {
  let s = (seed | 0) || 1;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function rand(seed: number, i: number): number {
  return hash(seed * 7919 + i * 104729 + 17);
}

/** random in [a,b) */
export function randRange(seed: number, i: number, a: number, b: number): number {
  return a + (b - a) * rand(seed, i);
}

/** signed random in [-1,1] */
export function srand(seed: number, i: number): number {
  return rand(seed, i) * 2 - 1;
}

export function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const n = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const num = parseInt(n, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function rgba(hex: string, a: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r},${g},${b},${clamp(a)})`;
}

export function mixHex(a: string, b: string, t: number): string {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  const c = A.map((v, i) => Math.round(lerp(v, B[i], clamp(t))));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

/** 1D smooth value noise (deterministic) */
export function noise1(x: number, seed = 1): number {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  return lerp(rand(seed, i), rand(seed, i + 1), u);
}

export function noise2(x: number, y: number, seed = 1): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = rand(seed, xi + yi * 57);
  const b = rand(seed, xi + 1 + yi * 57);
  const c = rand(seed, xi + (yi + 1) * 57);
  const d = rand(seed, xi + 1 + (yi + 1) * 57);
  return lerp(lerp(a, b, u), lerp(c, d, u), v);
}

/** Pseudo-random gentle 2D camera drift */
export function shake(t: number, seed: number, amp = 1): [number, number] {
  return [
    Math.sin(t * 11.3 + seed * 2.1) * amp + Math.sin(t * 23.7 + seed) * amp * 0.35,
    Math.cos(t * 13.7 + seed * 1.3) * amp + Math.sin(t * 19.1 + seed * 0.7) * amp * 0.35,
  ];
}

export function fmtTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  return `${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

/** Split Chinese text into characters for kinetic typography (keeps spaces). */
export function chars(text: string): string[] {
  return Array.from(text);
}
