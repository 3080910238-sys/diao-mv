import { DESIGN_W, DESIGN_H, type Frame } from './frame';
import { PostFX } from './postfx';
import { energyAt, pulseAt } from '../data/audio';
import { LYRICS, T } from '../data/lyrics';
import { clamp, lerp, smoothstep } from './util';
import { drawVerseLyrics } from '../art/lyrics';
import { drawPrologue, drawPoster } from '../scenes/prologue';
import { drawChildhood } from '../scenes/childhood';
import { drawThreeBoys } from '../scenes/threeBoys';
import { drawJourney } from '../scenes/journey';
import { drawJianghu } from '../scenes/jianghu';
import { drawHuangRong } from '../scenes/huangRong';
import { drawHook1 } from '../scenes/hook1';
import { drawStoryteller } from '../scenes/storyteller';
import { drawWarning } from '../scenes/warning';
import { drawGossip } from '../scenes/gossip';
import { drawYinYang } from '../scenes/yinYang';
import { drawCityGate } from '../scenes/cityGate';
import { drawWind } from '../scenes/wind';
import { drawHook2 } from '../scenes/hook2';
import { drawHook3 } from '../scenes/hook3';
import { drawFinale } from '../scenes/finale';

interface Overlay {
  time: number;
  before: number;
  after: number;
  color: string;
  peak: number;
}

const OVERLAYS: Overlay[] = [
  { time: 24.691, before: 0.22, after: 0.3, color: '#07111c', peak: 0.88 },
  { time: 39.606, before: 0.18, after: 0.24, color: '#0a1420', peak: 0.92 },
  { time: 55.155, before: 0.22, after: 0.22, color: '#1a1008', peak: 0.9 },
  { time: 62.596, before: 0.18, after: 0.2, color: '#1a120b', peak: 0.75 },
  { time: 77.978, before: 0.22, after: 0.24, color: '#2b1a10', peak: 0.82 },
  { time: 85.185, before: 0.12, after: 0.42, color: '#3b0e08', peak: 0.93 },
  { time: 100.968, before: 0.06, after: 0.38, color: '#f3ddb2', peak: 0.86 },
  { time: 116.316, before: 0.2, after: 0.25, color: '#070c14', peak: 0.88 },
  { time: 124.057, before: 0.16, after: 0.18, color: '#061019', peak: 0.8 },
  { time: 131.732, before: 0.24, after: 0.28, color: '#05080d', peak: 0.94 },
  { time: 147.114, before: 0.24, after: 0.3, color: '#1c1007', peak: 0.9 },
  { time: 154.788, before: 0.16, after: 0.2, color: '#f6c6b8', peak: 0.55 },
  { time: 161.962, before: 0.24, after: 0.34, color: '#f2e8d4', peak: 0.94 },
  { time: 193.894, before: 0.04, after: 0.7, color: '#fff1cc', peak: 1.0 },
  { time: 213.0, before: 0.9, after: 0.2, color: '#020408', peak: 0.92 },
];

export class Renderer {
  readonly scene: HTMLCanvasElement;
  readonly ctx: CanvasRenderingContext2D;
  private post: PostFX;
  private visible: HTMLCanvasElement;
  private fallback2d: CanvasRenderingContext2D | null = null;
  private frame: Frame;
  private posterCtxTime = 0;

  constructor(visible: HTMLCanvasElement) {
    this.visible = visible;
    this.scene = document.createElement('canvas');
    this.scene.width = DESIGN_W;
    this.scene.height = DESIGN_H;
    const c = this.scene.getContext('2d', { alpha: false });
    if (!c) throw new Error('Canvas 2D is not available');
    this.ctx = c;
    this.post = new PostFX(visible);
    if (!this.post.available) {
      this.fallback2d = visible.getContext('2d');
    }
    this.frame = {
      ctx: c,
      W: DESIGN_W,
      H: DESIGN_H,
      t: 0,
      energy: 0,
      pulse: 0,
      captions: true,
      screens: LYRICS,
      poster: false,
    };
  }

  private drawScene(t: number): void {
    if (t < T.prologueEnd) drawPrologue(this.frame, t);
    else if (t < 39.606) drawChildhood(this.frame, t);
    else if (t < 55.155) drawThreeBoys(this.frame, t);
    else if (t < 62.596) drawJourney(this.frame, t);
    else if (t < 77.978) drawJianghu(this.frame, t);
    else if (t < T.verse1End) drawHuangRong(this.frame, t);
    else if (t < T.hook1End) drawHook1(this.frame, t);
    else if (t < 116.316) drawStoryteller(this.frame, t);
    else if (t < 124.057) drawWarning(this.frame, t);
    else if (t < 131.732) drawGossip(this.frame, t);
    else if (t < 147.114) drawYinYang(this.frame, t);
    else if (t < 154.788) drawCityGate(this.frame, t);
    else if (t < T.verse2End) drawWind(this.frame, t);
    else if (t < T.hook2End) drawHook2(this.frame, t);
    else if (t < T.hook3End) drawHook3(this.frame, t);
    else drawFinale(this.frame, t);
  }

  private drawOverlays(t: number): void {
    const ctx = this.ctx;
    for (const o of OVERLAYS) {
      if (t < o.time - o.before || t > o.time + o.after) continue;
      const a =
        t < o.time
          ? smoothstep(o.time - o.before, o.time, t)
          : 1 - smoothstep(o.time, o.time + o.after, t);
      if (a <= 0) continue;
      ctx.save();
      ctx.globalAlpha = clamp(a * o.peak);
      ctx.fillStyle = o.color;
      ctx.fillRect(0, 0, DESIGN_W, DESIGN_H);
      ctx.restore();
    }
  }

  private present(t: number): void {
    if (this.post.available) {
      this.post.render(this.scene, t, {});
    } else if (this.fallback2d) {
      this.fallback2d.drawImage(this.scene, 0, 0);
    }
  }

  render(t: number, captions: boolean): void {
    const f = this.frame;
    f.t = t;
    f.energy = energyAt(t);
    f.pulse = pulseAt(t);
    f.captions = captions;
    f.poster = false;
    const ctx = this.ctx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, DESIGN_W, DESIGN_H);
    this.drawScene(clamp(t, 0, T.duration));
    // Verse lyrics overlay (hook typography lives in the hook scenes)
    drawVerseLyrics(f, t);
    this.drawOverlays(t);
    this.present(t);
  }

  /** Looping title poster, shown under the intro overlay before starting. */
  renderPoster(dt: number): void {
    const f = this.frame;
    const t = dt;
    f.t = t;
    f.energy = 0.24;
    f.pulse = 0.2;
    f.captions = false;
    f.poster = true;
    const ctx = this.ctx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, DESIGN_W, DESIGN_H);
    drawPoster(f, t);
    this.posterCtxTime = t;
    this.present(t);
  }

  getPosterTime(): number {
    return this.posterCtxTime;
  }
}
