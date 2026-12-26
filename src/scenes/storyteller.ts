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
  feather,
} from '../art/common';
import { guoJing, guoJingBust } from '../art/figures';
import { stampBurst } from '../art/lyrics';

/** Auspicious golden dragon coiling in a ring around a hero.
 *  cx, cy = ring centre; s = scale; reveal = 0..1 draw-in. */
export function goldDragon(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number, t: number, alpha: number, reveal: number): void {
  if (alpha <= 0.01 || reveal <= 0.001) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  ctx.globalAlpha *= alpha;
  const rv = clamp(reveal);
  const sway = Math.sin(t * 1.4) * 10;
  const sway2 = Math.sin(t * 1.1 + 0.8) * 7;

  // ---- centreline: Catmull-Rom spline through a coiling ring ----
  const ctrl: Array<[number, number]> = [
    [-402, 232],
    [-420, 106],
    [-356, -72],
    [-224, -240],
    [-38, -314 + sway * 0.25],
    [152, -286 + sway * 0.4],
    [306, -170 + sway * 0.4],
    [354, 6],
    [280, 166],
    [118, 228],
    [-34, 198],
    [-112, 112],
    [-56, 36],
    [58, 26],
    [140, -30],
    [156, -116],
  ];
  const pts: Array<[number, number]> = [];
  const seg = 10;
  for (let i = 0; i < ctrl.length - 1; i++) {
    const p0 = ctrl[Math.max(0, i - 1)];
    const p1 = ctrl[i];
    const p2 = ctrl[i + 1];
    const p3 = ctrl[Math.min(ctrl.length - 1, i + 2)];
    for (let k = 0; k < seg; k++) {
      const u = k / seg;
      const u2 = u * u;
      const u3 = u2 * u;
      const x = 0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * u + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * u2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * u3);
      const y = 0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * u + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * u2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * u3);
      pts.push([x, y]);
    }
  }
  pts.push(ctrl[ctrl.length - 1]);
  const N = pts.length;

  // ribbon geometry: variable half-width along the body
  const halfWidth = (p: number) => {
    if (p < 0.2) return lerp(4, 29, ease.outCubic(p / 0.2));
    if (p < 0.84) return 30 + Math.sin(((p - 0.2) / 0.64) * Math.PI) * 3.5;
    return lerp(30, 24, (p - 0.84) / 0.16);
  };
  const frame = (i: number): { x: number; y: number; tx: number; ty: number; nx: number; ny: number; p: number; w: number } => {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(N - 1, i + 1)];
    let tx = b[0] - a[0];
    let ty = b[1] - a[1];
    const tl = Math.hypot(tx, ty) || 1;
    tx /= tl;
    ty /= tl;
    const p = i / (N - 1);
    return { x: pts[i][0], y: pts[i][1], tx, ty, nx: -ty, ny: tx, p, w: halfWidth(p) };
  };

  // limit drawing by reveal (tail → head)
  const lastIdx = Math.max(2, Math.floor(ease.inOutSine(rv) * (N - 1)));
  const edgeL: Array<[number, number]> = [];
  const edgeR: Array<[number, number]> = [];
  for (let i = 0; i <= lastIdx; i++) {
    const f = frame(i);
    edgeL.push([f.x + f.nx * f.w, f.y + f.ny * f.w]);
    edgeR.push([f.x - f.nx * f.w, f.y - f.ny * f.w]);
  }
  const ribbon = () => {
    ctx.beginPath();
    edgeL.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    for (let i = edgeR.length - 1; i >= 0; i--) ctx.lineTo(edgeR[i][0], edgeR[i][1]);
    ctx.closePath();
  };

  // ---- soft screen glow behind the body ----
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.strokeStyle = `rgba(255,190,80,${0.18 * rv})`;
  ctx.lineWidth = 110;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  pts.slice(0, lastIdx + 1).forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.stroke();
  ctx.restore();

  // ---- dorsal fins (drawn behind the body edge) ----
  for (let i = 6; i <= lastIdx - 2; i += 4) {
    const f = frame(i);
    const outerSign = f.x * f.nx + (f.y + 30) * f.ny > 0 ? 1 : -1; // point away from the ring centre
    const ox = f.nx * outerSign;
    const oy = f.ny * outerSign;
    const bx = f.x + ox * (f.w - 3);
    const by = f.y + oy * (f.w - 3);
    const fl = 15 + 5 * Math.sin(i * 0.7);
    const backX = -f.tx * 12;
    const backY = -f.ty * 12;
    ctx.fillStyle = `rgba(255,228,158,${0.88 * rv})`;
    ctx.beginPath();
    ctx.moveTo(bx - f.tx * 8, by - f.ty * 8);
    ctx.quadraticCurveTo(bx + ox * fl * 0.6 + backX * 0.4, by + oy * fl * 0.6 + backY * 0.4, bx + ox * fl + backX, by + oy * fl + backY);
    ctx.quadraticCurveTo(bx + ox * fl * 0.4, by + oy * fl * 0.4, bx + f.tx * 8, by + f.ty * 8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = `rgba(150,92,32,${0.5 * rv})`;
    ctx.lineWidth = 2.2;
    ctx.stroke();
  }

  // ---- tail fin ----
  {
    const f = frame(0);
    const a0 = Math.atan2(f.ty, f.tx);
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.rotate(a0);
    for (let k = 0; k < 4; k++) {
      const spread = (k - 1.5) * 0.34;
      ctx.save();
      ctx.rotate(spread);
      const lg = ctx.createLinearGradient(0, 0, -46, 0);
      lg.addColorStop(0, `rgba(240,190,100,${0.9 * rv})`);
      lg.addColorStop(1, `rgba(255,236,184,${0.2 * rv})`);
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.moveTo(4, 0);
      ctx.quadraticCurveTo(-18, -10, -48 - Math.abs(k - 1.5) * 6, 0);
      ctx.quadraticCurveTo(-18, 10, 4, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  // ---- body ribbon with golden gradient ----
  const bodyG = ctx.createLinearGradient(-360, -320, 340, 240);
  bodyG.addColorStop(0, '#f8dfa2');
  bodyG.addColorStop(0.3, '#edbb62');
  bodyG.addColorStop(0.65, '#d99b40');
  bodyG.addColorStop(1, '#b1762d');
  ctx.fillStyle = bodyG;
  ribbon();
  ctx.fill();
  // outline
  ctx.strokeStyle = `rgba(116,66,22,${0.85 * rv})`;
  ctx.lineWidth = 3.6;
  ctx.stroke();

  // ---- shading & details along the body ----
  ctx.save();
  ribbon();
  ctx.clip();
  // darker underside edge
  ctx.strokeStyle = `rgba(104,58,18,${0.42 * rv})`;
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.beginPath();
  edgeR.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.stroke();
  // bright spine highlight
  const spineG = ctx.createLinearGradient(-340, -300, 320, 220);
  spineG.addColorStop(0, `rgba(255,250,226,${0.85 * rv})`);
  spineG.addColorStop(0.5, `rgba(255,234,178,${0.7 * rv})`);
  spineG.addColorStop(1, `rgba(255,224,156,${0.45 * rv})`);
  ctx.strokeStyle = spineG;
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i <= lastIdx; i++) {
    const f = frame(i);
    const x = f.x - f.nx * f.w * 0.28;
    const y = f.y - f.ny * f.w * 0.28;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  // belly plates: pale cross bands
  ctx.strokeStyle = `rgba(255,238,190,${0.5 * rv})`;
  ctx.lineWidth = 3;
  for (let i = 4; i <= lastIdx; i += 2) {
    const f = frame(i);
    const bx = f.x - f.nx * f.w * 0.9;
    const by = f.y - f.ny * f.w * 0.9;
    ctx.beginPath();
    ctx.moveTo(f.x - f.nx * f.w * 0.25, f.y - f.ny * f.w * 0.25);
    ctx.lineTo(f.x - f.nx * f.w * 0.72 + f.tx * 6, f.y - f.ny * f.w * 0.72 + f.ty * 6);
    ctx.stroke();
    void bx;
    void by;
  }
  // scales: double rows of arcs
  ctx.strokeStyle = `rgba(118,68,22,${0.5 * rv})`;
  ctx.lineWidth = 2.6;
  for (let i = 3; i <= lastIdx - 1; i += 2) {
    const f = frame(i);
    if (f.w < 12) continue;
    for (const off of [-0.45, 0.08, 0.52]) {
      const cx0 = f.x + f.nx * f.w * off;
      const cy0 = f.y + f.ny * f.w * off;
      const r = 8.5 + f.w * 0.1;
      const a = Math.atan2(f.ty, f.tx);
      ctx.beginPath();
      ctx.arc(cx0, cy0, r, a - 1.15, a + 1.15);
      ctx.stroke();
    }
    // scale highlight dots
    if (i % 4 === 1) {
      ctx.fillStyle = `rgba(255,246,214,${0.5 * rv})`;
      ctx.beginPath();
      ctx.arc(f.x - f.nx * f.w * 0.18, f.y - f.ny * f.w * 0.18, 3, 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();

  // ---- legs & talons ----
  const drawLeg = (bx: number, by: number, ang: number, scale: number, mirror: boolean) => {
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(ang);
    ctx.scale(scale, mirror ? -scale : scale);
    // thigh
    const legG = ctx.createLinearGradient(0, 0, 92, 20);
    legG.addColorStop(0, '#e9b65c');
    legG.addColorStop(0.6, '#f6d993');
    legG.addColorStop(1, '#ffe9b6');
    ctx.strokeStyle = '#7a4a1c';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // outline pass
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(30, -16, 48, 2);
    ctx.stroke();
    ctx.lineWidth = 15;
    ctx.beginPath();
    ctx.moveTo(48, 2);
    ctx.quadraticCurveTo(62, 18, 78, 14);
    ctx.stroke();
    // fill pass
    ctx.strokeStyle = legG;
    ctx.lineWidth = 15;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(30, -16, 48, 2);
    ctx.stroke();
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(48, 2);
    ctx.quadraticCurveTo(62, 18, 78, 14);
    ctx.stroke();
    // elbow tuft
    ctx.fillStyle = `rgba(255,230,164,${0.92 * rv})`;
    ctx.beginPath();
    ctx.moveTo(50, -4);
    ctx.quadraticCurveTo(40, -26, 22, -30);
    ctx.quadraticCurveTo(34, -16, 34, -2);
    ctx.closePath();
    ctx.fill();
    // talons: four curved claws
    ctx.strokeStyle = '#7a4a1c';
    ctx.lineWidth = 5.6;
    for (let k = 0; k < 4; k++) {
      const baseY = 14 + (k - 1.5) * 4.4;
      const curl = (k - 1.5) * 0.2;
      ctx.beginPath();
      ctx.moveTo(78, 14);
      ctx.quadraticCurveTo(96 + k * 2, baseY - 10 + k * 2, 104 + k * 3, baseY + 20 + curl * 24);
      ctx.stroke();
    }
    ctx.strokeStyle = `rgba(255,236,180,${0.95 * rv})`;
    ctx.lineWidth = 3;
    for (let k = 0; k < 4; k++) {
      const baseY = 14 + (k - 1.5) * 4.4;
      const curl = (k - 1.5) * 0.2;
      ctx.beginPath();
      ctx.moveTo(78, 14);
      ctx.quadraticCurveTo(96 + k * 2, baseY - 10 + k * 2, 103 + k * 3, baseY + 18 + curl * 24);
      ctx.stroke();
    }
    ctx.restore();
  };
  // (hidden while drawing in)
  if (rv > 0.55) {
    ctx.save();
    ctx.globalAlpha *= smoothstep(0.55, 0.8, rv);
    drawLeg(292, -128, 0.35, 1.12, false); // front, up-right
    drawLeg(322, 46, 1.5, 1.02, false); // front, low-right
    drawLeg(-332, -104, 2.7, 1.05, true); // rear, up-left
    drawLeg(-306, 136, 2.15, 1.08, true); // rear, low-left
    ctx.restore();
  }

  // ---- head ----
  if (rv > 0.7) {
    const fEnd = frame(lastIdx);
    ctx.save();
    ctx.globalAlpha *= smoothstep(0.7, 0.92, rv);
    ctx.translate(fEnd.x, fEnd.y);
    ctx.rotate(Math.atan2(fEnd.ty, fEnd.tx) + Math.sin(t * 1.4) * 0.05);
    ctx.scale(1.02, 1.02);

    // flowing mane behind the skull
    for (let k = 0; k < 6; k++) {
      const ang = -1.05 + k * 0.36;
      const len = 74 + (k % 2) * 22;
      ctx.strokeStyle = k % 2 ? `rgba(255,238,190,${0.92 * rv})` : `rgba(240,190,96,${0.92 * rv})`;
      ctx.lineWidth = 9 - k * 0.6;
      ctx.lineCap = 'round';
      const wave = Math.sin(t * 2 + k) * 8;
      ctx.beginPath();
      ctx.moveTo(-10, -6);
      ctx.quadraticCurveTo(-len * 0.5, Math.sin(ang) * len * 0.5 - 8 + wave * 0.4, -len, Math.sin(ang) * len + wave);
      ctx.stroke();
    }

    // antler horns
    ctx.strokeStyle = `rgba(168,106,42,${0.98 * rv})`;
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, -24);
    ctx.quadraticCurveTo(-34, -66, -78, -86);
    ctx.moveTo(-30, -58);
    ctx.quadraticCurveTo(-22, -86, -44, -108);
    ctx.stroke();
    ctx.strokeStyle = `rgba(255,228,160,${0.95 * rv})`;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-2, -28);
    ctx.quadraticCurveTo(-32, -68, -76, -88);
    ctx.moveTo(-28, -60);
    ctx.quadraticCurveTo(-20, -86, -42, -106);
    ctx.stroke();

    // lower jaw (behind mouth)
    ctx.fillStyle = `rgba(222,164,70,${0.98 * rv})`;
    ctx.beginPath();
    ctx.moveTo(22, 14);
    ctx.quadraticCurveTo(64, 24, 98, 30);
    ctx.quadraticCurveTo(108, 26, 104, 14);
    ctx.quadraticCurveTo(70, 12, 36, 4);
    ctx.closePath();
    ctx.fill();
    // mouth cavity
    ctx.fillStyle = `rgba(82,26,14,${0.96 * rv})`;
    ctx.beginPath();
    ctx.moveTo(46, 4);
    ctx.quadraticCurveTo(78, 0, 102, 10);
    ctx.quadraticCurveTo(96, 22, 70, 18);
    ctx.quadraticCurveTo(54, 16, 46, 4);
    ctx.closePath();
    ctx.fill();
    // tongue
    ctx.fillStyle = `rgba(214,86,62,${0.9 * rv})`;
    ctx.beginPath();
    ctx.moveTo(58, 10);
    ctx.quadraticCurveTo(78, 8, 94, 14);
    ctx.quadraticCurveTo(76, 16, 60, 14);
    ctx.closePath();
    ctx.fill();
    // teeth
    ctx.fillStyle = `rgba(255,248,224,${0.96 * rv})`;
    for (const [tx0, tw0, th0, dir] of [[72, 6, 11, 1], [86, 6, 12, 1], [78, 5, 8, -1], [90, 5, 7, -1]] as Array<[number, number, number, number]>) {
      ctx.beginPath();
      ctx.moveTo(tx0 - tw0 / 2, 5 + (dir > 0 ? 0 : 1));
      ctx.lineTo(tx0 + tw0 / 2, 5 + (dir > 0 ? 0 : 1));
      ctx.lineTo(tx0, 5 + th0 * dir);
      ctx.closePath();
      ctx.fill();
    }

    // skull + upper snout
    const headG = ctx.createLinearGradient(-20, -40, 100, 20);
    headG.addColorStop(0, '#fff0c4');
    headG.addColorStop(0.45, '#eebd66');
    headG.addColorStop(1, '#c98b36');
    ctx.fillStyle = headG;
    ctx.beginPath();
    ctx.moveTo(-28, -18);
    ctx.bezierCurveTo(-16, -44, 26, -48, 52, -30);
    ctx.bezierCurveTo(76, -28, 102, -20, 112, -8);
    ctx.quadraticCurveTo(118, 0, 108, 6);
    ctx.quadraticCurveTo(86, 8, 64, 6);
    ctx.quadraticCurveTo(40, 6, 20, 14);
    ctx.bezierCurveTo(-6, 22, -30, 12, -34, -4);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = `rgba(116,66,22,${0.85 * rv})`;
    ctx.lineWidth = 3.4;
    ctx.stroke();
    // nose ridge curls
    ctx.strokeStyle = `rgba(255,242,206,${0.75 * rv})`;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(60, -24);
    ctx.quadraticCurveTo(84, -22, 102, -12);
    ctx.stroke();
    // nostril
    ctx.fillStyle = `rgba(92,48,20,${0.85 * rv})`;
    ctx.beginPath();
    ctx.ellipse(98, -10, 5, 3.4, 0.3, 0, TAU);
    ctx.fill();
    // cheek scale line
    ctx.strokeStyle = `rgba(118,68,22,${0.5 * rv})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(6, 2, 20, -0.9, 1.2);
    ctx.stroke();
    // ear fin
    ctx.fillStyle = `rgba(246,206,124,${0.95 * rv})`;
    ctx.beginPath();
    ctx.moveTo(-14, -22);
    ctx.quadraticCurveTo(-44, -34, -52, -16);
    ctx.quadraticCurveTo(-34, -14, -22, -4);
    ctx.closePath();
    ctx.fill();

    // fierce brow + eye
    ctx.fillStyle = `rgba(255,243,208,${0.96 * rv})`;
    ctx.beginPath();
    ctx.ellipse(30, -14, 14, 10, -0.18, 0, TAU);
    ctx.fill();
    ctx.fillStyle = `rgba(36,18,8,${0.98 * rv})`;
    ctx.beginPath();
    ctx.arc(34, -14, 6, 0, TAU);
    ctx.fill();
    glow(ctx, 32, -15, 26, '#fff6d4', 0.75 * rv);
    ctx.fillStyle = `rgba(255,252,238,${0.96 * rv})`;
    ctx.beginPath();
    ctx.arc(32, -17, 2.4, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = `rgba(96,52,18,${0.95 * rv})`;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(12, -24);
    ctx.quadraticCurveTo(30, -32, 50, -22);
    ctx.stroke();
    // brow flame
    ctx.fillStyle = `rgba(255,226,152,${0.96 * rv})`;
    ctx.beginPath();
    ctx.moveTo(14, -28);
    ctx.quadraticCurveTo(2, -48, 24, -58);
    ctx.quadraticCurveTo(18, -44, 30, -34);
    ctx.closePath();
    ctx.fill();

    // long whiskers curling forward
    ctx.strokeStyle = `rgba(255,232,166,${0.92 * rv})`;
    ctx.lineWidth = 5.5;
    ctx.lineCap = 'round';
    const w1 = sway * 0.8;
    ctx.beginPath();
    ctx.moveTo(104, -6);
    ctx.bezierCurveTo(146, -24, 168 + w1, 6, 198 + w1, -14 + w1 * 0.3);
    ctx.bezierCurveTo(214 + w1, -26 + w1 * 0.3, 222 + w1, -6, 210 + w1, 4);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(98, 18);
    ctx.bezierCurveTo(132, 34, 162, 22, 186 + sway2, 40);
    ctx.bezierCurveTo(202 + sway2, 52, 212 + sway2, 36, 204 + sway2, 26);
    ctx.stroke();
    // chin beard
    ctx.strokeStyle = `rgba(250,216,140,${0.9 * rv})`;
    ctx.lineWidth = 5;
    for (const [len, ang] of [[36, 0.9], [48, 1.2], [32, 1.5]] as Array<[number, number]>) {
      ctx.beginPath();
      ctx.moveTo(84, 24);
      ctx.quadraticCurveTo(84 - Math.cos(ang) * len * 0.5, 24 + Math.sin(ang) * len * 0.6, 84 - Math.cos(ang) * len, 24 + Math.sin(ang) * len + Math.sin(t * 2.2 + len) * 4);
      ctx.stroke();
    }
    ctx.restore();
  }

  // ---- auspicious clouds & fire pearls around the dragon ----
  cloudBand(ctx, -390, 210, 380, 72, '#ffe1a1', 0.24 * rv, 13);
  cloudBand(ctx, 120, -292, 360, 72, '#ffe1a1', 0.22 * rv, 17);
  cloudBand(ctx, -70, -40, 300, 60, '#ffe7b4', 0.14 * rv, 23);
  // glowing pearl ahead of the head
  {
    const fEnd = frame(lastIdx);
    const px = fEnd.x + 128 + Math.sin(t * 1.3) * 8;
    const py = fEnd.y - 96 + Math.cos(t * 1.1) * 8;
    glow(ctx, px, py, 62, '#fff0c2', 0.75 * rv);
    glow(ctx, px, py, 24, '#ffffff', 0.85 * rv);
    ctx.fillStyle = `rgba(255,246,214,${0.95 * rv})`;
    ctx.beginPath();
    ctx.arc(px, py, 9, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function legendMural(ctx: CanvasRenderingContext2D, t: number, reveal: number, amplify: number, alpha = 1): void {
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  const cx = 1368;
  const cy = 530;
  const rv = ease.outCubic(clamp(reveal));
  const amp = smoothstep(0, 1, amplify);
  // golden wall glow
  const g = ctx.createRadialGradient(cx, cy, 20, cx, cy, 560);
  g.addColorStop(0, `rgba(255,224,150,${(0.28 + amp * 0.14) * rv})`);
  g.addColorStop(0.42, `rgba(236,166,70,${(0.18 + amp * 0.08) * rv})`);
  g.addColorStop(1, 'rgba(90,32,10,0)');
  ctx.fillStyle = g;
  ctx.fillRect(cx - 620, 40, 1240, 1000);
  rays(ctx, cx, cy, 740, 20, '#ffe1a1', (0.14 + amp * 0.08) * rv, t * (0.06 + amp * 0.07), 0.08, 7 + Math.round(amp * 3), 0.32);
  // halo behind hero
  halo(ctx, cx, 370, 250 + amp * 40, '#ffe4a6', (0.46 + amp * 0.2) * rv, t, true);
  ctx.strokeStyle = `rgba(255,226,160,${(0.3 + amp * 0.24) * rv})`;
  ctx.lineWidth = 2.2;
  for (let k = 0; k < 3; k++) {
    ctx.beginPath();
    ctx.arc(cx, 360, 258 + k * 44 + Math.sin(t * 1.1 + k) * 6, 0, TAU);
    ctx.stroke();
  }

  // dragon coiling around the hero (behind him, shifted so its head clears his cloak)
  goldDragon(ctx, cx + 78, 548 + Math.sin(t * 0.7) * 10, 0.98 + amp * 0.05, t, (0.9 + amp * 0.1) * rv, rv);

  // golden hero, towering before the dragon ring
  ctx.save();
  const hs = 1.92;
  ctx.translate(cx, 858 + (1 - rv) * 28);
  ctx.globalAlpha *= rv;
  const palm = 0.5 + 0.5 * Math.sin(t * 2.2);
  // palm shock arcs
  for (let k = 0; k < 3; k++) {
    ctx.strokeStyle = `rgba(255,231,170,${(0.26 + amp * 0.2) * (1 - k * 0.22)})`;
    ctx.lineWidth = 8 - k * 2;
    ctx.beginPath();
    ctx.arc(118, -160, 120 + k * 46 + palm * 26, -0.9, 0.55);
    ctx.stroke();
  }
  // warm backlight right behind the figure
  glow(ctx, -10, -330, 250, '#ffe6ae', 0.42);
  guoJing(ctx, 0, 0, hs, {
    color: '#e6ae50',
    color2: '#8c5220',
    rim: '#fff4d2',
    rimAlpha: 0.96,
    cloak: true,
    t,
    phase: 0.4,
    bow: false,
  });
  ctx.restore();

  // clouds under his feet
  cloudBand(ctx, cx - 300, 840, 600, 92, '#ffe2a8', 0.28 * rv, 22);
  cloudBand(ctx, cx - 220, 890, 440, 76, '#ffd894', 0.22 * rv, 25);

  // stars / golden flecks
  for (let i = 0; i < 22 + Math.round(amp * 20); i++) {
    const px = cx - 430 + rand(31, i) * 860 + Math.sin(t * 0.8 + i) * 26;
    const py = 140 + rand(32, i) * 670 - ((t * (18 + rand(33, i) * 26)) % 220);
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.6 + i * 1.7));
    glow(ctx, px, py, 20, '#ffe7b4', 0.35 * tw * rv * (0.7 + amp * 0.3));
  }
  // golden laurel like rays / coins on amplify
  if (amp > 0.02) {
    for (let i = 0; i < 18; i++) {
      const ang = (i / 18) * TAU + t * 0.16;
      const rad = 330 + Math.sin(t * 1.1 + i) * 14;
      const px = cx + Math.cos(ang) * rad * 1.06;
      const py = 370 + Math.sin(ang) * rad * 0.52;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(ang + Math.PI / 2);
      ctx.globalAlpha = 0.55 * amp * rv;
      ctx.fillStyle = '#ffe1a1';
      ctx.beginPath();
      ctx.ellipse(0, 0, 14, 5, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.restore();
}

function storytellerFigure(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, t: number, hit: number, alpha = 1): void {
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.globalAlpha *= alpha;
  const talking = 0.5 + 0.5 * Math.sin(t * 10.5);
  const gesture = 0.5 + 0.5 * Math.sin(t * 2.6 + 0.4);
  // seated body behind table
  const body = ctx.createLinearGradient(-120, -280, 110, 0);
  body.addColorStop(0, '#4a2c1c');
  body.addColorStop(0.6, '#2a160e');
  body.addColorStop(1, '#130a07');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-130, 10);
  ctx.quadraticCurveTo(-140, -130, -86, -214);
  ctx.quadraticCurveTo(-40, -270, 12, -262);
  ctx.quadraticCurveTo(74, -250, 100, -166);
  ctx.quadraticCurveTo(130, -70, 132, 10);
  ctx.closePath();
  ctx.fill();
  // head (elder, facing right)
  ctx.save();
  ctx.translate(4, -298);
  // cap
  ctx.fillStyle = '#161012';
  ctx.beginPath();
  ctx.moveTo(-48, -18);
  ctx.quadraticCurveTo(-20, -66, 22, -56);
  ctx.quadraticCurveTo(44, -44, 46, -14);
  ctx.closePath();
  ctx.fill();
  // face
  ctx.fillStyle = '#c99972';
  ctx.beginPath();
  ctx.moveTo(-30, -14);
  ctx.bezierCurveTo(-22, -38, 20, -40, 38, -18);
  ctx.bezierCurveTo(48, -2, 44, 24, 28, 34);
  ctx.bezierCurveTo(10, 42, -16, 36, -28, 20);
  ctx.bezierCurveTo(-36, 8, -36, -4, -30, -14);
  ctx.closePath();
  ctx.fill();
  // brow/eye
  ctx.strokeStyle = '#211510';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(8, -6);
  ctx.quadraticCurveTo(20, -12, 32, -6);
  ctx.moveTo(8, 4);
  ctx.quadraticCurveTo(18, 8, 28, 4);
  ctx.stroke();
  ctx.fillStyle = '#1a1210';
  ctx.beginPath();
  ctx.arc(22, 4, 2.8, 0, TAU);
  ctx.fill();
  // mouth moving
  ctx.strokeStyle = '#472219';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.ellipse(24, 24, 6 + talking * 4, 2.5 + talking * 3.4, 0.1, 0, TAU);
  ctx.stroke();
  // beard
  ctx.fillStyle = '#d8d2c6';
  ctx.beginPath();
  ctx.moveTo(-6, 24);
  ctx.quadraticCurveTo(6, 92, 18, 112);
  ctx.quadraticCurveTo(34, 86, 34, 26);
  ctx.quadraticCurveTo(20, 38, -6, 24);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(92,82,70,0.4)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(12, 42);
  ctx.quadraticCurveTo(14, 72, 16, 98);
  ctx.stroke();
  ctx.restore();

  // gesturing arm with folding fan
  const hx = 134 + gesture * 28;
  const hy = -216 - gesture * 62;
  ctx.strokeStyle = '#341d13';
  ctx.lineWidth = 38;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(64, -204);
  ctx.quadraticCurveTo(108, -196, hx, hy);
  ctx.stroke();
  // sleeve cuff
  ctx.strokeStyle = 'rgba(232,192,120,0.45)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(hx - 14, hy + 16);
  ctx.lineTo(hx + 18, hy - 2);
  ctx.stroke();
  // hand
  ctx.fillStyle = '#c99972';
  ctx.beginPath();
  ctx.ellipse(hx + 4, hy - 10, 15, 13, 0.2, 0, TAU);
  ctx.fill();
  // fan
  ctx.save();
  ctx.translate(hx + 4, hy - 12);
  ctx.rotate(0.35 + Math.sin(t * 2.6 + 0.4) * 0.34);
  ctx.fillStyle = '#ead8b1';
  ctx.strokeStyle = '#8a5c2d';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(18, -102);
  ctx.quadraticCurveTo(64, -114, 108, -74);
  ctx.lineTo(0, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(112,66,28,0.5)';
  ctx.lineWidth = 2;
  for (let i = 1; i <= 4; i++) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(18 + i * 18, -102 + i * 8);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, 0, 7, 0, TAU);
  ctx.fillStyle = '#7c4c22';
  ctx.fill();
  ctx.restore();

  // table in front
  ctx.fillStyle = '#2c170e';
  ctx.beginPath();
  ctx.roundRect(-196, -62, 392, 36, 8);
  ctx.fill();
  ctx.fillStyle = '#703d21';
  ctx.beginPath();
  ctx.roundRect(-206, -76, 412, 18, 6);
  ctx.fill();
  ctx.fillStyle = '#1a0d08';
  ctx.fillRect(-170, -40, 28, 90);
  ctx.fillRect(142, -40, 28, 90);
  // table cloth
  ctx.fillStyle = '#7d1f1a';
  ctx.beginPath();
  ctx.moveTo(-60, -66);
  ctx.lineTo(70, -66);
  ctx.lineTo(76, 8);
  ctx.quadraticCurveTo(4, 22, -66, 8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(240,195,116,0.6)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-64, 4);
  ctx.quadraticCurveTo(4, 18, 72, 4);
  ctx.stroke();
  // wooden clapper (醒木) on the table
  const hitLift = hit * 36;
  ctx.save();
  ctx.translate(104, -88 - hitLift);
  ctx.fillStyle = '#3b2112';
  ctx.beginPath();
  ctx.roundRect(-22, -14, 44, 28, 4);
  ctx.fill();
  ctx.fillStyle = 'rgba(236,196,127,0.45)';
  ctx.fillRect(-22, -14, 44, 5);
  ctx.restore();
  // tea pot & cup
  ctx.fillStyle = '#8d5c38';
  ctx.beginPath();
  ctx.ellipse(-128, -96, 28, 24, 0, 0, TAU);
  ctx.fill();
  ctx.fillRect(-142, -128, 28, 16);
  ctx.strokeStyle = '#8d5c38';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-106, -102);
  ctx.quadraticCurveTo(-80, -112, -78, -88);
  ctx.stroke();
  // warm rim light
  ctx.strokeStyle = 'rgba(255,205,124,0.6)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(12, -262);
  ctx.quadraticCurveTo(76, -250, 100, -166);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(4, -298, 44, -1.8, -0.4);
  ctx.stroke();
  ctx.restore();
}

/** Real Guo Jing, sitting in the corner with his back to us, hat on. */
function listenerGuoJing(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, t: number, alpha = 1): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.globalAlpha *= alpha;
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.36)';
  ctx.beginPath();
  ctx.ellipse(20, 8, 180, 34, 0, 0, TAU);
  ctx.fill();
  // back robe
  const back = ctx.createLinearGradient(-150, -240, 150, 40);
  back.addColorStop(0, '#1d2a3b');
  back.addColorStop(0.55, '#283a4c');
  back.addColorStop(1, '#0e141c');
  ctx.fillStyle = back;
  ctx.beginPath();
  ctx.moveTo(-158, 30);
  ctx.bezierCurveTo(-174, -48, -136, -122, -82, -154);
  ctx.quadraticCurveTo(-20, -190, 40, -152);
  ctx.bezierCurveTo(104, -118, 142, -44, 158, 30);
  ctx.closePath();
  ctx.fill();
  // collar / folds
  ctx.strokeStyle = 'rgba(232,214,184,0.24)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-30, -160);
  ctx.quadraticCurveTo(2, -130, 38, -152);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(6,9,13,0.44)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-82, -110);
  ctx.quadraticCurveTo(-104, -48, -94, 12);
  ctx.moveTo(76, -106);
  ctx.quadraticCurveTo(96, -50, 98, 14);
  ctx.stroke();
  // bamboo hat seen from behind, tilted
  ctx.save();
  ctx.translate(4, -250);
  ctx.rotate(-0.12);
  ctx.fillStyle = '#5d462d';
  ctx.beginPath();
  ctx.moveTo(-150, 18);
  ctx.quadraticCurveTo(0, -86, 150, 18);
  ctx.quadraticCurveTo(0, 68, -150, 18);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(28,18,10,0.55)';
  ctx.lineWidth = 4;
  for (let i = -5; i <= 5; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 26, 20);
    ctx.lineTo(i * 5, -38);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(244,212,150,0.4)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-142, 20);
  ctx.quadraticCurveTo(0, -44, 142, 20);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -30, 24, Math.PI, TAU);
  ctx.stroke();
  ctx.restore();
  // simple bowl held at his side
  ctx.fillStyle = '#c6986f';
  ctx.beginPath();
  ctx.ellipse(112, -40, 22, 16, -0.2, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#e2d5be';
  ctx.beginPath();
  ctx.moveTo(86, -74);
  ctx.lineTo(134, -74);
  ctx.quadraticCurveTo(130, -42, 110, -40);
  ctx.quadraticCurveTo(90, -44, 86, -74);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,244,216,0.7)';
  ctx.beginPath();
  ctx.ellipse(110, -74, 24, 7, 0, 0, TAU);
  ctx.fill();
  // warm rim from the golden legend (right side)
  ctx.strokeStyle = 'rgba(255,191,102,0.6)';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(40, -152);
  ctx.bezierCurveTo(104, -118, 142, -44, 158, 26);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,200,122,0.45)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(80, -260);
  ctx.quadraticCurveTo(150, -238, 152, -206);
  ctx.stroke();
  ctx.restore();
}

function teahouseWide(ctx: CanvasRenderingContext2D, t: number, opts: { withAudience?: boolean; legendAlpha?: number; dim?: number } = {}): void {
  const { withAudience = true, legendAlpha = 1, dim = 0 } = opts;
  fullGradient(ctx, [
    [0, '#140a07'],
    [0.26, '#2d160d'],
    [0.56, '#4f2a15'],
    [0.82, '#29130c'],
    [1, '#100807'],
  ]);
  // back wall timber framing
  ctx.fillStyle = 'rgba(10,6,4,0.46)';
  for (let i = 0; i < 5; i++) {
    ctx.fillRect(0, 150 + i * 170, 1920, 18);
  }
  for (const px of [60, 700, 1320, 1860]) {
    ctx.fillStyle = '#1c0f0a';
    ctx.fillRect(px - 16, 0, 32, 1080);
  }
  // ceiling beams
  ctx.fillStyle = '#100806';
  ctx.fillRect(0, 0, 1920, 74);
  // warm ambient
  glow(ctx, 960, 320, 700, '#ffb55c', 0.22);

  // stage curtain & platform on the left
  ctx.fillStyle = '#37100e';
  ctx.beginPath();
  ctx.moveTo(80, 110);
  ctx.lineTo(910, 130);
  ctx.lineTo(930, 840);
  ctx.lineTo(60, 860);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(226,183,108,0.3)';
  ctx.lineWidth = 3;
  ctx.strokeRect(96, 134, 800, 690);
  // curtain folds
  ctx.strokeStyle = 'rgba(12,5,5,0.34)';
  ctx.lineWidth = 6;
  for (let i = 0; i < 10; i++) {
    ctx.beginPath();
    ctx.moveTo(140 + i * 78, 132);
    ctx.quadraticCurveTo(124 + i * 80, 470, 150 + i * 78, 834);
    ctx.stroke();
  }
  // hanging plaque 说书
  ctx.save();
  ctx.translate(506, 170);
  ctx.fillStyle = '#1d0e09';
  ctx.strokeStyle = '#d2a35a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(-128, -42, 256, 84, 5);
  ctx.fill();
  ctx.stroke();
  ctx.font = font(54, 700, FONT.brush);
  ctx.fillStyle = '#efcf93';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  tracked(ctx, '说书', 0, 3, 38, { align: 'center', fill: '#efcf93' });
  ctx.restore();

  // stage floor / platform
  ctx.fillStyle = linear(ctx, 0, 820, 0, 1080, [
    [0, '#5b341d'],
    [0.3, '#3c2013'],
    [1, '#150b07'],
  ]);
  ctx.beginPath();
  ctx.moveTo(40, 858);
  ctx.lineTo(960, 834);
  ctx.lineTo(1060, 1080);
  ctx.lineTo(-40, 1080);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(239,196,120,0.36)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(46, 858);
  ctx.lineTo(960, 834);
  ctx.stroke();
  // stage front lanterns
  for (const [lx, ly] of [[116, 570], [870, 520]] as Array<[number, number]>) {
    ctx.strokeStyle = '#1a0c08';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(lx, 120);
    ctx.lineTo(lx, ly - 40);
    ctx.stroke();
    glow(ctx, lx, ly, 150, '#ffad55', 0.44);
    ctx.fillStyle = '#df923e';
    ctx.beginPath();
    ctx.ellipse(lx, ly, 26, 37, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,240,198,0.72)';
    ctx.beginPath();
    ctx.ellipse(lx - 5, ly, 9, 19, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#6e2b1a';
    ctx.fillRect(lx - 15, ly - 42, 30, 7);
    ctx.fillRect(lx - 15, ly + 35, 30, 7);
  }

  // legend projection area on the right wall
  ctx.save();
  ctx.beginPath();
  ctx.rect(930, 74, 990, 940);
  ctx.clip();
  // subtle projection screen border (lattice)
  ctx.strokeStyle = 'rgba(238,196,124,0.14)';
  ctx.lineWidth = 4;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(1000 + i * 155, 78);
    ctx.lineTo(1000 + i * 155, 860);
    ctx.stroke();
  }
  ctx.restore();

  // right-wall dressing: lattice window, hanging calligraphy scrolls, tea shelves
  // (gives the wall life before the legend blooms, and sits quietly under it afterwards)
  ctx.save();
  // round moon window with a lattice frame
  {
    const wx = 1608;
    const wy = 320;
    const wr = 136;
    glow(ctx, wx, wy, wr * 1.9, '#ffb45a', 0.16);
    ctx.fillStyle = linear(ctx, 0, wy - wr, 0, wy + wr, [
      [0, '#0c1d33'],
      [0.55, '#1a3c5e'],
      [0.86, '#4a6472'],
      [1, '#a8794c'],
    ]);
    ctx.beginPath();
    ctx.arc(wx, wy, wr, 0, TAU);
    ctx.fill();
    // moon & clouds in the window
    glow(ctx, wx + 42, wy - 46, 62, '#e9f0f6', 0.5);
    ctx.fillStyle = 'rgba(238,243,238,0.92)';
    ctx.beginPath();
    ctx.arc(wx + 42, wy - 46, 26, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(12,22,36,0.9)';
    ctx.beginPath();
    ctx.arc(wx + 54, wy - 54, 24, 0, TAU);
    ctx.fill();
    for (let i = 0; i < 14; i++) {
      const sx = wx - 100 + rand(131, i) * 200;
      const sy = wy - 100 + rand(133, i) * 150;
      if (Math.hypot(sx - wx, sy - wy) > wr - 12) continue;
      ctx.fillStyle = `rgba(230,240,250,${0.3 + rand(135, i) * 0.5})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 1.4, 0, TAU);
      ctx.fill();
    }
    cloudBand(ctx, wx - 120, wy + 50, 240, 44, '#8fa8bc', 0.22, 21);
    // far rooftops inside the window
    ctx.save();
    ctx.beginPath();
    ctx.arc(wx, wy, wr - 2, 0, TAU);
    ctx.clip();
    ctx.fillStyle = 'rgba(6,12,20,0.9)';
    for (let i = 0; i < 4; i++) {
      const bx = wx - 110 + i * 62;
      const bh = 34 + (i % 2) * 26;
      ctx.fillRect(bx, wy + wr - bh, 48, bh);
      ctx.beginPath();
      ctx.moveTo(bx - 8, wy + wr - bh + 4);
      ctx.quadraticCurveTo(bx + 24, wy + wr - bh - 22, bx + 56, wy + wr - bh + 4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(246,184,96,0.7)';
      ctx.fillRect(bx + 16, wy + wr - bh + 12, 10, 10);
      ctx.fillStyle = 'rgba(6,12,20,0.9)';
    }
    ctx.restore();
    // lattice ring + cross bars
    ctx.strokeStyle = '#2a160d';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(wx, wy, wr, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(232,188,112,0.7)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(wx, wy, wr - 9, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(42,22,13,0.92)';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(wx - wr, wy);
    ctx.lineTo(wx + wr, wy);
    ctx.moveTo(wx, wy - wr);
    ctx.lineTo(wx, wy + wr);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(232,188,112,0.36)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(wx, wy, wr * 0.52, 0, TAU);
    ctx.stroke();
  }
  // hanging calligraphy scrolls on the wall
  const scrolls: Array<[number, number, string, number]> = [
    [1016, 168, '话说天下', 0],
    [1128, 128, '英雄少年', 1],
  ];
  scrolls.forEach(([sx, sy, txt, idx]) => {
    const sw = 74;
    const sh = 300;
    const swy = Math.sin(t * 1.1 + idx * 1.7) * 4;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(swy * 0.004);
    // cord
    ctx.strokeStyle = '#2a1a10';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -sy + 74);
    ctx.lineTo(0, 0);
    ctx.stroke();
    // paper
    ctx.fillStyle = 'rgba(12,7,5,0.5)';
    ctx.fillRect(-sw / 2 + 6, 8, sw, sh);
    ctx.fillStyle = linear(ctx, -sw / 2, 0, sw / 2, 0, [
      [0, '#c9b58c'],
      [0.2, '#eadcbc'],
      [0.8, '#e2d2ae'],
      [1, '#bda67c'],
    ]);
    ctx.fillRect(-sw / 2, 0, sw, sh);
    // rollers
    ctx.fillStyle = '#3a2112';
    ctx.beginPath();
    ctx.roundRect(-sw / 2 - 10, -10, sw + 20, 14, 6);
    ctx.roundRect(-sw / 2 - 10, sh - 4, sw + 20, 14, 6);
    ctx.fill();
    ctx.fillStyle = '#b8894a';
    ctx.fillRect(-sw / 2 - 10, -8, sw + 20, 3);
    ctx.fillRect(-sw / 2 - 10, sh - 2, sw + 20, 3);
    // text
    ctx.font = font(42, 700, FONT.brush);
    ctx.fillStyle = 'rgba(54,30,18,0.86)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    Array.from(txt).forEach((ch, i) => ctx.fillText(ch, 0, 48 + i * 64));
    // small red seal
    ctx.fillStyle = 'rgba(160,44,32,0.85)';
    ctx.fillRect(sw / 2 - 24, sh - 46, 15, 15);
    ctx.restore();
  });
  // low tea shelf with jars at the right edge
  {
    const sx = 1730;
    const sy = 700;
    ctx.fillStyle = '#1c0e09';
    ctx.fillRect(sx, sy, 170, 14);
    ctx.fillRect(sx, sy + 86, 170, 14);
    ctx.fillStyle = 'rgba(232,188,112,0.4)';
    ctx.fillRect(sx, sy, 170, 3);
    const jars: Array<[number, number, number, string]> = [
      [sx + 30, sy, 26, '#6e4a30'],
      [sx + 82, sy, 20, '#3d5a52'],
      [sx + 132, sy, 28, '#7a3a26'],
      [sx + 44, sy + 86, 22, '#58402c'],
      [sx + 106, sy + 86, 26, '#6b2f22'],
      [sx + 152, sy + 86, 16, '#3a4e4a'],
    ];
    for (const [jx, jy, jr, jc] of jars) {
      ctx.fillStyle = jc;
      ctx.beginPath();
      ctx.ellipse(jx, jy - jr * 0.6, jr, jr * 0.8, 0, 0, TAU);
      ctx.fill();
      ctx.fillRect(jx - jr * 0.4, jy - jr * 1.7, jr * 0.8, jr * 0.6);
      ctx.fillStyle = 'rgba(255,214,150,0.22)';
      ctx.beginPath();
      ctx.ellipse(jx - jr * 0.3, jy - jr * 0.8, jr * 0.22, jr * 0.42, 0.2, 0, TAU);
      ctx.fill();
      ctx.fillStyle = 'rgba(206,60,44,0.8)';
      ctx.beginPath();
      ctx.ellipse(jx, jy - jr * 1.7, jr * 0.42, jr * 0.18, 0, 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();

  // the legend (revealed after 104.84, amplified after 108.71)
  const lr = smoothstep(104.85, 106.2, t);
  const la = smoothstep(108.7, 109.6, t);
  if (lr > 0.001) {
    legendMural(ctx, t, lr, la, legendAlpha);
  }

  // storyteller and his table
  const sinceHit = t - 100.968;
  const hitLift = sinceHit >= 0 && sinceHit < 0.55 ? Math.max(0, 1 - sinceHit / 0.3) : 0;
  storytellerFigure(ctx, 510, 780, 1.48, t, hitLift, 1);

  // floating golden strokes from storyteller toward the legend
  if (t > 104.6 && t < 112.6) {
    for (let i = 0; i < 16; i++) {
      const ph = (t * (0.35 + rand(11, i) * 0.2) + rand(12, i)) % 1;
      const x0 = 700 + (rand(13, i) - 0.5) * 180;
      const y0 = 470 + (rand(14, i) - 0.5) * 130;
      const x1 = 1020 + rand(15, i) * 620;
      const y1 = 230 + rand(16, i) * 460;
      const px = lerp(x0, x1, ease.inOutCubic(ph));
      const py = lerp(y0, y1, ease.inOutCubic(ph)) + Math.sin(ph * Math.PI) * 40;
      ctx.save();
      ctx.globalAlpha = Math.sin(ph * Math.PI) * 0.65;
      ctx.strokeStyle = '#ffe0a1';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + 24, py - 10);
      ctx.stroke();
      ctx.restore();
    }
  }

  // audience silhouettes
  if (withAudience) {
    crowd(ctx, { x0: 360, x1: 1010, yBase: 1010, count: 11, seed: 41, color: '#0d0706', alpha: 0.93, minH: 150, maxH: 222, t, bob: 2, arms: 0.1, hats: 0.34, rim: '#f2be74', rimAlpha: 0.26 });
    crowd(ctx, { x0: 1430, x1: 1920, yBase: 1000, count: 8, seed: 47, color: '#0d0706', alpha: 0.9, minH: 150, maxH: 220, t, bob: 2, arms: 0.14, hats: 0.32, rim: '#f2be74', rimAlpha: 0.24 });
    // some listeners with their cups, delighted
    for (let i = 0; i < 6; i++) {
      const lx = 470 + i * 88 + (i % 2) * 18;
      const ly = 842 + (i % 3) * 20 + Math.sin(t * 1.8 + i) * 4;
      glow(ctx, lx, ly, 46, '#ffc375', 0.3);
      ctx.fillStyle = '#e1b373';
      ctx.beginPath();
      ctx.moveTo(lx - 14, ly - 26);
      ctx.lineTo(lx + 14, ly - 26);
      ctx.lineTo(lx + 9, ly);
      ctx.lineTo(lx - 9, ly);
      ctx.closePath();
      ctx.fill();
    }
  }

  // real Guo Jing, small in the left foreground, listening
  listenerGuoJing(ctx, 196, 1016, 1.32, t, 1);

  // smoke / haze / dust
  dots(ctx, t, 57, 44, { x0: 80, x1: 1860, y0: 130, y1: 880, color: '#ffd591', alpha: 0.34, minR: 0.7, maxR: 2.6, driftX: 9, driftY: -12, twinkle: 0.8 });
  // bottom fade for legibility
  ctx.fillStyle = linear(ctx, 0, 760, 0, 1080, [
    [0, 'rgba(6,3,2,0)'],
    [0.5, 'rgba(6,3,2,0.45)'],
    [1, 'rgba(6,3,2,0.88)'],
  ]);
  ctx.fillRect(0, 740, 1920, 340);
  if (dim > 0) {
    ctx.fillStyle = `rgba(5,7,12,${dim})`;
    ctx.fillRect(0, 0, 1920, 1080);
  }
}

function closeupScene(ctx: CanvasRenderingContext2D, t: number): void {
  fullGradient(ctx, [
    [0, '#110908'],
    [0.35, '#2b1510'],
    [0.7, '#432012'],
    [1, '#0e0706'],
  ]);
  // blurred golden legend on the right: the myth keeps shining behind him
  ctx.save();
  ctx.globalAlpha = 0.5;
  legendMural(ctx, t, 1, 1, 0.5);
  ctx.restore();
  // heavy left/dark gradient to give him weight
  ctx.fillStyle = linear(ctx, 0, 0, 1100, 0, [
    [0, 'rgba(6,4,4,0.86)'],
    [0.6, 'rgba(6,4,4,0.4)'],
    [1, 'rgba(6,4,4,0)'],
  ]);
  ctx.fillRect(0, 0, 1200, 1080);
  // bokeh lanterns
  glow(ctx, 260, 260, 170, '#ffb35c', 0.32);
  glow(ctx, 1120, 200, 190, '#ffc16a', 0.26);
  glow(ctx, 1500, 760, 220, '#ffd48a', 0.2);

  // real Guo Jing in the foreground, wearing his hat
  const pull = smoothstep(112.95, 113.72, t);
  ctx.save();
  // slight push-in
  const zoom = lerp(1.0, 1.045, smoothstep(112.55, 114.2, t));
  ctx.translate(640, 470);
  ctx.scale(zoom, zoom);
  ctx.translate(-640, -470);
  // drop shadow / body grounding
  glow(ctx, 600, 560, 400, '#000000', 0.3);
  guoJingBust(ctx, 610, 486, 2.06, {
    hat: true,
    hatPull: pull,
    smile: -0.72,
    rim: '#ffd188',
    rimAlpha: 0.9,
    rimSide: 'right',
    t,
  });
  // warm rim overlay on the right side of the hat / shoulders (the myth's light)
  ctx.globalCompositeOperation = 'screen';
  glow(ctx, 1130, 330, 340, '#ffbe6c', 0.2);
  ctx.restore();
  // foreground tea cup silhouette on a table edge
  ctx.fillStyle = '#080505';
  ctx.beginPath();
  ctx.roundRect(0, 940, 1920, 140, 0);
  ctx.fill();
  ctx.fillStyle = '#d5c3a7';
  ctx.beginPath();
  ctx.moveTo(150, 902);
  ctx.lineTo(238, 902);
  ctx.quadraticCurveTo(232, 958, 194, 962);
  ctx.quadraticCurveTo(156, 958, 150, 902);
  ctx.fill();
  glow(ctx, 194, 850, 70, '#ffd39c', 0.22);
  // soft steam from the cup
  ctx.strokeStyle = 'rgba(240,224,196,0.2)';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  for (let k = 0; k < 2; k++) {
    ctx.beginPath();
    ctx.moveTo(186 + k * 22, 884);
    ctx.bezierCurveTo(158 + k * 22, 822 + Math.sin(t * 1.4 + k) * 16, 212 + k * 22, 764, 190 + k * 22, 704);
    ctx.stroke();
  }
  // heavy shadow / vignette on right to make the text zone quiet
  ctx.fillStyle = radial(ctx, 650, 500, 380, 650, 500, 1250, [
    [0, 'rgba(0,0,0,0)'],
    [0.7, 'rgba(5,3,3,0.22)'],
    [1, 'rgba(5,3,3,0.82)'],
  ]);
  ctx.fillRect(0, 0, 1920, 1080);
}

function doorwayScene(ctx: CanvasRenderingContext2D, t: number): void {
  const u = clamp((t - 114.05) / (116.316 - 114.05));
  fullGradient(ctx, [
    [0, '#090706'],
    [0.45, '#2a150d'],
    [0.75, '#32180e'],
    [1, '#0a0606'],
  ]);
  // warm teahouse interior on the left, legend light dimly behind
  ctx.save();
  ctx.globalAlpha = 0.55;
  legendMural(ctx, t, 1, 1, 0.5);
  ctx.restore();
  ctx.fillStyle = linear(ctx, 0, 0, 1120, 0, [
    [0, 'rgba(8,5,4,0.8)'],
    [0.62, 'rgba(8,5,4,0.34)'],
    [1, 'rgba(8,5,4,0)'],
  ]);
  ctx.fillRect(0, 0, 1260, 1080);
  // the audience he is leaving behind, still watching the golden legend
  crowd(ctx, { x0: 60, x1: 1040, yBase: 1012, count: 13, seed: 43, color: '#0c0706', alpha: 0.9, minH: 160, maxH: 240, t, bob: 2, arms: 0.12, hats: 0.34, rim: '#f2be74', rimAlpha: 0.26 });
  // a few warm lanterns in the hall
  for (const [lx, ly] of [[250, 280], [690, 230], [970, 340]] as Array<[number, number]>) {
    glow(ctx, lx, ly + Math.sin(t * 1.3 + lx) * 5, 150, '#ffad55', 0.34);
    ctx.fillStyle = '#df9340';
    ctx.beginPath();
    ctx.ellipse(lx, ly, 22, 32, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,240,198,0.7)';
    ctx.beginPath();
    ctx.ellipse(lx - 4, ly, 8, 16, 0, 0, TAU);
    ctx.fill();
  }
  // wooden pillars of the teahouse
  for (const [px, pw] of [[120, 70], [860, 52]] as Array<[number, number]>) {
    const pg = ctx.createLinearGradient(px - pw / 2, 0, px + pw / 2, 0);
    pg.addColorStop(0, '#120907');
    pg.addColorStop(0.5, '#4a2714');
    pg.addColorStop(1, '#140a07');
    ctx.fillStyle = pg;
    ctx.fillRect(px - pw / 2, 0, pw, 1080);
  }
  // doorway opening to the cool night
  const dx = 1130;
  const dy = 122;
  const dw = 570;
  const dh = 836;
  // cold light spill
  glow(ctx, dx + dw / 2, dy + dh * 0.5, 620, '#7fb5e6', 0.3);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(dx, dy, dw, dh, 6);
  ctx.clip();
  fullGradient(ctx, [
    [0, '#061326'],
    [0.45, '#0e2e55'],
    [0.78, '#1f527f'],
    [1, '#3b6c8c'],
  ], 1920, 1080);
  // recenter the sky gradient in the door: overlay the clip area with own gradient
  ctx.fillStyle = linear(ctx, 0, dy, 0, dy + dh, [
    [0, '#051124'],
    [0.42, '#0d2a50'],
    [0.76, '#1e4e7d'],
    [1, '#4d7b98'],
  ]);
  ctx.fillRect(dx, dy, dw, dh);
  stars(ctx, t, 77, 90, dy + dh * 0.7, 0.86);
  // moon
  glow(ctx, dx + dw * 0.68, dy + 190, 200, '#c2dff5', 0.36);
  ctx.fillStyle = 'rgba(236,242,240,0.9)';
  ctx.beginPath();
  ctx.arc(dx + dw * 0.68, dy + 190, 42, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(8,24,46,0.9)';
  ctx.beginPath();
  ctx.arc(dx + dw * 0.68 + 16, dy + 178, 39, 0, TAU);
  ctx.fill();
  // far city wall silhouette in the doorway
  ctx.fillStyle = '#0a1c2e';
  ctx.beginPath();
  ctx.moveTo(dx, dy + dh - 170);
  for (let x = dx; x <= dx + dw; x += 26) {
    const y = dy + dh - 170 - 26 * Math.sin((x - dx) * 0.01 + 0.5) - 14 * Math.sin((x - dx) * 0.027);
    ctx.lineTo(x, y);
  }
  ctx.lineTo(dx + dw, dy + dh);
  ctx.lineTo(dx, dy + dh);
  ctx.closePath();
  ctx.fill();
  // beacon fire far away
  glow(ctx, dx + 388, dy + dh - 230, 96, '#ff9b4d', 0.38);
  ctx.fillStyle = 'rgba(255,160,84,0.78)';
  ctx.beginPath();
  ctx.ellipse(dx + 388, dy + dh - 228, 9, 15, 0.1, 0, TAU);
  ctx.fill();
  // drifting snow outside
  for (let i = 0; i < 40; i++) {
    const sx = dx + ((rand(81, i) * dw + t * (18 + rand(82, i) * 26)) % dw);
    const sy = dy + ((rand(83, i) * dh + t * (26 + rand(84, i) * 34)) % dh);
    ctx.fillStyle = rgba('#e6f1fb', 0.26 + rand(85, i) * 0.5);
    ctx.beginPath();
    ctx.arc(sx, sy, 1 + rand(86, i) * 1.8, 0, TAU);
    ctx.fill();
  }
  // cool fog rising at the threshold
  const fog = ctx.createLinearGradient(0, dy + dh - 220, 0, dy + dh);
  fog.addColorStop(0, 'rgba(130,176,208,0)');
  fog.addColorStop(1, 'rgba(130,176,208,0.32)');
  ctx.fillStyle = fog;
  ctx.fillRect(dx, dy + dh - 220, dw, 220);
  ctx.restore();
  // door frame
  ctx.strokeStyle = '#180d09';
  ctx.lineWidth = 36;
  ctx.strokeRect(dx - 14, dy - 14, dw + 28, dh + 28);
  ctx.strokeStyle = 'rgba(224,180,106,0.32)';
  ctx.lineWidth = 3;
  ctx.strokeRect(dx - 34, dy - 34, dw + 68, dh + 68);
  // gold/blue threshold light strip
  ctx.fillStyle = 'rgba(7,5,5,0.86)';
  ctx.fillRect(0, dy + dh + 6, 1920, 1080 - (dy + dh + 6));

  // Guo Jing walking out, hat pulled low, back to us; he faces right, toward the blue
  const walkP = ease.inOutSine(clamp((t - 114.05) / 2.05));
  const gx = lerp(1000, 1390, walkP);
  const gy = 978;
  ctx.save();
  // long shadow cast into the teahouse
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.moveTo(gx - 40, gy - 4);
  ctx.lineTo(gx + 70, gy - 10);
  ctx.lineTo(gx - 240, gy + 76);
  ctx.lineTo(gx - 420, gy + 60);
  ctx.closePath();
  ctx.fill();
  guoJing(ctx, gx, gy, 1.42, {
    color: '#2c3f53',
    color2: '#0d141d',
    rim: '#e7f2ff',
    rimAlpha: 0.62,
    hat: true,
    cloak: true,
    pose: 'walk',
    flip: true,
    t,
    phase: 0.4,
  });
  // cold light from the doorway washing soft over his front
  ctx.globalCompositeOperation = 'screen';
  glow(ctx, gx + 76, gy - 230, 190, '#8fc4ee', 0.22);
  ctx.restore();

  // blue snow/motes drifting into the warm room
  for (let i = 0; i < 28; i++) {
    const ph = (t * (0.16 + rand(91, i) * 0.2) + rand(92, i)) % 1;
    const px = 1120 + rand(93, i) * 560 - ph * 360;
    const py = 250 + rand(94, i) * 560 + ph * 220;
    ctx.fillStyle = rgba('#c7def4', (1 - ph) * 0.36);
    ctx.beginPath();
    ctx.arc(px, py, 1.4 + rand(95, i) * 2.2, 0, TAU);
    ctx.fill();
  }
  // darkened floor / vignette
  ctx.fillStyle = linear(ctx, 0, 780, 0, 1080, [
    [0, 'rgba(4,4,6,0)'],
    [1, 'rgba(4,4,6,0.86)'],
  ]);
  ctx.fillRect(0, 760, 1920, 320);
  ctx.fillStyle = radial(ctx, 1040, 520, 380, 1040, 520, 1250, [
    [0, 'rgba(0,0,0,0)'],
    [0.72, 'rgba(3,4,7,0.2)'],
    [1, 'rgba(3,4,7,0.78)'],
  ]);
  ctx.fillRect(0, 0, 1920, 1080);
}

export function drawStoryteller(f: Frame, t: number): void {
  const ctx = f.ctx;
  fillAll(ctx, '#070505');

  // wide scene: 100.968 → 112.55
  if (t < 112.86) {
    const outA = 1 - smoothstep(112.46, 112.84, t);
    ctx.save();
    // woodblock shockwave shake
    const sh = t >= 100.968 ? Math.exp(-(t - 100.968) * 8) : 0;
    ctx.translate(Math.sin(t * 68) * 9 * sh, Math.cos(t * 51) * 7 * sh);
    teahouseWide(ctx, t, { withAudience: true, legendAlpha: 1, dim: 0 });
    // woodblock "啪" burst + shock rings
    if (t >= 100.9 && t < 103.0) {
      const age = t - 100.968;
      // rings from the clapper
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let k = 0; k < 3; k++) {
        const rp = clamp((age - k * 0.08) / 0.72);
        if (rp <= 0 || rp >= 1) continue;
        ctx.strokeStyle = `rgba(255,226,164,${(1 - rp) * 0.6})`;
        ctx.lineWidth = (1 - rp) * 22 + 3;
        ctx.beginPath();
        ctx.ellipse(674, 640, 60 + rp * 780, 34 + rp * 340, 0, 0, TAU);
        ctx.stroke();
      }
      ctx.restore();
      const pop = t >= 100.968 ? ease.outElastic(clamp(age / 0.35)) : 0;
      const fade = 1 - smoothstep(0.6, 1.05, age);
      if (pop > 0.01 && fade > 0.01) {
        ctx.save();
        ctx.translate(790, 358);
        ctx.rotate(-0.12);
        ctx.globalAlpha = fade;
        ctx.scale(0.6 + pop * 0.4, 0.6 + pop * 0.4);
        glow(ctx, 0, 0, 260, '#ffd27c', 0.38);
        inkSplatter(ctx, 0, 10, 180, '#f3d18e', 0.5, 13, 16);
        ctx.font = font(240, 400, FONT.brush);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = 'rgba(18,8,5,0.5)';
        ctx.fillText('啪', 10, 12);
        ctx.fillStyle = linear(ctx, 0, -110, 0, 110, [
          [0, '#fff0c2'],
          [0.55, '#f2c96e'],
          [1, '#b77d30'],
        ]);
        ctx.fillText('啪', 0, 0);
        ctx.restore();
        // dust and sparks
        stampBurst(ctx, 680, 620, t, 100.968, 220, '#ffe0a3', 9);
      }
    }
    ctx.restore();
    // fade out wide
    if (outA < 0.999) {
      ctx.fillStyle = `rgba(7,5,5,${1 - outA})`;
      ctx.fillRect(0, 0, 1920, 1080);
    }
  }

  // close-up: 112.55 → 114.2
  if (t > 112.42 && t < 114.52) {
    const a = smoothstep(112.46, 112.84, t) * (1 - smoothstep(114.06, 114.44, t));
    ctx.save();
    ctx.globalAlpha = a;
    closeupScene(ctx, t);
    ctx.restore();
  }

  // doorway / leaving: 114.05 → 116.316
  if (t > 114.0) {
    const a = smoothstep(114.06, 114.44, t);
    ctx.save();
    ctx.globalAlpha = a;
    doorwayScene(ctx, t);
    ctx.restore();
  }
}
