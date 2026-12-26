import type { LyricScreen } from '../data/lyrics';

export const DESIGN_W = 1920;
export const DESIGN_H = 1080;

export interface Frame {
  ctx: CanvasRenderingContext2D;
  W: number;
  H: number;
  t: number;
  /** raw RMS energy 0..1 of the audio around t */
  energy: number;
  /** transient-weighted pulse 0..1 */
  pulse: number;
  captions: boolean;
  screens: LyricScreen[];
  /** true when rendering the looping title poster before playback */
  poster: boolean;
}
