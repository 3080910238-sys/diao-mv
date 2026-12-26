import type { Frame } from '../engine/frame';
import { clamp, ease, lerp, smoothstep, rgba, TAU, rand } from '../engine/util';
import { C, FONT, font, bottomShade, glow, inkSplatter } from './common';

export interface VerseSpec {
  y?: number;
  size?: number;
  align?: 'center' | 'left' | 'right';
  x?: number;
  color?: string;
  accentColor?: string;
  accents?: string[];
  weight?: number | string;
  scrim?: number;
  scrimColor?: string;
  lineGap?: number;
  shadow?: boolean;
  tracking?: number;
}

/** Per-screen verse typography specs. Indices are 0-based SRT indices. Hooks are handled separately. */
export const VERSE_SPECS: Record<number, VerseSpec> = {
  0: { accents: ['记事'] },
  1: { accents: ['无边的旷野'], accentColor: '#f2d8a4' },
  2: { accents: ['交觞宴请', '刀光剑影'], size: 54 },
  3: { accents: ['涟漪'], accentColor: '#bfe0f0' },
  4: { accents: ['母亲', '叹息'], accentColor: '#f3cc8d' },
  5: { accents: ['紧紧', '怀抱'], accentColor: '#f3cc8d' },
  6: { accents: ['天空蓝的深邃'], accentColor: '#bfe0f7', size: 58 },
  7: { accents: ['白雕'], accentColor: '#fbf6ea', size: 66, weight: 800 },
  8: { accents: ['全真弟子'] },
  9: { accents: ['宗派护佑'] },
  10: { accents: ['杨康'] },
  11: { accents: ['衣食无忧'] },
  12: { accents: ['五绝'], accentColor: '#f5d388', size: 58 },
  13: { accents: ['蜉蝣'], accentColor: '#d8cfbf', size: 58 },
  14: { accents: ['亦如此番'], accentColor: '#f5d388' },
  15: { accents: ['无欲无求'], accentColor: '#f5d388' },
  16: { accents: ['宝马', '江南'], accentColor: '#f4d48f', size: 55 },
  17: { accents: ['念的响亮'], accentColor: '#f5d48c', size: 54 },
  18: { accents: ['江湖', '浩渺'], accentColor: '#f1cf90', size: 55 },
  19: { accents: ['推杯换盏'], accentColor: '#e9c485', size: 52 },
  20: { accents: ['诏文', '九阴真经'], accentColor: '#f4d18a', size: 52 },
  21: { accents: ['一招和亲'], accentColor: '#ffb58e', size: 55 },
  22: { accents: ['落叶纷飞', '知音'], accentColor: '#f0bd7a', size: 54 },
  23: { accents: ['赤子之心'], accentColor: '#f5ca72', size: 62, weight: 800 },
  32: { accents: ['响木', '皆惊'], accentColor: '#f5d28c', size: 54 },
  33: { accents: ['五绝北侠'], accentColor: '#fff0c4', color: '#f3d697', size: 52, shadow: true },
  34: { accents: ['旷世奇才'], accentColor: '#fff3cc', color: '#f3d697', size: 54, shadow: true },
  35: { accents: ['苦笑', '斗笠'], accentColor: '#eec98a', size: 54 },
  36: { accents: ['大敌当前', '胡言乱语'], accentColor: '#f4a182', size: 52 },
  37: { accents: ['议论纷纷', '半句'], accentColor: '#e8c58d', size: 54 },
  38: { accents: ['奇遇', '衣钵'], accentColor: '#f1c97f', align: 'left', x: 128, y: 1002, size: 52, lineGap: 74 },
  39: { accents: ['此乃天命', '寻欢觅乐'], accentColor: '#f3cb7f', align: 'left', x: 128, y: 1002, size: 52, lineGap: 74 },
  40: { accents: ['光明', '红颜'], accentColor: '#eda8a2', size: 53 },
  41: { accents: ['败德辱行', '悔于从前'], accentColor: '#eda8a2', size: 54 },
  42: { accents: ['浮世名利', '金贼作父'], accentColor: '#f0ca82', size: 53 },
  43: { accents: ['穷途末路'], accentColor: '#ee9f8e', size: 54 },
  44: { accents: ['五绝', '降龙'], accentColor: '#f7d68c', size: 56 },
  45: { accents: ['白雕', '黄蓉'], accentColor: '#f9c6b7', size: 59, weight: 800, scrim: 0.62, scrimColor: '#0d2228' },
  46: { accents: ['旁门左道', '几分钟'], accentColor: '#f0cf92', size: 53 },
  47: { accents: ['名门世子', '几阵风'], accentColor: '#f3d18f', size: 55 },
};

function highlightMask(text: string, accents: string[] | undefined): boolean[] {
  const arr = Array.from(text);
  const mask = new Array(arr.length).fill(false);
  if (!accents) return mask;
  for (const acc of accents) {
    const a = Array.from(acc);
    if (!a.length) continue;
    for (let i = 0; i <= arr.length - a.length; i++) {
      let ok = true;
      for (let j = 0; j < a.length; j++) {
        if (arr[i + j] !== a[j]) {
          ok = false;
          break;
        }
      }
      if (ok) for (let j = 0; j < a.length; j++) mask[i + j] = true;
    }
  }
  return mask;
}

function drawVerseLine(
  ctx: CanvasRenderingContext2D,
  text: string,
  spec: VerseSpec,
  y: number,
  dt: number,
  dur: number,
  lineIndex: number,
  alphaAll: number,
  defaultSize: number,
): void {
  const baseSize = spec.size ?? defaultSize;
  const weight = spec.weight ?? 700;
  const family = FONT.serif;
  const color = spec.color ?? C.paper;
  const accent = spec.accentColor ?? C.goldBright;
  const track = spec.tracking ?? 0.05;
  const chars = Array.from(text);
  const mask = highlightMask(text, spec.accents);

  ctx.save();
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  // fit: measure once at base size
  ctx.font = font(baseSize, weight, family);
  const measure = (size: number) => {
    ctx.font = font(size, weight, family);
    return chars.reduce((sum, ch) => sum + (ch === ' ' ? size * 0.46 : ctx.measureText(ch).width), 0) + (chars.length - 1) * size * track;
  };
  let size = baseSize;
  const maxW = spec.align === 'center' || spec.align === undefined ? 1740 : 1620;
  const w0 = measure(size);
  if (w0 > maxW) size = size * (maxW / w0);
  const spacing = size * track;
  ctx.font = font(size, weight, family);
  const widths = chars.map((ch) => (ch === ' ' ? size * 0.46 : ctx.measureText(ch).width));
  const total = widths.reduce((a, b) => a + b, 0) + spacing * Math.max(0, chars.length - 1);
  const anchorX = spec.x ?? 960;
  let startX = anchorX - total / 2;
  if (spec.align === 'left') startX = anchorX;
  else if (spec.align === 'right') startX = anchorX - total;

  const stagger = 0.022;
  const appear = 0.34;
  const outStart = dur - 0.2;
  const fadeOut = 1 - smoothstep(outStart, dur, dt);
  const charBaseDelay = lineIndex * 0.08;

  // soft ink shadow for readability
  if (spec.shadow !== false) {
    ctx.shadowColor = 'rgba(0,0,0,0.62)';
    ctx.shadowBlur = size * 0.3;
    ctx.shadowOffsetY = Math.max(2, size * 0.055);
  }

  let cx = startX;
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const cw = widths[i];
    const delay = charBaseDelay + i * stagger;
    const p = clamp((dt - delay) / appear);
    const pe = ease.outCubic(p);
    const a = pe * alphaAll * fadeOut;
    if (a > 0.001 && ch !== ' ') {
      const dy = (1 - pe) * size * 0.26;
      ctx.globalAlpha = a;
      ctx.fillStyle = mask[i] ? accent : color;
      ctx.font = font(size, mask[i] ? Math.min(900, Number(weight) + 80 || 800) : weight, family);
      ctx.fillText(ch, cx, y + dy);
    }
    cx += cw + spacing;
  }
  ctx.restore();
}

/** Draw all non-hook lyrics active at time t (verse 1, verse 2). */
export function drawVerseLyrics(f: Frame, t: number): void {
  if (!f.captions) return;
  const ctx = f.ctx;
  const active = f.screens.find((s) => t >= s.start && t < s.end);
  if (!active) return;
  const idx = active.index;
  if (idx >= 24 && idx <= 31) return; // Hook 1 — drawn by scene
  if (idx >= 48) return; // Hook 2 / Hook 3 — drawn by scene
  const spec = VERSE_SPECS[idx] ?? {};
  const dur = active.end - active.start;
  const dt = t - active.start;
  const lines = active.lines;
  const lineGap = spec.lineGap ?? Math.round((spec.size ?? 56) * 1.35);
  const lastY = spec.y ?? 986;
  const align = spec.align ?? 'center';
  const x = spec.x ?? 960;
  const scrimStrength = spec.scrim ?? 0.86;
  const appear = smoothstep(0, 0.32, dt);
  const fadeOut = 1 - smoothstep(dur - 0.22, dur, dt);

  // scrim: custom ink-wash gradient anchored at the bottom
  ctx.save();
  const sc = spec.scrimColor ?? '#020406';
  const g = ctx.createLinearGradient(0, 660, 0, 1080);
  g.addColorStop(0, rgba(sc, 0));
  g.addColorStop(0.45, rgba(sc, 0.5 * scrimStrength * appear));
  g.addColorStop(1, rgba(sc, 0.94 * scrimStrength * appear));
  ctx.fillStyle = g;
  ctx.fillRect(0, 650, 1920, 430);
  // left-side shade for left aligned lines
  if (align === 'left') {
    const gl = ctx.createLinearGradient(0, 0, 900, 0);
    gl.addColorStop(0, rgba(sc, 0.62 * scrimStrength * appear));
    gl.addColorStop(0.6, rgba(sc, 0.26 * scrimStrength * appear));
    gl.addColorStop(1, rgba(sc, 0));
    ctx.fillStyle = gl;
    ctx.fillRect(0, 760, 900, 320);
  }
  ctx.restore();

  // small ornament before the line (a slim vermilion tick)
  if (lines.length === 1) {
    ctx.save();
    ctx.globalAlpha = 0.9 * fadeOut * smoothstep(0.05, 0.4, dt);
    const text = lines[0];
    const size = spec.size ?? 56;
    ctx.font = font(size, spec.weight ?? 700, FONT.serif);
    const chars = Array.from(text);
    const tw = chars.reduce((sum, ch) => sum + (ch === ' ' ? size * 0.46 : ctx.measureText(ch).width), 0) + (chars.length - 1) * size * 0.05;
    let ox = align === 'left' ? x + 8 : x - Math.min(tw, 1740) / 2;
    if (align === 'left') ox = x + 8;
    ctx.fillStyle = C.vermilionBright;
    ctx.fillRect(ox - 2, lastY + 16, 34, 3);
    ctx.fillStyle = rgba(C.gold, 0.65);
    ctx.fillRect(ox + 42, lastY + 16, 120, 1.5);
    ctx.restore();
  }

  ctx.save();
  if (lines.length === 1) {
    drawVerseLine(ctx, lines[0], { ...spec, x, align }, lastY, dt, dur, 0, 1, 56);
  } else {
    const firstY = lastY - lineGap;
    drawVerseLine(ctx, lines[0], { ...spec, x, align }, firstY, dt, dur, 0, 1, 55);
    drawVerseLine(ctx, lines[1], { ...spec, x, align }, lastY, dt, dur, 1, 1, 55);
  }
  ctx.restore();
}

// ============================================================================
// Hook kinetic typography
// ============================================================================

export interface HookState {
  pair: number;
  activeLine: 0 | 1;
  prefix: string;
  giant: string;
  second: string | null;
  lineStart: number;
  pairStart: number;
  screen: (typeof LYRICS)[number];
}

import { LYRICS } from '../data/lyrics';

/** Compute which Hook couplet is active. Works for Hook 1 (24..31), Hook 2 (48..55), Hook 3 (56..63). */
export function getHookState(t: number, startIdx: number, endIdx: number): HookState | null {
  if (t < LYRICS[startIdx].start || t >= LYRICS[endIdx].end) return null;
  let idx = startIdx;
  for (let i = startIdx; i <= endIdx; i++) {
    if (t >= LYRICS[i].start && t < LYRICS[i].end) {
      idx = i;
      break;
    }
    if (t >= LYRICS[endIdx].end) return null;
  }
  const pair = Math.floor((idx - startIdx) / 2);
  const base = startIdx + pair * 2;
  const sA = LYRICS[base];
  const sB = LYRICS[base + 1];
  const activeLine: 0 | 1 = t >= sB.start ? 1 : 0;
  const current = activeLine === 0 ? sA : sB;
  const isFinal = idx === 63 && activeLine === 1;
  const lineA = sA.lines[0] ?? '';
  let prefix: string;
  let giant: string;
  if (isFinal) {
    const full = sB.lines[0] ?? '便只對蒼穹出弓';
    prefix = full.slice(0, -1);
    giant = full.slice(-1);
  } else {
    giant = lineA.endsWith('俠') ? '俠' : lineA.slice(-1);
    prefix = lineA.slice(0, -1);
  }
  const second = activeLine === 1 && !isFinal ? (sB.lines[1] ?? sB.lines[0]) : null;
  return {
    pair,
    activeLine,
    prefix,
    giant,
    second,
    lineStart: current.start,
    pairStart: sA.start,
    screen: current,
  };
}

export interface GiantCharOpts {
  palette?: 'gold' | 'cream' | 'cracked';
  alpha?: number;
  scale?: number;
  glow?: number;
  rot?: number;
  cracks?: number; // 0..1
  reveal?: number; // 0..1 stamp animation
  t?: number;
  seed?: number;
}

/** Draw a huge typographic glyph (俠 / 弓). (x,y) is the glyph center. */
export function giantChar(
  ctx: CanvasRenderingContext2D,
  ch: string,
  x: number,
  y: number,
  size: number,
  opts: GiantCharOpts = {},
): void {
  const {
    palette = 'gold',
    alpha = 1,
    scale = 1,
    glow: glowAlpha = 0.55,
    rot = 0,
    cracks = 0,
    reveal = 1,
    t = 0,
    seed = 5,
  } = opts;
  if (alpha <= 0) return;
  const rv = clamp(reveal);
  const sc = scale * lerp(1.42, 1, ease.outCubic(rv));
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(sc, sc);
  ctx.globalAlpha *= alpha * clamp(rv * 2.4);
  ctx.font = font(size, 900, FONT.serif);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // glow
  if (glowAlpha > 0) {
    const gc = palette === 'cracked' ? '#f2c46f' : palette === 'cream' ? '#cfe5ff' : '#e9b85a';
    glow(ctx, 0, 0, size * 0.86, gc, glowAlpha * (0.76 + 0.1 * Math.sin(t * 2.1 + seed)), size * 0.05);
  }

  // shadow copy
  ctx.fillStyle = 'rgba(4,3,3,0.5)';
  ctx.fillText(ch, size * 0.032, size * 0.038);

  // stroke outline
  ctx.lineJoin = 'round';
  ctx.strokeStyle = palette === 'cream' ? 'rgba(20,40,70,0.42)' : 'rgba(48,22,8,0.65)';
  ctx.lineWidth = size * 0.02;
  ctx.strokeText(ch, 0, 0);

  // gradient fill
  let g: CanvasGradient;
  if (palette === 'cream') {
    g = ctx.createLinearGradient(0, -size * 0.5, 0, size * 0.5);
    g.addColorStop(0, '#fffaf0');
    g.addColorStop(0.45, '#efe2c8');
    g.addColorStop(1, '#b9c9d8');
  } else if (palette === 'cracked') {
    g = ctx.createLinearGradient(0, -size * 0.5, 0, size * 0.5);
    g.addColorStop(0, '#f9e7b3');
    g.addColorStop(0.36, '#e0aa4b');
    g.addColorStop(0.7, '#a46b25');
    g.addColorStop(1, '#6d431a');
  } else {
    g = ctx.createLinearGradient(0, -size * 0.5, 0, size * 0.5);
    g.addColorStop(0, '#fbe8b4');
    g.addColorStop(0.36, '#f0c35f');
    g.addColorStop(0.68, '#c68b31');
    g.addColorStop(1, '#8e5c22');
  }
  ctx.fillStyle = g;
  ctx.fillText(ch, 0, 0);

  // gold-leaf grain: a few short streaks clipped to glyph
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';
  ctx.restore();

  // highlight inner edge
  ctx.strokeStyle = 'rgba(255,243,209,0.28)';
  ctx.lineWidth = size * 0.006;
  ctx.strokeText(ch, -size * 0.004, -size * 0.005);

  // cracks
  if (cracks > 0.01) {
    ctx.save();
    ctx.strokeStyle = 'rgba(22,10,4,0.72)';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const branches = 7;
    const shown = Math.ceil(branches * clamp(cracks * 1.25));
    for (let b = 0; b < shown; b++) {
      let px = (rand(seed + 21, b) - 0.5) * size * 0.56;
      let py = (rand(seed + 22, b) - 0.5) * size * 0.56;
      ctx.lineWidth = Math.max(2, size * (0.012 - b * 0.0008));
      ctx.beginPath();
      ctx.moveTo(px, py);
      const segs = 5;
      for (let s = 0; s < segs; s++) {
        px += (rand(seed + 40 + b, s) - 0.5) * size * 0.17 + (b % 2 ? 1 : -1) * size * 0.03;
        py += (rand(seed + 70 + b, s) - 0.45) * size * 0.16;
        // keep cracks mostly inside glyph box
        px = clamp(px, -size * 0.42, size * 0.42);
        py = clamp(py, -size * 0.44, size * 0.44);
        ctx.lineTo(px, py);
      }
      ctx.stroke();
      // bright edge beside the crack
      ctx.strokeStyle = 'rgba(255,235,180,0.34)';
      ctx.lineWidth = Math.max(1, ctx.lineWidth * 0.45);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(22,10,4,0.72)';
    }
    ctx.restore();
  }
  ctx.restore();
}

export interface HookTextStyle {
  color?: string;
  accent?: string;
  x?: number;
  y?: number;
  size?: number;
  secondSize?: number;
  seal?: string;
  t?: number;
}

/** Draw the left-side Hook text block (prefix ending before 俠 + optional second line). */
export function hookWords(ctx: CanvasRenderingContext2D, state: HookState, t: number, style: HookTextStyle = {}): void {
  const {
    color = '#f9efdc',
    accent = '#f4d18c',
    x = 124,
    y = 430,
    size = 88,
    secondSize = 60,
    seal = '俠',
  } = style;
  const dtPair = t - state.pairStart;
  const dtLine = t - state.lineStart;
  const inPair = ease.outCubic(clamp(dtPair / 0.32));
  // when final line starts, the prefix changes; use a gentle line-based reveal
  ctx.save();
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  // small top ornament: seal + fine rule
  ctx.save();
  ctx.globalAlpha = 0.95 * inPair;
  ctx.fillStyle = C.vermilion;
  ctx.fillRect(x - 2, y - size * 1.62, 34, 34);
  ctx.fillStyle = '#f9ecd3';
  ctx.font = font(21, 800, FONT.serif);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(seal, x + 15, y - size * 1.62 + 18);
  ctx.strokeStyle = rgba(accent, 0.55);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x + 48, y - size * 1.62 + 17);
  ctx.lineTo(x + 48 + 220, y - size * 1.62 + 17);
  ctx.stroke();
  ctx.restore();

  // prefix characters with kinetic stamp-in
  const chars = Array.from(state.prefix);
  ctx.font = font(size, 700, FONT.serif);
  const spacing = size * 0.07;
  const widths = chars.map((c) => ctx.measureText(c).width);
  let cx = x;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const isPrefixNew = state.activeLine === 1 && state.giant === '弓'; // final line changes whole prefix
    const delay = isPrefixNew ? i * 0.035 : i * 0.04;
    const refTime = isPrefixNew ? state.lineStart : state.pairStart;
    const p = clamp((t - refTime - delay) / 0.3);
    const e = ease.outCubic(p);
    if (e > 0.001) {
      ctx.save();
      ctx.globalAlpha = e;
      const jitter = (1 - e) * 26 * (rand(i + 3, Math.floor(state.pairStart * 10)) - 0.5);
      // dark shadow
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.fillText(ch, cx + 4 + jitter, y + 5);
      ctx.fillStyle = color;
      ctx.fillText(ch, cx + jitter, y);
      ctx.restore();
    }
    cx += widths[i] + spacing;
  }

  // second line
  if (state.second) {
    const ss = secondSize;
    ctx.font = font(ss, 600, FONT.serif);
    const schars = Array.from(state.second);
    const sspacing = ss * 0.08;
    ctx.save();
    const p2 = clamp(dtLine / 0.34);
    const e2 = ease.outCubic(p2);
    ctx.globalAlpha = e2;
    const y2 = y + ss * 1.38;
    // small gold line before
    ctx.fillStyle = rgba(accent, 0.8);
    ctx.fillRect(x + 2, y2 + 10, 46 * e2, 3);
    let sx = x + 66;
    ctx.textAlign = 'left';
    for (let i = 0; i < schars.length; i++) {
      const ch = schars[i];
      const cp = clamp((dtLine - 0.05 - i * 0.02) / 0.26);
      const ce = ease.outCubic(cp);
      if (ce > 0.001) {
        ctx.globalAlpha = ce;
        ctx.fillStyle = 'rgba(0,0,0,0.52)';
        ctx.fillText(ch, sx + 3, y2 + 4 + (1 - ce) * 16);
        ctx.fillStyle = accent;
        ctx.fillText(ch, sx, y2 + (1 - ce) * 16);
      }
      sx += ctx.measureText(ch).width + sspacing;
    }
    ctx.restore();
  }
  ctx.restore();
}

/** Golden ink burst when a stamp lands; call near stamp moments. */
export function stampBurst(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  start: number,
  size: number,
  color: string = C.goldBright,
  seed = 3,
): void {
  const age = t - start;
  if (age < 0 || age > 0.7) return;
  const p = age / 0.7;
  const a = 1 - p;
  ctx.save();
  ctx.globalAlpha = a;
  for (let i = 0; i < 26; i++) {
    const ang = rand(seed, i) * TAU;
    const dist = size * (0.25 + ease.outCubic(p) * (0.5 + rand(seed + 5, i) * 0.55));
    const r = size * (0.012 + rand(seed + 9, i) * 0.03) * (1 - p * 0.5);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x + Math.cos(ang) * dist, y + Math.sin(ang) * dist * 0.8, r, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}
