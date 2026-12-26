import raw from './env.json';

const bins: number[] = raw as number[];
const STEP = 0.05;

/** RMS energy envelope in 0..1, sampled every 50 ms from the real audio track. */
export function energyAt(t: number): number {
  if (t <= 0) return 0;
  const f = Math.min(bins.length - 1.001, t / STEP);
  const i = Math.floor(f);
  const a = bins[i] ?? 0;
  const b = bins[Math.min(bins.length - 1, i + 1)] ?? a;
  return a + (b - a) * (f - i);
}

/** Smoothed energy over a window in seconds, centered at t. */
export function energyAvg(t: number, win = 0.35): number {
  const n = 7;
  let sum = 0;
  for (let i = 0; i < n; i++) {
    const off = (i / (n - 1) - 0.5) * win;
    sum += energyAt(t + off);
  }
  return sum / n;
}

/** A transient-ish pulse: positive jumps in energy, normalized 0..1. */
export function pulseAt(t: number): number {
  const now = energyAt(t);
  const prev = energyAt(t - 0.12);
  const base = energyAvg(t, 0.3);
  return Math.min(1, Math.max(0, base * 0.55 + Math.max(0, now - prev) * 3.2));
}

export function envelopeBins(): number[] {
  return bins;
}
