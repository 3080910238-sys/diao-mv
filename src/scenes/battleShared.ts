import { TAU, clamp, lerp, rand, rgba, smoothstep } from '../engine/util';
import { C, glow, stars, cloudBand, eagle, snow, flame, rays } from '../art/common';

/** Enemy host massed on the horizon beyond Xiangyang's wall. */
export function enemyHost(ctx: CanvasRenderingContext2D, t: number, alpha = 1, yBase = 774): void {
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  // ground far line
  ctx.fillStyle = 'rgba(8,14,22,0.9)';
  ctx.beginPath();
  ctx.moveTo(0, yBase + 26);
  for (let x = 0; x <= 1920; x += 26) {
    ctx.lineTo(x, yBase - 16 * Math.sin(x * 0.004 + 0.7) - 8 * Math.sin(x * 0.013));
  }
  ctx.lineTo(1920, yBase + 50);
  ctx.lineTo(0, yBase + 50);
  ctx.closePath();
  ctx.fill();
  // dense army silhouette right behind the ridge
  for (let layer = 0; layer < 2; layer++) {
    ctx.fillStyle = layer === 0 ? 'rgba(8,14,24,0.72)' : 'rgba(5,10,17,0.9)';
    for (let i = 0; i < 60; i++) {
      const x = (i / 60) * 2000 - 40 + rand(3 + layer, i) * 22;
      const h = (layer === 0 ? 24 : 38) + rand(5 + layer, i) * 30;
      const y = yBase + (layer === 0 ? -6 : 4) + rand(7 + layer, i) * 10;
      // torso
      ctx.beginPath();
      ctx.roundRect(x - 10, y - h, 20, h, 5);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, y - h - 7, 9, 0, TAU);
      ctx.fill();
      // upright spear
      ctx.strokeStyle = ctx.fillStyle;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(x + (layer ? 9 : -9), y + 6);
      ctx.lineTo(x + (layer ? 13 : -14) + (rand(9 + i, i) - 0.5) * 14, y - h - 58 - rand(11, i) * 40);
      ctx.stroke();
    }
  }
  // war banners along the line
  for (let i = 0; i < 11; i++) {
    const bx = 80 + i * 174 + (rand(13, i) - 0.5) * 60;
    const by = yBase - 10 - rand(15, i) * 12;
    const bh = 130 + rand(17, i) * 74;
    const sway = Math.sin(t * 1.7 + i * 0.9) * 0.08;
    ctx.strokeStyle = '#050a11';
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(bx, by + 14);
    ctx.lineTo(bx, by - bh);
    ctx.stroke();
    ctx.save();
    ctx.translate(bx, by - bh);
    ctx.rotate(sway);
    ctx.fillStyle = i % 3 === 0 ? 'rgba(65,19,18,0.95)' : 'rgba(8,14,22,0.96)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(74, 8);
    ctx.lineTo(54, 34);
    ctx.lineTo(6, 64);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(198,161,98,0.28)';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    // emblem mark
    ctx.fillStyle = 'rgba(198,161,98,0.36)';
    ctx.beginPath();
    ctx.arc(26, 24, 11, 0, TAU);
    ctx.stroke();
    ctx.restore();
  }
  // torch & campfire points
  for (let i = 0; i < 26; i++) {
    const fx = 30 + rand(19, i) * 1880;
    const fy = yBase - 10 + rand(21, i) * 26;
    const fl = 0.6 + 0.4 * Math.sin(t * (4 + rand(23, i) * 5) + i * 1.7);
    glow(ctx, fx, fy, 38 + rand(25, i) * 34, '#ff9845', 0.42 * fl);
    ctx.fillStyle = 'rgba(255,188,102,0.92)';
    ctx.beginPath();
    ctx.ellipse(fx, fy, 3, 5, 0, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

/** The top of Xiangyang's wall: crenellations, snow-dusted stone walkway. */
export function wallWalk(ctx: CanvasRenderingContext2D, t: number, opts: { warm?: number; fore?: boolean } = {}): void {
  const { warm = 0, fore = true } = opts;
  // merlons: draw gaps so the enemy host remains visible in between
  const merlonW = 152;
  const gapW = 44;
  const period = merlonW + gapW;
  const topY = 786;
  for (let i = -1; i < 13; i++) {
    const x = i * period + 20;
    const g = ctx.createLinearGradient(0, topY, 0, topY + 140);
    g.addColorStop(0, '#3a4955');
    g.addColorStop(0.35, '#25333e');
    g.addColorStop(1, '#111b24');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(x, topY, merlonW, 126, 5);
    ctx.fill();
    // top snow/light edge
    ctx.fillStyle = `rgba(225,235,238,${0.34 + warm * 0.14})`;
    ctx.beginPath();
    ctx.roundRect(x, topY, merlonW, 10, 5);
    ctx.fill();
    // brick seams
    ctx.strokeStyle = 'rgba(8,12,17,0.36)';
    ctx.lineWidth = 3;
    for (let r = 0; r < 2; r++) {
      ctx.beginPath();
      ctx.moveTo(x + 6, topY + 42 + r * 40);
      ctx.lineTo(x + merlonW - 6, topY + 42 + r * 40);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(x + merlonW * 0.5, topY + 10);
    ctx.lineTo(x + merlonW * 0.5, topY + 42);
    ctx.moveTo(x + merlonW * 0.3, topY + 42);
    ctx.lineTo(x + merlonW * 0.3, topY + 82);
    ctx.moveTo(x + merlonW * 0.7, topY + 82);
    ctx.lineTo(x + merlonW * 0.7, topY + 122);
    ctx.stroke();
    // warm rim from dawn
    ctx.strokeStyle = `rgba(255,203,132,${0.2 + warm * 0.22})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + merlonW - 2, topY + 14);
    ctx.lineTo(x + merlonW - 2, topY + 120);
    ctx.stroke();
    // snow patches
    ctx.fillStyle = 'rgba(216,230,238,0.2)';
    ctx.beginPath();
    ctx.ellipse(x + merlonW * 0.32, topY + 11, 42, 6, 0, 0, TAU);
    ctx.fill();
  }
  if (fore) {
    // lower wall body / walkway
    const g2 = ctx.createLinearGradient(0, 872, 0, 1080);
    g2.addColorStop(0, '#263540');
    g2.addColorStop(0.35, '#1a2630');
    g2.addColorStop(1, '#070c12');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 880, 1920, 200);
    ctx.fillStyle = `rgba(238,214,172,${0.22 + warm * 0.14})`;
    ctx.fillRect(0, 880, 1920, 4);
    // flagstones
    ctx.strokeStyle = 'rgba(7,11,16,0.36)';
    ctx.lineWidth = 3;
    for (let r = 0; r < 3; r++) {
      ctx.beginPath();
      ctx.moveTo(0, 926 + r * 52);
      ctx.lineTo(1920, 926 + r * 52);
      ctx.stroke();
    }
    for (let i = 0; i < 9; i++) {
      const x = ((i * 260 + 80) % 2100) - 60;
      ctx.beginPath();
      ctx.moveTo(x, 884);
      ctx.lineTo(x - 24, 1080);
      ctx.stroke();
    }
    // thin snow drifts on walkway
    ctx.fillStyle = 'rgba(208,224,236,0.13)';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.ellipse(180 + i * 420, 1028 + (i % 2) * 20, 190, 20, -0.03, 0, TAU);
      ctx.fill();
    }
  }
}

/** Atmospheric sky + battlefield above the wall. Returns nothing; draws full screen above y≈880. */
export function dawnBattlefield(
  ctx: CanvasRenderingContext2D,
  t: number,
  opts: { warm?: number; crimson?: number; hostAlpha?: number; eagleAlpha?: number; eagleX?: number; eagleY?: number; eagleS?: number } = {},
): void {
  const { warm = 0.3, crimson = 0, hostAlpha = 1, eagleAlpha = 0, eagleX = 1020, eagleY = 300, eagleS = 230 } = opts;
  const w = smoothstep(0, 1, clamp(warm));
  const c = smoothstep(0, 1, clamp(crimson));
  // sky
  const g = ctx.createLinearGradient(0, 0, 0, 860);
  g.addColorStop(0, c > 0.05 ? '#120b16' : '#05132a');
  g.addColorStop(0.28, c > 0.05 ? '#35161b' : '#0f3058');
  g.addColorStop(0.58, c > 0.05 ? '#6e2a24' : `rgb(${Math.round(lerp(35, 80, w))},${Math.round(lerp(72, 100, w))},${Math.round(lerp(105, 126, w))})`);
  g.addColorStop(0.8, c > 0.05 ? '#a44a2f' : `rgb(${Math.round(lerp(96, 224, w))},${Math.round(lerp(118, 156, w))},${Math.round(lerp(138, 112, w))})`);
  g.addColorStop(0.9, c > 0.05 ? '#3a1718' : '#1a2430');
  g.addColorStop(1, '#0a1018');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1920, 900);
  // stars above the paling sky
  stars(ctx, t, 21, 90, 450, 0.55 * (1 - w * 0.5));
  // dawn sun behind clouds near horizon
  const sunX = 880;
  const sunY = 706;
  if (w > 0.02) {
    glow(ctx, sunX, sunY, 580, '#ffd28b', 0.34 * w);
    rays(ctx, sunX, sunY, 1050, 18, '#ffe2a8', 0.12 * w, t * 0.05, 0.06, 5, 0.3);
    ctx.fillStyle = `rgba(255,232,186,${0.72 * w})`;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 70, 0, TAU);
    ctx.fill();
  }
  // clouds streaking
  cloudBand(ctx, 80, 290, 720, 96, c > 0.2 ? '#9d6b64' : '#a9c1d6', 0.18, 4);
  cloudBand(ctx, 940, 230, 760, 100, c > 0.2 ? '#9d6b64' : '#a9c1d6', 0.16, 9);
  cloudBand(ctx, 1420, 390, 560, 86, c > 0.2 ? '#9d6b64' : '#a9c1d6', 0.13, 12);
  // distant mountains (ink silhouette)
  ctx.fillStyle = 'rgba(11,25,42,0.72)';
  ctx.beginPath();
  ctx.moveTo(0, 700);
  for (let x = 0; x <= 1920; x += 26) {
    ctx.lineTo(x, 700 - 82 * Math.abs(Math.sin(x * 0.0021 + 0.7)) ** 1.4 - 28 * Math.sin(x * 0.0074));
  }
  ctx.lineTo(1920, 800);
  ctx.lineTo(0, 800);
  ctx.closePath();
  ctx.fill();
  // fire-lit smoke columns behind the army
  for (let i = 0; i < 6; i++) {
    const sx = 240 + i * 300;
    const sg = ctx.createLinearGradient(sx, 720, sx + 110, 320);
    sg.addColorStop(0, 'rgba(20,14,16,0.54)');
    sg.addColorStop(1, 'rgba(20,14,16,0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.moveTo(sx - 60, 730);
    ctx.quadraticCurveTo(sx - 24 + Math.sin(t * 0.6 + i) * 30, 520, sx + 34, 330 + (i % 3) * 40);
    ctx.quadraticCurveTo(sx + 82, 540, sx + 90, 730);
    ctx.closePath();
    ctx.fill();
  }
  // ominous red glow over the army when crimson
  if (c > 0.02) {
    glow(ctx, 960, 760, 700, '#d04c2c', 0.24 * c);
  }
  enemyHost(ctx, t, hostAlpha, 768);

  // white eagle in the sky
  if (eagleAlpha > 0.01) {
    glow(ctx, eagleX + 20, eagleY + 6, 260, '#fff0d2', 0.26 * eagleAlpha);
    eagle(ctx, eagleX, eagleY + Math.sin(t * 0.8) * 10, eagleS, {
      flap: t * 1.8,
      rot: -0.06,
      color: '#fffdf6',
      glow: '#e6f2ff',
      glowAlpha: 0.5,
      alpha: eagleAlpha,
    });
  }
}
