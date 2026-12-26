import raw from './lyrics.srt?raw';

export interface LyricScreen {
  /** 1-based screen index in the SRT */
  id: number;
  /** 0-based index */
  index: number;
  start: number;
  end: number;
  lines: string[];
  text: string;
}

function parseTime(s: string): number {
  const m = s.trim().match(/^(\d+):(\d+):(\d+)[,.](\d+)$/);
  if (!m) throw new Error(`Bad SRT time: ${s}`);
  return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]) + Number(m[4].padEnd(3, '0').slice(0, 3)) / 1000;
}

export function parseSrt(input: string): LyricScreen[] {
  const blocks = input.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').trim().split(/\n{2,}/);
  const out: LyricScreen[] = [];
  for (const block of blocks) {
    const rows = block.split('\n');
    if (rows.length < 3) continue;
    const id = Number(rows[0].trim());
    const tm = rows[1].split('-->');
    if (tm.length !== 2) continue;
    const start = parseTime(tm[0]);
    const end = parseTime(tm[1]);
    const lines = rows.slice(2).map((l) => l.trim()).filter(Boolean);
    out.push({ id, index: id - 1, start, end, lines, text: lines.join('\n') });
  }
  return out;
}

export const LYRICS: LyricScreen[] = parseSrt(raw);

/** Exact timeline sections (seconds, from the SRT and the supplied proofread notes) */
export const T = {
  prologueEnd: 24.691,
  verse1End: 85.185,
  hook1End: 100.968,
  verse2End: 161.962,
  hook2End: 177.31,
  hook3End: 193.894,
  duration: 213.184,
} as const;

export function screenAt(t: number): LyricScreen | null {
  // Binary search is unnecessary for 64 items.
  for (const s of LYRICS) {
    if (t >= s.start && t < s.end) return s;
  }
  return null;
}

export function screenByIndex(i: number): LyricScreen {
  const s = LYRICS[i];
  if (!s) throw new Error(`Missing lyric screen ${i}`);
  return s;
}

/** Screen indices (0-based) for each sung section */
export const RANGES = {
  verse1: [0, 23] as const,
  hook1: [24, 31] as const,
  verse2: [32, 47] as const,
  hook2: [48, 55] as const,
  hook3: [56, 63] as const,
};

/** 0..1 progress inside a screen, with fade-in/out helpers */
export function localProgress(t: number, start: number, end: number): number {
  return Math.min(1, Math.max(0, (t - start) / Math.max(0.0001, end - start)));
}
