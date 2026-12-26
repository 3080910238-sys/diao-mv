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

export function goldDragon(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number, t: number, alpha: number, reveal: number): void {
  if (alpha <= 0.01 || reveal <= 0.001) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  ctx.globalAlpha *= alpha;
  const sway = Math.sin(t * 1.4) * 12;

  const bodyPath = new Path2D();
  bodyPath.moveTo(-370, 280);
  bodyPath.bezierCurveTo(-500, 90, -360, -320, -90, -324 + sway * 0.2);
  bodyPath.bezierCurveTo(160, -328, 380, -236, 348, -20);
  bodyPath.bezierCurveTo(318, 186, 92, 252, -68, 190 + sway * 0.25);
  bodyPath.bezierCurveTo(-190, 140, -120, 10, 30, 22);
  bodyPath.bezierCurveTo(228, 38, 300, -94, 212, -164 + sway * 0.3);

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // glow pass
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.strokeStyle = `rgba(255,196,92,${0.2 * reveal})`;
  ctx.lineWidth = 110;
  ctx.stroke(bodyPath);
  ctx.restore();
  // body base
  ctx.strokeStyle = `rgba(122,74,25,${0.9 * reveal})`;
  ctx.lineWidth = 56;
  ctx.stroke(bodyPath);
  ctx.strokeStyle = `rgba(214,155,66,${0.96 * reveal})`;
  ctx.lineWidth = 42;
  ctx.stroke(bodyPath);
  // golden highlight along the spine
  const g = ctx.createLinearGradient(-360, -320, 320, 260);
  g.addColorStop(0, `rgba(255,238,190,${0.9 * reveal})`);
  g.addColorStop(0.45, `rgba(250,210,128,${0.85 * reveal})`);
  g.addColorStop(1, `rgba(213,150,64,${0.6 * reveal})`);
  ctx.strokeStyle = g;
  ctx.lineWidth = 12;
  ctx.stroke(bodyPath);

  // scales: little arcs along approximate body stations
  const stations: Array<[number, number, number]> = [
    [-310, 210, 0.7], [-370, 40, 1.2], [-300, -150, 1.9], [-150, -286, 2.7], [40, -304, 3.0],
    [228, -226, 3.5], [330, -88, 3.9], [280, 86, 4.4], [128, 190, 4.9], [-40, 186, 5.5], [-122, 88, 6.0], [-24, 26, 6.2],
  ];
  ctx.strokeStyle = `rgba(110,64,20,${0.5 * reveal})`;
  ctx.lineWidth = 5;
  stations.forEach(([sx, sy, ang], i) => {
    for (let k = -1; k <= 1; k++) {
      ctx.beginPath();
      ctx.arc(sx + Math.cos(ang + 0.7) * k * 19, sy + Math.sin(ang + 0.7) * k * 19, 16, ang + 0.3, ang + 2.7);
      ctx.stroke();
    }
    if (i % 3 === 0) {
      // dorsal spikes
      ctx.fillStyle = `rgba(255,224,154,${0.7 * reveal})`;
      const nx = Math.cos(ang - Math.PI / 2);
      const ny = Math.sin(ang - Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(sx + nx * 22, sy + ny * 22);
      ctx.lineTo(sx + nx * 54, sy + ny * 54);
      ctx.lineTo(sx + Math.cos(ang) * 24, sy + Math.sin(ang) * 24);
      ctx.closePath();
      ctx.fill();
    }
  });

  // claws (two little legs)
  ctx.strokeStyle = `rgba(232,178,86,${0.9 * reveal})`;
  ctx.lineWidth = 12;
  for (const [lx, ly, dir] of [[-210, -232, -1], [230, 140, 1]] as Array<[number, number, number]>) {
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.quadraticCurveTo(lx + dir * 52, ly - 10, lx + dir * 66, ly - 46);
    ctx.stroke();
    ctx.lineWidth = 6;
    for (let k = -1; k <= 1; k++) {
      ctx.beginPath();
      ctx.moveTo(lx + dir * 66, ly - 46);
      ctx.lineTo(lx + dir * (86 + k * 8), ly - 60 - k * 12);
      ctx.stroke();
    }
    ctx.lineWidth = 12;
  }

  // head at the end of the body
  ctx.save();
  ctx.translate(212, -164 + sway * 0.3);
  ctx.rotate(-0.7);
  // mane / horns
  ctx.strokeStyle = `rgba(250,216,140,${0.92 * reveal})`;
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-10, -20);
  ctx.quadraticCurveTo(-60, -100, -132, -112);
  ctx.moveTo(8, -26);
  ctx.quadraticCurveTo(-24, -108, -88, -136);
  ctx.stroke();
  // jaw / head mass
  ctx.fillStyle = `rgba(228,172,74,${0.96 * reveal})`;
  ctx.beginPath();
  ctx.ellipse(0, 0, 65, 43, 0.05, 0, TAU);
  ctx.fill();
  ctx.fillStyle = `rgba(250,218,140,${0.95 * reveal})`;
  ctx.beginPath();
  ctx.moveTo(36, -24);
  ctx.quadraticCurveTo(110, -54, 148, -30);
  ctx.quadraticCurveTo(124, -8, 86, -2);
  ctx.quadraticCurveTo(118, 8, 138, 32);
  ctx.quadraticCurveTo(90, 38, 34, 24);
  ctx.closePath();
  ctx.fill();
  // open mouth
  ctx.fillStyle = `rgba(80,26,14,${0.92 * reveal})`;
  ctx.beginPath();
  ctx.moveTo(84, -2);
  ctx.lineTo(122, 8);
  ctx.lineTo(74, 16);
  ctx.closePath();
  ctx.fill();
  // teeth
  ctx.fillStyle = `rgba(255,246,216,${0.9 * reveal})`;
  ctx.beginPath();
  ctx.moveTo(94, -2);
  ctx.lineTo(102, 8);
  ctx.lineTo(108, 0);
  ctx.closePath();
  ctx.fill();
  // eye
  glow(ctx, 20, -14, 26, '#fff2c6', 0.7 * reveal);
  ctx.fillStyle = `rgba(255,248,224,${0.95 * reveal})`;
  ctx.beginPath();
  ctx.ellipse(20, -14, 11, 8, -0.1, 0, TAU);
  ctx.fill();
  ctx.fillStyle = `rgba(54,26,10,${0.96 * reveal})`;
  ctx.beginPath();
  ctx.arc(22, -14, 4.4, 0, TAU);
  ctx.fill();
  // whiskers
  ctx.strokeStyle = `rgba(255,224,154,${0.8 * reveal})`;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(140, -24);
  ctx.bezierCurveTo(186, -64 + sway * 0.4, 204, -28, 230, -76 + sway * 0.6);
  ctx.moveTo(130, 24);
  ctx.bezierCurveTo(170, 54 - sway * 0.3, 190, 30, 222, 58 - sway * 0.4);
  ctx.stroke();
  ctx.restore();

  // cloud wisps around the dragon
  cloudBand(ctx, -380, 200, 360, 70, '#ffe1a1', 0.22 * reveal, 13);
  cloudBand(ctx, 130, -290, 340, 70, '#ffe1a1', 0.2 * reveal, 17);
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

  // golden hero, towering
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
  guoJing(ctx, 0, 0, hs, {
    color: '#efc978',
    color2: '#996327',
    rim: '#fff4d0',
    rimAlpha: 0.96,
    cloak: true,
    t,
    phase: 0.4,
    bow: false,
  });
  ctx.restore();

  // dragon coiling around the hero
  goldDragon(ctx, cx + 18, 520 + Math.sin(t * 0.7) * 10, 0.96 + amp * 0.05, t, (0.86 + amp * 0.12) * rv, rv);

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
