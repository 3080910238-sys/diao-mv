import { TAU, clamp, lerp, rand, rgba, mixHex } from '../engine/util';
import { C, FONT, font, glow, inkBlob, eagle, feather, linear, radial } from './common';

export interface FigureOpts {
  color?: string;
  color2?: string;
  rim?: string;
  rimAlpha?: number;
  alpha?: number;
  flip?: boolean;
  t?: number;
  phase?: number;
}

function rimStroke(ctx: CanvasRenderingContext2D, color: string, alpha: number, width: number, fn: () => void): void {
  if (alpha <= 0) return;
  ctx.save();
  ctx.strokeStyle = rgba(color, alpha);
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  fn();
  ctx.restore();
}

/** Full body Guo Jing, origin at the feet, height ≈ 320 * s.
 *  Default faces left; use flip to face right. */
/** Full body Guo Jing, origin at the feet, height ≈ 320 * s.
 *  Default faces left; use flip to face right. */
export function guoJing(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  opts: FigureOpts & {
    hat?: boolean;
    hatBack?: boolean;
    cloak?: boolean;
    bow?: boolean;
    pose?: 'stand' | 'walk' | 'kneel';
    bundle?: boolean;
    hideArms?: boolean;
  } = {},
): void {
  const {
    color = '#243444',
    color2 = '#0f1824',
    rim = C.goldPale,
    rimAlpha = 0.55,
    alpha = 1,
    flip = false,
    t = 0,
    phase = 0,
    hat = false,
    hatBack = false,
    cloak = true,
    bow = false,
    pose = 'stand',
    bundle = false,
    hideArms = false,
  } = opts;
  const flutter = Math.sin(t * 2.4 + phase) * 6;
  const walk = pose === 'walk' ? Math.sin(t * 5 + phase) : 0;
  const breathe = pose === 'walk' ? 0 : Math.sin(t * 1.5 + phase) * 1.2;
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  ctx.scale(s, s);
  ctx.globalAlpha *= alpha;

  const bodyGrad = ctx.createLinearGradient(-74, -302, 86, 0);
  bodyGrad.addColorStop(0, mixHex(color, '#c4dbee', 0.34));
  bodyGrad.addColorStop(0.16, color);
  bodyGrad.addColorStop(0.58, color);
  bodyGrad.addColorStop(1, color2);

  // contact shadow: soft outer + tight inner
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.beginPath();
  ctx.ellipse(10, 5, 108, 21, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.beginPath();
  ctx.ellipse(6, 3, 80, 12, 0, 0, TAU);
  ctx.fill();

  // hat hanging on back
  if (hatBack) {
    ctx.save();
    ctx.translate(44, -212);
    ctx.rotate(0.5);
    ctx.fillStyle = '#6f5538';
    ctx.beginPath();
    ctx.moveTo(-66, 0);
    ctx.quadraticCurveTo(0, -38, 66, 0);
    ctx.quadraticCurveTo(0, 23, -66, 0);
    ctx.closePath();
    ctx.fill();
    // lit upper slope
    ctx.fillStyle = 'rgba(255,224,168,0.13)';
    ctx.beginPath();
    ctx.moveTo(-54, -1);
    ctx.quadraticCurveTo(0, -30, 54, -1);
    ctx.quadraticCurveTo(0, -13, -54, -1);
    ctx.fill();
    ctx.strokeStyle = 'rgba(28,18,9,0.55)';
    ctx.lineWidth = 2;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 14, -3);
      ctx.lineTo(i * 6, 9);
      ctx.stroke();
    }
    ctx.strokeStyle = rgba(C.goldPale, 0.34);
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-62, 1);
    ctx.quadraticCurveTo(0, 21, 62, 1);
    ctx.stroke();
    ctx.fillStyle = 'rgba(30,18,10,0.5)';
    ctx.beginPath();
    ctx.ellipse(0, -15, 8, 6, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  // cloak behind: crimson lining peeks out behind the dark outer cloth
  if (cloak) {
    const lining = () => {
      ctx.beginPath();
      ctx.moveTo(-20, -252);
      ctx.bezierCurveTo(24, -263, 84, -240, 104 + flutter, -176);
      ctx.bezierCurveTo(127 + flutter * 1.5, -124, 99 + flutter, -62, 134 + flutter * 2.2, -19);
      ctx.bezierCurveTo(94 + flutter, -40, 68 + flutter * 0.5, -88, 47, -138);
      ctx.lineTo(30, -218);
      ctx.closePath();
    };
    ctx.save();
    ctx.globalAlpha *= 0.96;
    ctx.fillStyle = linear(ctx, 10, -254, 112, -30, [
      [0, '#7a3227'],
      [0.55, '#54201a'],
      [1, '#2c100d'],
    ]);
    lining();
    ctx.fill();
    // lining folds
    ctx.strokeStyle = 'rgba(20,6,4,0.35)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(58, -210);
    ctx.quadraticCurveTo(90 + flutter * 0.5, -150, 112 + flutter * 1.6, -52);
    ctx.stroke();
    ctx.restore();

    const outer = () => {
      ctx.beginPath();
      ctx.moveTo(-22, -252);
      ctx.bezierCurveTo(22, -260, 77, -236, 95 + flutter, -178);
      ctx.bezierCurveTo(116 + flutter * 1.4, -127, 90 + flutter, -67, 120 + flutter * 2, -31);
      ctx.bezierCurveTo(86 + flutter, -47, 65 + flutter * 0.5, -90, 45, -139);
      ctx.lineTo(30, -218);
      ctx.closePath();
    };
    ctx.fillStyle = linear(ctx, 26, -258, 104, -44, [
      [0, '#22303f'],
      [0.3, color2],
      [1, '#060a10'],
    ]);
    outer();
    ctx.fill();
    ctx.save();
    outer();
    ctx.clip();
    // cloak folds
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(0,0,0,0.42)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(36, -238);
    ctx.bezierCurveTo(66, -208, 78 + flutter * 0.6, -142, 94 + flutter * 1.3, -66);
    ctx.moveTo(44, -204);
    ctx.bezierCurveTo(68, -172, 82 + flutter * 0.8, -128, 114 + flutter * 1.7, -54);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.075)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(48, -240);
    ctx.bezierCurveTo(76, -204, 92 + flutter * 0.5, -156, 110 + flutter * 1.6, -60);
    ctx.stroke();
    ctx.restore();
    rimStroke(ctx, rim, rimAlpha * 0.62, 2.6, () => {
      ctx.beginPath();
      ctx.moveTo(28, -252);
      ctx.bezierCurveTo(84, -238, 128, -170, 131 + flutter * 2, -21);
    });
    rimStroke(ctx, rim, rimAlpha * 0.3, 2, () => {
      ctx.beginPath();
      ctx.moveTo(64, -236);
      ctx.bezierCurveTo(86, -196, 100, -150, 116 + flutter * 1.5, -80);
    });
    // cloak clasp
    ctx.fillStyle = C.goldDark;
    ctx.beginPath();
    ctx.arc(-30, -243, 6.4, 0, TAU);
    ctx.fill();
    ctx.fillStyle = C.goldBright;
    ctx.beginPath();
    ctx.arc(-30, -243, 4.2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#3a2611';
    ctx.beginPath();
    ctx.arc(-30, -243, 1.8, 0, TAU);
    ctx.fill();
  }

  // ===== legs / boots (walking offset) =====
  const legA = walk * 14;
  const legB = -walk * 14;
  ctx.fillStyle = '#0b1016';
  // back leg
  ctx.beginPath();
  ctx.moveTo(4 + legB, -74);
  ctx.quadraticCurveTo(22 + legB, -42, 25 + legB, -5);
  ctx.lineTo(3 + legB, -5);
  ctx.quadraticCurveTo(-1 + legB, -38, -9, -74);
  ctx.closePath();
  ctx.fill();
  // front leg
  ctx.beginPath();
  ctx.moveTo(-34 + legA, -74);
  ctx.quadraticCurveTo(-22 + legA, -40, -19 + legA * 0.7, -5);
  ctx.lineTo(-42 + legA * 0.7, -5);
  ctx.quadraticCurveTo(-47 + legA, -40, -49, -74);
  ctx.closePath();
  ctx.fill();
  // trouser cuffs
  ctx.fillStyle = '#1c2a3a';
  ctx.beginPath();
  ctx.moveTo(-47 + legA, -68);
  ctx.lineTo(-24 + legA, -68);
  ctx.lineTo(-22 + legA * 0.8, -52);
  ctx.lineTo(-48 + legA, -52);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-5 + legB, -68);
  ctx.lineTo(19 + legB, -68);
  ctx.lineTo(22 + legB, -52);
  ctx.lineTo(-2 + legB, -52);
  ctx.closePath();
  ctx.fill();
  // boot wraps
  ctx.strokeStyle = 'rgba(202,184,152,0.28)';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  for (let k = 0; k < 3; k++) {
    const yy = -46 + k * 11;
    ctx.beginPath();
    ctx.moveTo(-46 + legA * 0.82, yy);
    ctx.lineTo(-22 + legA * 0.82, yy + 2);
    ctx.moveTo(-2 + legB * 0.82, yy);
    ctx.lineTo(23 + legB * 0.82, yy + 2);
    ctx.stroke();
  }
  // soles
  ctx.fillStyle = '#2b231b';
  ctx.beginPath();
  ctx.roundRect(-46 + legA * 0.7, -8, 30, 9, 3.5);
  ctx.roundRect(0 + legB, -8, 30, 9, 3.5);
  ctx.fill();
  // toe highlights
  ctx.fillStyle = 'rgba(210,190,156,0.22)';
  ctx.beginPath();
  ctx.roundRect(-44 + legA * 0.7, -7, 12, 4, 2);
  ctx.roundRect(2 + legB, -7, 12, 4, 2);
  ctx.fill();

  // ===== robe skirt =====
  const skirtPath = () => {
    ctx.beginPath();
    ctx.moveTo(-44, -168);
    ctx.quadraticCurveTo(-62, -112, -74 - flutter * 0.7, -44);
    ctx.quadraticCurveTo(-48, -28, -30, -40);
    ctx.quadraticCurveTo(-10, -24, 10, -36);
    ctx.quadraticCurveTo(36, -24, 69 + flutter, -40);
    ctx.quadraticCurveTo(56, -104, 42, -168);
    ctx.closePath();
  };
  ctx.fillStyle = bodyGrad;
  skirtPath();
  ctx.fill();
  ctx.save();
  skirtPath();
  ctx.clip();
  // right-hand core shadow
  ctx.fillStyle = linear(ctx, -14, 0, 68, 0, [
    [0, 'rgba(2,5,9,0)'],
    [0.6, 'rgba(2,5,9,0.18)'],
    [1, 'rgba(2,5,9,0.46)'],
  ]);
  ctx.fillRect(-90, -180, 180, 170);
  // left-hand soft light
  ctx.fillStyle = linear(ctx, -76, 0, -16, 0, [
    [0, 'rgba(176,204,226,0.20)'],
    [1, 'rgba(176,204,226,0)'],
  ]);
  ctx.fillRect(-90, -180, 84, 170);
  // folds: dark creases + lit ridges
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(3,6,10,0.42)';
  ctx.lineWidth = 2.8;
  [
    [-24, -152, -40 - flutter * 0.4, -46],
    [2, -152, 8, -40],
    [22, -152, 38 + flutter * 0.5, -46],
    [-40, -112, -55, -54],
  ].forEach(([ax, ay, bx, by]) => {
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.quadraticCurveTo((ax + bx) / 2 - 6, (ay + by) / 2, bx, by);
    ctx.stroke();
  });
  ctx.strokeStyle = 'rgba(176,202,224,0.16)';
  ctx.lineWidth = 2;
  [
    [-31, -146, -48 - flutter * 0.3, -48],
    [-4, -146, -2, -44],
    [15, -146, 26 + flutter * 0.4, -46],
  ].forEach(([ax, ay, bx, by]) => {
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.quadraticCurveTo((ax + bx) / 2 - 8, (ay + by) / 2, bx, by);
    ctx.stroke();
  });
  // hem: double trim + tiny wave embroidery
  ctx.strokeStyle = rgba(C.goldPale, 0.26);
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-72 - flutter * 0.7, -52);
  ctx.quadraticCurveTo(-48, -37, -30, -49);
  ctx.quadraticCurveTo(-10, -33, 10, -45);
  ctx.quadraticCurveTo(34, -33, 66 + flutter, -49);
  ctx.stroke();
  ctx.strokeStyle = rgba(C.goldPale, 0.14);
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-73 - flutter * 0.7, -46);
  ctx.quadraticCurveTo(-48, -32, -30, -43);
  ctx.quadraticCurveTo(-10, -27, 10, -39);
  ctx.quadraticCurveTo(34, -27, 67 + flutter, -43);
  ctx.stroke();
  ctx.strokeStyle = rgba(C.goldBright, 0.2);
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 7; i++) {
    const px = -60 + i * 19 + Math.sin(i * 2.1) * 3;
    const py = -43 + Math.abs(i - 3) * 1.2 - (i % 2) * 2;
    ctx.beginPath();
    ctx.arc(px, py, 3.4, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
  }
  ctx.restore();

  // ===== torso =====
  const torsoPath = () => {
    ctx.beginPath();
    ctx.moveTo(-46, -246 + breathe);
    ctx.quadraticCurveTo(0, -266 + breathe, 44, -244 + breathe);
    ctx.quadraticCurveTo(52, -212, 42, -162);
    ctx.lineTo(-44, -162);
    ctx.quadraticCurveTo(-58, -208, -46, -246 + breathe);
    ctx.closePath();
  };
  ctx.fillStyle = bodyGrad;
  torsoPath();
  ctx.fill();
  ctx.save();
  torsoPath();
  ctx.clip();
  // chest light plane + right-side shade
  ctx.fillStyle = linear(ctx, -56, -250, 6, -170, [
    [0, 'rgba(190,214,234,0.20)'],
    [1, 'rgba(190,214,234,0)'],
  ]);
  ctx.fillRect(-60, -270, 90, 120);
  ctx.fillStyle = linear(ctx, 0, -250, 52, -170, [
    [0, 'rgba(2,5,9,0)'],
    [1, 'rgba(2,5,9,0.35)'],
  ]);
  ctx.fillRect(-4, -270, 64, 120);
  // cloth wrinkles
  ctx.strokeStyle = 'rgba(2,5,9,0.3)';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-38, -190);
  ctx.quadraticCurveTo(-22, -184, -8, -176);
  ctx.moveTo(12, -190);
  ctx.quadraticCurveTo(26, -182, 38, -180);
  ctx.stroke();
  ctx.restore();

  // inner collar (cream) + crossed lapels
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(236,225,204,0.72)';
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.moveTo(-22, -253 + breathe);
  ctx.quadraticCurveTo(-4, -234, 10, -218);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(30,44,58,0.9)';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(-10, -260 + breathe);
  ctx.quadraticCurveTo(0, -236, 14, -208);
  ctx.lineTo(-8, -178);
  ctx.stroke();
  ctx.strokeStyle = rgba(C.paper, 0.42);
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-14, -259 + breathe);
  ctx.lineTo(-2, -236);
  ctx.lineTo(12, -209);
  ctx.lineTo(-9, -180);
  ctx.stroke();
  ctx.strokeStyle = rgba(C.paper, 0.24);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(25, -250 + breathe);
  ctx.quadraticCurveTo(8, -224, -6, -194);
  ctx.stroke();
  // lapel piping on the far side
  ctx.strokeStyle = rgba(C.goldPale, 0.22);
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(30, -248 + breathe);
  ctx.quadraticCurveTo(14, -222, 1, -194);
  ctx.stroke();

  // sash: belt + knot + hanging end + jade buckle
  ctx.fillStyle = '#10141a';
  ctx.beginPath();
  ctx.roundRect(-47, -176, 93, 15, 3);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(-45, -175, 89, 2.4);
  ctx.strokeStyle = 'rgba(216,166,74,0.38)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-44, -168.5);
  ctx.lineTo(42, -168.5);
  ctx.stroke();
  // buckle
  ctx.fillStyle = C.goldDark;
  ctx.beginPath();
  ctx.roundRect(-12, -179, 24, 21, 5);
  ctx.fill();
  ctx.fillStyle = C.goldBright;
  ctx.beginPath();
  ctx.roundRect(-9, -176.5, 18, 16, 4);
  ctx.fill();
  ctx.fillStyle = '#3b5a52';
  ctx.beginPath();
  ctx.roundRect(-5, -172.5, 10, 8, 2.5);
  ctx.fill();
  // hanging sash end
  ctx.fillStyle = '#151c26';
  ctx.beginPath();
  ctx.moveTo(-34, -163);
  ctx.lineTo(-22, -160);
  ctx.lineTo(-27 + flutter * 0.35, -112);
  ctx.lineTo(-34 + flutter * 0.35, -118);
  ctx.lineTo(-40 + flutter * 0.3, -110);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = rgba(C.goldPale, 0.3);
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-36 + flutter * 0.35, -122);
  ctx.lineTo(-28 + flutter * 0.35, -117);
  ctx.stroke();
  // knot
  ctx.fillStyle = '#1d2734';
  ctx.beginPath();
  ctx.ellipse(-28, -168, 9, 7, -0.2, 0, TAU);
  ctx.fill();

  if (!hideArms) {
    // far arm behind (right side of body when facing left)
    ctx.fillStyle = '#0c141d';
    ctx.beginPath();
    ctx.moveTo(34, -240 + breathe);
    ctx.quadraticCurveTo(64, -214, 60, -164);
    ctx.quadraticCurveTo(52, -138, 32, -152);
    ctx.quadraticCurveTo(44, -190, 27, -226 + breathe);
    ctx.closePath();
    ctx.fill();
    // far cuff
    ctx.strokeStyle = rgba(C.paper, 0.2);
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(38, -158);
    ctx.quadraticCurveTo(48, -148, 59, -162);
    ctx.stroke();
    // far hand stays in shadow, mostly hidden by the sleeve
    ctx.fillStyle = '#6f5640';
    ctx.beginPath();
    ctx.ellipse(45, -146, 7.5, 9.5, 0.3, 0, TAU);
    ctx.fill();

    // near arm (left): wide sleeve + hand
    const sleevePath = () => {
      ctx.beginPath();
      ctx.moveTo(-42, -244 + breathe);
      ctx.bezierCurveTo(-70, -232, -84, -198, -78, -166);
      ctx.quadraticCurveTo(-66, -146, -46, -150);
      ctx.quadraticCurveTo(-44, -182, -24, -208);
      ctx.quadraticCurveTo(-28, -232, -42, -244 + breathe);
      ctx.closePath();
    };
    ctx.fillStyle = bodyGrad;
    sleevePath();
    ctx.fill();
    ctx.save();
    sleevePath();
    ctx.clip();
    // sleeve folds
    ctx.strokeStyle = 'rgba(2,5,9,0.36)';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-44, -228);
    ctx.quadraticCurveTo(-62, -208, -68, -172);
    ctx.moveTo(-32, -222);
    ctx.quadraticCurveTo(-46, -196, -50, -164);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(190,214,234,0.2)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-52, -232);
    ctx.quadraticCurveTo(-74, -214, -78, -182);
    ctx.stroke();
    ctx.restore();
    // sleeve cuff trim
    ctx.strokeStyle = rgba(C.goldPale, 0.34);
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(-76, -168);
    ctx.quadraticCurveTo(-64, -151, -47, -154);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(236,225,204,0.4)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-74, -172);
    ctx.quadraticCurveTo(-63, -157, -48, -159);
    ctx.stroke();
    // hand: palm + thumb
    ctx.fillStyle = '#a57b59';
    ctx.beginPath();
    ctx.ellipse(-67, -149, 10.5, 12, 0.35, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#bd9270';
    ctx.beginPath();
    ctx.ellipse(-70.5, -151, 5.4, 7.2, 0.5, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(74,46,28,0.45)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(-66, -146, 6, 0.3, 1.7);
    ctx.stroke();
  }

  // bundle on back if walking south
  if (bundle) {
    ctx.save();
    ctx.translate(50, -206);
    ctx.rotate(0.12);
    // cloth pack
    ctx.fillStyle = '#6a4e36';
    ctx.beginPath();
    ctx.roundRect(-30, -32, 60, 74, 15);
    ctx.fill();
    // lit side
    ctx.fillStyle = linear(ctx, -30, 0, 30, 0, [
      [0, 'rgba(255,226,178,0.22)'],
      [0.5, 'rgba(255,226,178,0.04)'],
      [1, 'rgba(15,8,4,0.32)'],
    ]);
    ctx.beginPath();
    ctx.roundRect(-30, -32, 60, 74, 15);
    ctx.fill();
    // straps
    ctx.strokeStyle = 'rgba(26,17,10,0.55)';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-25, -10);
    ctx.lineTo(26, 1);
    ctx.moveTo(-27, 14);
    ctx.lineTo(24, 22);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(236,205,150,0.3)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-26, -13);
    ctx.lineTo(25, -2);
    ctx.stroke();
    // top knot
    ctx.fillStyle = '#7d5d41';
    ctx.beginPath();
    ctx.ellipse(-2, -33, 20, 10, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(20,12,7,0.5)';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(-20, -32);
    ctx.quadraticCurveTo(-2, -42, 18, -30);
    ctx.stroke();
    // small gourd hanging from bundle
    ctx.fillStyle = C.goldDark;
    ctx.beginPath();
    ctx.arc(23, 30, 7, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(23, 39, 5, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  // bow in near hand
  if (bow && !hideArms) {
    drawBow(ctx, -66, -160, 1.02, -0.08, 1, '#6a4323', C.goldPale, 0.75);
  }

  // ===== neck & head =====
  ctx.fillStyle = '#a67a58';
  ctx.beginPath();
  ctx.roundRect(-16, -274 + breathe, 30, 32, 8);
  ctx.fill();
  // neck shadow
  ctx.fillStyle = 'rgba(50,28,16,0.4)';
  ctx.beginPath();
  ctx.ellipse(-2, -268 + breathe, 15, 7, 0.05, 0, TAU);
  ctx.fill();

  // head (3/4 facing left)
  ctx.save();
  ctx.translate(-2, -288 + breathe);
  // topknot + tie (hidden under the conical hat when worn)
  if (!hat) {
    ctx.fillStyle = '#0c0c0e';
    ctx.beginPath();
    ctx.ellipse(4, -37, 17, 14.5, -0.1, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#7d2a21';
    ctx.lineWidth = 4.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-10, -30);
    ctx.quadraticCurveTo(4, -25, 19, -32);
    ctx.stroke();
    ctx.strokeStyle = rgba(C.goldPale, 0.75);
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-22, -34);
    ctx.lineTo(28, -42);
    ctx.stroke();
  }
  // back hair
  ctx.fillStyle = '#161416';
  ctx.beginPath();
  ctx.ellipse(0, -2, 27, 30, -0.08, 0, TAU);
  ctx.fill();
  // face
  const faceGrad = ctx.createLinearGradient(-30, -14, 24, 26);
  faceGrad.addColorStop(0, '#d2a275');
  faceGrad.addColorStop(0.55, '#b98c64');
  faceGrad.addColorStop(1, '#86603f');
  ctx.fillStyle = faceGrad;
  ctx.beginPath();
  ctx.moveTo(-25, -12);
  ctx.bezierCurveTo(-20, -26, 8, -28, 19, -14);
  ctx.bezierCurveTo(27, -2, 24, 18, 12, 27);
  ctx.bezierCurveTo(2, 34, -14, 30, -23, 17);
  ctx.lineTo(-30, 9);
  ctx.quadraticCurveTo(-34, 6, -28, 2);
  ctx.closePath();
  ctx.fill();
  // cheek shadow
  ctx.fillStyle = 'rgba(84,48,28,0.2)';
  ctx.beginPath();
  ctx.ellipse(10, 14, 9, 13, -0.2, 0, TAU);
  ctx.fill();
  // hair front with strands
  ctx.fillStyle = '#111012';
  ctx.beginPath();
  ctx.moveTo(-24, -13);
  ctx.bezierCurveTo(-20, -32, 8, -34, 22, -18);
  ctx.quadraticCurveTo(10, -22, -4, -19);
  ctx.quadraticCurveTo(-15, -17, -24, -13);
  ctx.fill();
  ctx.strokeStyle = 'rgba(92,88,86,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-12, -27);
  ctx.quadraticCurveTo(2, -32, 14, -25);
  ctx.stroke();
  // sideburn
  ctx.fillStyle = '#111012';
  ctx.beginPath();
  ctx.moveTo(18, -12);
  ctx.quadraticCurveTo(24, -6, 21, 6);
  ctx.quadraticCurveTo(17, 0, 14, -8);
  ctx.closePath();
  ctx.fill();
  // brow
  ctx.strokeStyle = '#1b1512';
  ctx.lineCap = 'round';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-22, -4);
  ctx.lineTo(-7, -6);
  ctx.stroke();
  // eye: white, iris, catchlight, lid
  ctx.fillStyle = 'rgba(246,236,218,0.82)';
  ctx.beginPath();
  ctx.ellipse(-15, 2.5, 6.2, 3.4, 0.04, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#171210';
  ctx.beginPath();
  ctx.arc(-16.6, 2.4, 2.6, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,250,236,0.9)';
  ctx.beginPath();
  ctx.arc(-17.4, 1.5, 0.9, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#221712';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-22, 1.4);
  ctx.quadraticCurveTo(-15, -1.8, -8.4, 1.6);
  ctx.stroke();
  // nose
  ctx.strokeStyle = 'rgba(92,56,34,0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-27, 4);
  ctx.quadraticCurveTo(-31, 9, -26, 11.5);
  ctx.stroke();
  // mouth
  ctx.strokeStyle = '#52291f';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-21, 18);
  ctx.quadraticCurveTo(-15, 19.5, -9, 17.5);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(238,196,158,0.28)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-18, 22);
  ctx.quadraticCurveTo(-14, 23.5, -10, 22);
  ctx.stroke();
  // ear
  ctx.fillStyle = '#a67a58';
  ctx.beginPath();
  ctx.ellipse(20, 4, 5.2, 8, 0.2, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(70,40,24,0.5)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(20, 4, 2.8, -1.2, 1.4);
  ctx.stroke();
  ctx.restore();

  // conical hat worn
  if (hat) {
    ctx.save();
    ctx.translate(-2, -302 + breathe);
    ctx.fillStyle = '#5b452d';
    ctx.beginPath();
    ctx.moveTo(-80, 8);
    ctx.quadraticCurveTo(0, -60, 80, 8);
    ctx.quadraticCurveTo(0, 36, -80, 8);
    ctx.closePath();
    ctx.fill();
    // lit cone
    ctx.fillStyle = 'rgba(255,224,166,0.13)';
    ctx.beginPath();
    ctx.moveTo(-78, 6);
    ctx.quadraticCurveTo(0, -58, 78, 6);
    ctx.quadraticCurveTo(0, -22, -78, 6);
    ctx.fill();
    // rib weave
    ctx.strokeStyle = 'rgba(22,14,8,0.55)';
    ctx.lineWidth = 2;
    for (let i = -5; i <= 5; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 13, 7);
      ctx.lineTo(i * 3.1, -20);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(22,14,8,0.28)';
    ctx.lineWidth = 1.6;
    for (const yy of [-6, 2]) {
      ctx.beginPath();
      ctx.moveTo(-58, yy + 5);
      ctx.quadraticCurveTo(0, yy - 22, 58, yy + 5);
      ctx.stroke();
    }
    // brim highlight
    ctx.strokeStyle = rgba(C.goldPale, 0.42);
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-76, 8);
    ctx.quadraticCurveTo(0, -22, 76, 8);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.36)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-76, 10);
    ctx.quadraticCurveTo(0, 38, 76, 10);
    ctx.stroke();
    ctx.restore();
  }

  // rim light along left edges
  rimStroke(ctx, rim, rimAlpha, 3.2, () => {
    ctx.beginPath();
    if (!hideArms) {
      ctx.moveTo(-44, -244 + breathe);
      ctx.bezierCurveTo(-70, -232, -84, -198, -77, -166);
    }
    ctx.moveTo(-44, -168);
    ctx.quadraticCurveTo(-62, -112, -72 - flutter * 0.7, -46);
    ctx.moveTo(-45, -244 + breathe);
    ctx.quadraticCurveTo(-2, -263 + breathe, 16, -255 + breathe);
  });
  if (!hat) {
    rimStroke(ctx, rim, rimAlpha * 0.8, 2.8, () => {
      ctx.beginPath();
      ctx.arc(-2, -306 + breathe, 25, -2.25, -0.72);
    });
  }
  rimStroke(ctx, rim, rimAlpha * 0.45, 2.2, () => {
    ctx.beginPath();
    ctx.moveTo(-48, -154);
    ctx.quadraticCurveTo(-62, -147, -74, -160);
  });

  ctx.restore();
}

/** Close-up bust of Guo Jing, origin at face center. Face height ≈ 180 * s. */
/** Close-up bust of Guo Jing, origin at face center. Face height ≈ 180 * s. */
export function guoJingBust(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  opts: {
    alpha?: number;
    flip?: boolean;
    rim?: string;
    rimAlpha?: number;
    hat?: boolean;
    hatPull?: number; // 0 = brim up, 1 = pulled down over the eyes
    smile?: number; // -1 bitter, 0 neutral, 1 warm
    eyesClosed?: boolean;
    bandage?: boolean;
    t?: number;
    rimSide?: 'left' | 'right';
  } = {},
): void {
  const {
    alpha = 1,
    flip = false,
    rim = C.goldPale,
    rimAlpha = 0.6,
    hat = false,
    hatPull = 0,
    smile = 0,
    eyesClosed = false,
    bandage = false,
    t = 0,
    rimSide = 'left',
  } = opts;
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  ctx.scale(s, s);
  ctx.globalAlpha *= alpha;
  const breathe = Math.sin(t * 1.3) * 1.5;

  // ================= shoulders and rough robe =================
  const robePath = () => {
    ctx.beginPath();
    ctx.moveTo(-196, 300);
    ctx.bezierCurveTo(-186, 190 + breathe, -126, 134 + breathe * 0.5, -56, 104);
    ctx.lineTo(48, 102);
    ctx.bezierCurveTo(124, 126, 180, 172, 200, 300);
    ctx.closePath();
  };
  const robe = ctx.createLinearGradient(-190, 100, 170, 280);
  robe.addColorStop(0, '#4b6074');
  robe.addColorStop(0.4, '#283a4b');
  robe.addColorStop(1, '#0e1721');
  ctx.fillStyle = robe;
  robePath();
  ctx.fill();
  ctx.save();
  robePath();
  ctx.clip();
  // large shadow plane on the right, softer light on the left shoulder
  ctx.fillStyle = linear(ctx, -20, 120, 200, 260, [
    [0, 'rgba(3,8,14,0)'],
    [0.55, 'rgba(3,8,14,0.24)'],
    [1, 'rgba(2,5,10,0.5)'],
  ]);
  ctx.fillRect(-40, 80, 280, 240);
  ctx.fillStyle = radial(ctx, -130, 150, 10, -130, 150, 190, [
    [0, 'rgba(160,196,224,0.24)'],
    [1, 'rgba(160,196,224,0)'],
  ]);
  ctx.fillRect(-210, 80, 300, 240);
  // cloth folds radiating from the collar and shoulders
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(3,8,14,0.42)';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-86, 150);
  ctx.quadraticCurveTo(-124, 196, -142, 262);
  ctx.moveTo(62, 140);
  ctx.quadraticCurveTo(110, 186, 128, 256);
  ctx.moveTo(-30, 196);
  ctx.quadraticCurveTo(-48, 232, -54, 286);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(150,186,214,0.2)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-104, 152);
  ctx.quadraticCurveTo(-142, 190, -164, 244);
  ctx.stroke();
  // worn patches + stitches (he has worn this robe for years)
  ctx.fillStyle = 'rgba(122,146,168,0.2)';
  ctx.beginPath();
  ctx.roundRect(-156, 208, 52, 40, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(226,214,188,0.3)';
  ctx.lineWidth = 3;
  ctx.setLineDash([9, 9]);
  ctx.beginPath();
  ctx.roundRect(-156, 208, 52, 40, 8);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = 'rgba(226,214,188,0.24)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(126, 206);
  ctx.lineTo(160, 224);
  ctx.moveTo(132, 232);
  ctx.lineTo(158, 246);
  ctx.stroke();
  ctx.restore();

  // inner collar (cream linen) wrapped around the neck
  ctx.fillStyle = '#c8b999';
  ctx.beginPath();
  ctx.moveTo(-62, 100);
  ctx.quadraticCurveTo(-44, 148, -6, 190);
  ctx.lineTo(30, 212);
  ctx.quadraticCurveTo(52, 160, 58, 104);
  ctx.quadraticCurveTo(22, 146, -8, 148);
  ctx.quadraticCurveTo(-40, 138, -62, 100);
  ctx.closePath();
  ctx.fill();
  // inner collar shading
  ctx.fillStyle = 'rgba(70,58,40,0.35)';
  ctx.beginPath();
  ctx.moveTo(-30, 128);
  ctx.quadraticCurveTo(-2, 158, 36, 150);
  ctx.quadraticCurveTo(46, 130, 54, 106);
  ctx.quadraticCurveTo(22, 142, -8, 144);
  ctx.closePath();
  ctx.fill();

  // outer crossed lapels: left band (light side)
  const lapelL = ctx.createLinearGradient(-70, 100, 10, 226);
  lapelL.addColorStop(0, '#3b5064');
  lapelL.addColorStop(1, '#1b2b3a');
  ctx.fillStyle = lapelL;
  ctx.beginPath();
  ctx.moveTo(-62, 96);
  ctx.quadraticCurveTo(-34, 154, 14, 210);
  ctx.lineTo(30, 236);
  ctx.lineTo(6, 250);
  ctx.quadraticCurveTo(-46, 186, -78, 108);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(236,222,192,0.62)';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-70, 102);
  ctx.quadraticCurveTo(-42, 158, 10, 214);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(236,222,192,0.24)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-62, 100);
  ctx.quadraticCurveTo(-34, 152, 18, 208);
  ctx.stroke();
  // right band (darker, crossing under)
  ctx.fillStyle = '#1c2c3c';
  ctx.beginPath();
  ctx.moveTo(52, 98);
  ctx.quadraticCurveTo(28, 150, -22, 204);
  ctx.quadraticCurveTo(-38, 228, -46, 262);
  ctx.lineTo(-14, 262);
  ctx.quadraticCurveTo(2, 216, 44, 164);
  ctx.quadraticCurveTo(64, 134, 68, 102);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(236,222,192,0.42)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(56, 102);
  ctx.quadraticCurveTo(30, 152, -18, 202);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(236,222,192,0.2)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(64, 104);
  ctx.quadraticCurveTo(38, 158, -10, 208);
  ctx.stroke();

  // ================= neck =================
  const neckG = ctx.createLinearGradient(-50, 40, 44, 118);
  neckG.addColorStop(0, '#a57a57');
  neckG.addColorStop(0.5, '#8f6445');
  neckG.addColorStop(1, '#5f4230');
  ctx.fillStyle = neckG;
  ctx.beginPath();
  ctx.moveTo(-48, 40);
  ctx.quadraticCurveTo(-40, 96, -56, 120);
  ctx.quadraticCurveTo(-4, 152, 46, 114);
  ctx.quadraticCurveTo(30, 86, 36, 38);
  ctx.closePath();
  ctx.fill();
  // under-jaw cast shadow
  ctx.fillStyle = 'rgba(34,20,12,0.42)';
  ctx.beginPath();
  ctx.moveTo(-46, 62);
  ctx.quadraticCurveTo(-2, 104, 36, 58);
  ctx.quadraticCurveTo(24, 104, -22, 116);
  ctx.closePath();
  ctx.fill();
  // tendon / collar bone hints
  ctx.strokeStyle = 'rgba(206,156,116,0.35)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-30, 92);
  ctx.quadraticCurveTo(-16, 110, -8, 130);
  ctx.moveTo(20, 84);
  ctx.quadraticCurveTo(14, 106, 8, 122);
  ctx.stroke();

  // ================= back hair + topknot =================
  ctx.fillStyle = '#0b0c0f';
  ctx.beginPath();
  ctx.ellipse(12, -28, 90, 98, -0.06, 0, TAU);
  ctx.fill();
  // hair mass strands (a few grey threads from years on the road)
  ctx.strokeStyle = 'rgba(86,86,94,0.5)';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(72, -74);
  ctx.quadraticCurveTo(98, -36, 94, 14);
  ctx.moveTo(64, -88);
  ctx.quadraticCurveTo(92, -52, 90, -4);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(190,190,198,0.34)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(78, -58);
  ctx.quadraticCurveTo(94, -34, 92, 4);
  ctx.stroke();
  // topknot: bun + cloth tie + hairpin (hidden under the hat when worn)
  if (!hat) {
    ctx.fillStyle = '#0c0d10';
    ctx.beginPath();
    ctx.ellipse(2, -128, 33, 27, -0.04, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(78,80,88,0.5)';
    ctx.beginPath();
    ctx.ellipse(-6, -140, 16, 7, -0.3, 0, TAU);
    ctx.fill();
    // hair tie (faded indigo cloth)
    ctx.fillStyle = '#324a5e';
    ctx.beginPath();
    ctx.moveTo(-32, -117);
    ctx.quadraticCurveTo(0, -103, 34, -117);
    ctx.lineTo(32, -101);
    ctx.quadraticCurveTo(0, -88, -30, -101);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = rgba(C.goldPale, 0.62);
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(-28, -109);
    ctx.quadraticCurveTo(0, -97, 30, -109);
    ctx.stroke();
    // wooden hairpin
    ctx.strokeStyle = '#6b4a2c';
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(-42, -129);
    ctx.lineTo(46, -136);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(226,190,132,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-38, -132);
    ctx.lineTo(44, -139);
    ctx.stroke();
    ctx.fillStyle = C.goldBright;
    ctx.beginPath();
    ctx.arc(48, -136.5, 5, 0, TAU);
    ctx.fill();
  }

  // ================= face shape =================
  const skin = ctx.createLinearGradient(-88, -56, 80, 88);
  skin.addColorStop(0, '#dcb286');
  skin.addColorStop(0.4, '#c2905f');
  skin.addColorStop(0.78, '#96683f');
  skin.addColorStop(1, '#6f4c33');
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.moveTo(-54, -80);
  ctx.bezierCurveTo(-22, -108, 42, -100, 64, -54);
  ctx.bezierCurveTo(78, -18, 76, 28, 58, 54);
  ctx.bezierCurveTo(42, 80, 8, 94, -18, 86);
  ctx.bezierCurveTo(-42, 78, -58, 58, -66, 34);
  ctx.lineTo(-78, 14);
  ctx.bezierCurveTo(-84, 6, -82, -4, -72, -6);
  ctx.lineTo(-68, -28);
  ctx.bezierCurveTo(-72, -48, -66, -68, -54, -80);
  ctx.closePath();
  ctx.fill();

  // warm light on the left cheek / forehead, cool shadow on the right
  ctx.fillStyle = radial(ctx, -56, -26, 4, -56, -26, 96, [
    [0, 'rgba(255,226,182,0.34)'],
    [0.55, 'rgba(255,214,164,0.12)'],
    [1, 'rgba(255,210,160,0)'],
  ]);
  ctx.fillRect(-160, -110, 190, 170);
  ctx.fillStyle = linear(ctx, 10, -80, 82, 70, [
    [0, 'rgba(44,26,16,0)'],
    [0.5, 'rgba(44,26,16,0.24)'],
    [1, 'rgba(32,18,10,0.46)'],
  ]);
  ctx.fillRect(4, -90, 90, 190);
  // forehead highlight
  ctx.fillStyle = radial(ctx, -36, -64, 2, -36, -64, 54, [
    [0, 'rgba(255,236,206,0.34)'],
    [1, 'rgba(255,236,206,0)'],
  ]);
  ctx.fillRect(-100, -120, 130, 90);

  // forehead lines (subtle, weather and worry)
  ctx.strokeStyle = 'rgba(90,54,32,0.28)';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-42, -62);
  ctx.quadraticCurveTo(-20, -68, 2, -63);
  ctx.moveTo(-36, -50);
  ctx.quadraticCurveTo(-16, -55, 8, -51);
  ctx.stroke();

  // hairline & temple hair
  ctx.fillStyle = '#0c0c0f';
  ctx.beginPath();
  ctx.moveTo(-58, -76);
  ctx.bezierCurveTo(-34, -106, 30, -106, 66, -62);
  ctx.bezierCurveTo(78, -46, 86, -26, 94, -16);
  ctx.bezierCurveTo(74, -18, 64, -30, 56, -48);
  ctx.bezierCurveTo(38, -74, -8, -82, -46, -66);
  ctx.quadraticCurveTo(-58, -60, -60, -48);
  ctx.closePath();
  ctx.fill();
  // sideburn
  ctx.beginPath();
  ctx.moveTo(54, -46);
  ctx.quadraticCurveTo(64, -22, 62, 10);
  ctx.quadraticCurveTo(52, -10, 42, -38);
  ctx.closePath();
  ctx.fill();
  // stray hair strands
  ctx.strokeStyle = 'rgba(10,10,13,0.86)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-42, -82);
  ctx.quadraticCurveTo(-64, -66, -66, -42);
  ctx.moveTo(44, -84);
  ctx.quadraticCurveTo(66, -64, 72, -34);
  ctx.moveTo(-30, -88);
  ctx.quadraticCurveTo(-48, -78, -54, -62);
  ctx.stroke();
  // hair sheen
  ctx.strokeStyle = 'rgba(92,94,104,0.5)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-36, -90);
  ctx.quadraticCurveTo(6, -100, 44, -80);
  ctx.stroke();

  // ================= ear =================
  ctx.fillStyle = '#a57755';
  ctx.beginPath();
  ctx.ellipse(66, 8, 15, 24, 0.16, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(70,40,24,0.3)';
  ctx.beginPath();
  ctx.ellipse(69, 9, 7, 14, 0.16, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(55,32,20,0.6)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(66, 8, 8, -1.2, 1.6);
  ctx.moveTo(62, -6);
  ctx.quadraticCurveTo(72, -8, 76, 2);
  ctx.stroke();

  // cheek smudges / weathered skin
  ctx.fillStyle = 'rgba(60,34,22,0.16)';
  ctx.beginPath();
  ctx.ellipse(-22, 42, 24, 11, -0.25, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(36, 26, 15, 28, -0.28, 0, TAU);
  ctx.fill();
  // cheekbone light
  ctx.fillStyle = 'rgba(255,220,178,0.2)';
  ctx.beginPath();
  ctx.ellipse(-46, 14, 14, 9, -0.2, 0, TAU);
  ctx.fill();

  // ================= eyebrows (thick, earnest) =================
  ctx.fillStyle = '#1c1511';
  ctx.beginPath();
  ctx.moveTo(-62, -28);
  ctx.quadraticCurveTo(-46, -44, -22, -36);
  ctx.quadraticCurveTo(-42, -37, -60, -23);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(14, -37);
  ctx.quadraticCurveTo(34, -48, 57, -34);
  ctx.quadraticCurveTo(36, -39, 15, -30);
  ctx.closePath();
  ctx.fill();

  // ================= eyes =================
  if (eyesClosed) {
    ctx.strokeStyle = '#241812';
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-52, -12);
    ctx.quadraticCurveTo(-36, -4, -20, -11);
    ctx.moveTo(14, -12);
    ctx.quadraticCurveTo(32, -4, 48, -12);
    ctx.stroke();
  } else {
    // deep-set socket shadow
    ctx.fillStyle = 'rgba(70,40,24,0.22)';
    ctx.beginPath();
    ctx.ellipse(-37, -14, 24, 12, 0.03, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(29, -15, 22, 11, 0.02, 0, TAU);
    ctx.fill();
    // eye whites with soft top shade
    ctx.fillStyle = 'rgba(246,236,216,0.9)';
    ctx.beginPath();
    ctx.ellipse(-37, -12, 17, 8.6, 0.05, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(29, -13, 16, 8.1, 0.02, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(96,62,40,0.24)';
    ctx.beginPath();
    ctx.ellipse(-37, -17.4, 16, 3.4, 0.04, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(29, -18, 15, 3.2, 0.02, 0, TAU);
    ctx.fill();
    // irises: warm brown with depth, looking left toward the distance
    const irisG = ctx.createRadialGradient(-44, -12, 1, -43, -11, 7.4);
    irisG.addColorStop(0, '#6a4526');
    irisG.addColorStop(0.55, '#3a2416');
    irisG.addColorStop(1, '#1c110c');
    ctx.fillStyle = irisG;
    ctx.beginPath();
    ctx.arc(-43, -11, 6.6, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(23, -12, 6.1, 0, TAU);
    ctx.fill();
    // pupils
    ctx.fillStyle = '#0e0907';
    ctx.beginPath();
    ctx.arc(-43.6, -11, 3.1, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(22.6, -12, 2.9, 0, TAU);
    ctx.fill();
    // catchlights
    ctx.fillStyle = 'rgba(255,248,230,0.92)';
    ctx.beginPath();
    ctx.arc(-45.4, -13.6, 2, 0, TAU);
    ctx.arc(20.8, -14.6, 1.8, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,248,230,0.45)';
    ctx.beginPath();
    ctx.arc(-41, -8.4, 1, 0, TAU);
    ctx.arc(24.6, -9.5, 0.9, 0, TAU);
    ctx.fill();
    // upper lid: thick lash line
    ctx.strokeStyle = '#221712';
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-56, -12);
    ctx.quadraticCurveTo(-38, -24, -19, -13);
    ctx.moveTo(11, -14);
    ctx.quadraticCurveTo(30, -24, 47, -13);
    ctx.stroke();
    // eyelid crease
    ctx.strokeStyle = 'rgba(74,44,28,0.5)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-54, -18);
    ctx.quadraticCurveTo(-38, -28, -20, -19);
    ctx.moveTo(13, -20);
    ctx.quadraticCurveTo(30, -28, 45, -19);
    ctx.stroke();
    // lower lid + faint bags
    ctx.strokeStyle = 'rgba(44,28,18,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-50, -6);
    ctx.quadraticCurveTo(-36, -1, -24, -7);
    ctx.moveTo(16, -7);
    ctx.quadraticCurveTo(30, -1, 43, -7);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(70,42,26,0.24)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-48, 1);
    ctx.quadraticCurveTo(-36, 5, -25, 1);
    ctx.moveTo(17, 0);
    ctx.quadraticCurveTo(30, 4, 42, 0);
    ctx.stroke();
  }

  // ================= nose =================
  // shaded side plane
  ctx.fillStyle = 'rgba(84,50,30,0.22)';
  ctx.beginPath();
  ctx.moveTo(-60, -10);
  ctx.quadraticCurveTo(-50, 6, -48, 18);
  ctx.quadraticCurveTo(-58, 22, -68, 20);
  ctx.closePath();
  ctx.fill();
  // bridge highlight
  ctx.strokeStyle = 'rgba(255,228,190,0.4)';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-62, -14);
  ctx.quadraticCurveTo(-70, 0, -76, 10);
  ctx.stroke();
  // nose contour
  ctx.strokeStyle = 'rgba(74,42,26,0.76)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-66, -8);
  ctx.quadraticCurveTo(-75, 6, -83, 14);
  ctx.quadraticCurveTo(-76, 20, -64, 18);
  ctx.stroke();
  // nostril
  ctx.fillStyle = 'rgba(46,26,16,0.55)';
  ctx.beginPath();
  ctx.ellipse(-62, 18.4, 5.4, 2.8, 0.2, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(50,28,16,0.48)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-56, 20);
  ctx.quadraticCurveTo(-49, 24, -44, 18);
  ctx.stroke();

  // nasolabial fold
  ctx.strokeStyle = 'rgba(74,42,26,0.28)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-54, 22);
  ctx.quadraticCurveTo(-62, 34, -60, 44);
  ctx.stroke();

  // ================= mouth =================
  const sm = smile * 8;
  // upper lip tint
  ctx.fillStyle = 'rgba(96,52,38,0.34)';
  ctx.beginPath();
  ctx.moveTo(-58, 48);
  ctx.quadraticCurveTo(-44, 47 + sm * 0.2, -28, 46 - sm);
  ctx.quadraticCurveTo(-42, 52 + sm * 0.2, -58, 50);
  ctx.closePath();
  ctx.fill();
  // mouth line
  ctx.strokeStyle = '#402018';
  ctx.lineWidth = 4.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-59, 49);
  ctx.quadraticCurveTo(-42, 50 + sm * 0.35, -25, 46 - sm);
  ctx.stroke();
  if (smile > 0.15) {
    ctx.strokeStyle = 'rgba(60,30,20,0.6)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-25, 46 - sm);
    ctx.quadraticCurveTo(-19, 44 - sm * 0.9, -17, 39 - sm * 0.8);
    ctx.stroke();
  } else if (smile < -0.2) {
    // down-turned shadow at the corner for a bitter smile
    ctx.strokeStyle = 'rgba(60,30,20,0.5)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-27, 46 - sm);
    ctx.quadraticCurveTo(-23, 50 - sm * 0.4, -22, 54 - sm * 0.2);
    ctx.stroke();
  }
  // lower lip highlight + shadow beneath
  ctx.fillStyle = 'rgba(244,204,166,0.3)';
  ctx.beginPath();
  ctx.ellipse(-42, 57, 16, 5, -0.06, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(54,30,18,0.36)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-52, 64);
  ctx.quadraticCurveTo(-40, 68, -30, 63);
  ctx.stroke();

  // jaw stubble / crease + chin light
  ctx.fillStyle = 'rgba(34,24,18,0.14)';
  ctx.beginPath();
  ctx.moveTo(-34, 58);
  ctx.quadraticCurveTo(-18, 80, 14, 82);
  ctx.quadraticCurveTo(38, 74, 56, 54);
  ctx.quadraticCurveTo(40, 84, 10, 92);
  ctx.quadraticCurveTo(-22, 90, -40, 70);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(40,26,18,0.3)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-26, 74);
  ctx.quadraticCurveTo(2, 85, 36, 64);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,222,180,0.2)';
  ctx.beginPath();
  ctx.ellipse(-30, 78, 16, 6, 0.1, 0, TAU);
  ctx.fill();

  // scar / smear on cheek
  if (bandage) {
    ctx.save();
    ctx.translate(-26, 28);
    ctx.rotate(-0.3);
    ctx.fillStyle = 'rgba(232,218,192,0.86)';
    ctx.fillRect(-26, -6, 52, 13);
    ctx.fillStyle = 'rgba(255,248,232,0.4)';
    ctx.fillRect(-26, -6, 52, 4);
    ctx.fillStyle = 'rgba(90,50,34,0.3)';
    ctx.fillRect(-26, 2, 52, 2);
    ctx.strokeStyle = 'rgba(110,80,56,0.36)';
    ctx.lineWidth = 1.6;
    for (let k = -2; k <= 2; k++) {
      ctx.beginPath();
      ctx.moveTo(k * 10 - 2, -6);
      ctx.lineTo(k * 10 + 2, 7);
      ctx.stroke();
    }
    ctx.restore();
  } else {
    ctx.strokeStyle = 'rgba(88,45,30,0.34)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-28, 28);
    ctx.lineTo(-18, 36);
    ctx.stroke();
  }

  // ================= conical hat =================
  if (hat) {
    ctx.save();
    ctx.translate(0, hatPull * 66);
    // shadow cast by the brim on the face
    const sh = ctx.createLinearGradient(0, -40, 0, 100);
    sh.addColorStop(0, `rgba(6,5,6,${0.18 + hatPull * 0.46})`);
    sh.addColorStop(1, 'rgba(6,5,6,0)');
    ctx.fillStyle = sh;
    ctx.fillRect(-134, -46, 270, 170);
    // cone body with shading
    const hatG = ctx.createLinearGradient(-160, -70, 150, -110);
    hatG.addColorStop(0, '#77603f');
    hatG.addColorStop(0.45, '#5f4a30');
    hatG.addColorStop(1, '#3c2d1c');
    ctx.fillStyle = hatG;
    ctx.beginPath();
    ctx.moveTo(-166, -58);
    ctx.quadraticCurveTo(-80, -96, -14, -118);
    ctx.quadraticCurveTo(-2, -134, 12, -120);
    ctx.quadraticCurveTo(86, -98, 170, -58);
    ctx.quadraticCurveTo(40, -26, -166, -58);
    ctx.closePath();
    ctx.fill();
    // crown knob
    ctx.fillStyle = '#453221';
    ctx.beginPath();
    ctx.ellipse(0, -126, 16, 9, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(232,196,136,0.4)';
    ctx.beginPath();
    ctx.ellipse(-3, -129, 9, 4, -0.1, 0, TAU);
    ctx.fill();
    // woven rings following the cone
    ctx.strokeStyle = 'rgba(32,20,10,0.42)';
    ctx.lineWidth = 2.6;
    for (const k of [0.24, 0.48, 0.72]) {
      ctx.beginPath();
      ctx.moveTo(-160 * k - 4, -58 + 2);
      ctx.quadraticCurveTo(-14 * k, -118 - (1 - k) * 24, 168 * k + 4, -58 + 2);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(240,206,150,0.22)';
    ctx.lineWidth = 2;
    for (const k of [0.36, 0.6]) {
      ctx.beginPath();
      ctx.moveTo(-160 * k - 4, -60);
      ctx.quadraticCurveTo(-14 * k, -122 - (1 - k) * 20, 168 * k + 4, -60);
      ctx.stroke();
    }
    // ribs
    ctx.strokeStyle = 'rgba(25,15,8,0.5)';
    ctx.lineWidth = 2.4;
    for (let i = -6; i <= 6; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 25, -60);
      ctx.lineTo(i * 2.6, -122 + Math.abs(i) * 2.4);
      ctx.stroke();
    }
    // lit ribs on the left
    ctx.strokeStyle = 'rgba(255,226,170,0.2)';
    ctx.lineWidth = 2;
    for (let i = -5; i <= -1; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 25 - 3, -60);
      ctx.lineTo(i * 2.6 - 1.5, -120 + Math.abs(i) * 2.4);
      ctx.stroke();
    }
    // thick bound rim
    ctx.strokeStyle = '#3b2b1a';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-164, -58);
    ctx.quadraticCurveTo(0, -24, 168, -58);
    ctx.stroke();
    ctx.strokeStyle = '#8b7048';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-162, -61);
    ctx.quadraticCurveTo(0, -28, 166, -61);
    ctx.stroke();
    ctx.strokeStyle = rgba(C.goldPale, 0.34);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-158, -64);
    ctx.quadraticCurveTo(0, -32, 162, -64);
    ctx.stroke();
    // chin cord (tied under the chin, mostly in shadow)
    ctx.strokeStyle = 'rgba(30,20,12,0.55)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-132, -40);
    ctx.quadraticCurveTo(-96, 34, -64, 96);
    ctx.stroke();
    ctx.restore();
  }

  // ================= rim light =================
  rimStroke(ctx, rim, rimAlpha, 5.5, () => {
    if (rimSide === 'left') {
      ctx.beginPath();
      ctx.moveTo(-182, 226);
      ctx.bezierCurveTo(-174, 180, -126, 132, -56, 106);
      ctx.moveTo(-56, -78);
      ctx.bezierCurveTo(-26, -104, 22, -104, 52, -82);
      ctx.moveTo(-78, 14);
      ctx.bezierCurveTo(-84, 6, -82, -4, -72, -6);
      ctx.moveTo(-46, 214);
      ctx.quadraticCurveTo(-70, 190, -86, 154);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(190, 228);
      ctx.bezierCurveTo(180, 176, 130, 128, 50, 104);
      ctx.moveTo(64, -54);
      ctx.bezierCurveTo(78, -18, 76, 28, 58, 54);
      ctx.lineTo(42, 80);
      ctx.stroke();
    }
  });
  rimStroke(ctx, rim, rimAlpha * 0.46, 3, () => {
    if (rimSide === 'left') {
      ctx.beginPath();
      ctx.arc(18, -52, 86, -1.9, -0.5);
    } else {
      ctx.beginPath();
      ctx.arc(12, -28, 89, -0.74, 0.28);
    }
  });

  ctx.restore();
}

/** Mother (Li Ping) holding child. Origin at base, scale height ≈ 240 * s. Faces left. */
/** Mother (Li Ping) holding child. Origin at base, scale height ≈ 240 * s. Faces left. */
export function motherAndChild(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  opts: {
    hug?: number; // 0..1
    color?: string;
    color2?: string;
    rim?: string;
    rimAlpha?: number;
    alpha?: number;
    t?: number;
    flip?: boolean;
  } = {},
): void {
  const {
    hug = 0.7,
    color = '#432f25',
    color2 = '#160f0d',
    rim = C.goldBright,
    rimAlpha = 0.7,
    alpha = 1,
    t = 0,
    flip = false,
  } = opts;
  const sway = Math.sin(t * 1.2) * 3;
  const breathe = Math.sin(t * 1.2 + 0.4) * 1.4;
  const pull = hug * 12;
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  ctx.scale(s, s);
  ctx.globalAlpha *= alpha;

  const body = ctx.createLinearGradient(-116, -212, 84, 0);
  body.addColorStop(0, '#7a533d');
  body.addColorStop(0.28, color);
  body.addColorStop(0.62, color);
  body.addColorStop(1, color2);

  // ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.beginPath();
  ctx.ellipse(12, 8, 162, 26, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.beginPath();
  ctx.ellipse(10, 4, 136, 19, 0, 0, TAU);
  ctx.fill();

  // ===== back shawl / cloak wrapping behind mother =====
  ctx.fillStyle = linear(ctx, 60, -226, 150, -6, [
    [0, '#2c3a46'],
    [0.5, '#1b252f'],
    [1, '#0b1016'],
  ]);
  ctx.beginPath();
  ctx.moveTo(58, -218);
  ctx.bezierCurveTo(112, -202, 144 - sway, -138, 156 + sway * 0.6, -62);
  ctx.quadraticCurveTo(174, -22, 150, 2);
  ctx.lineTo(86, 2);
  ctx.quadraticCurveTo(118, -60, 100, -126);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = rgba(C.goldPale, 0.22);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(64, -214);
  ctx.bezierCurveTo(112, -198, 142 - sway, -136, 152 + sway * 0.6, -64);
  ctx.stroke();

  // ===== mother's skirt / seated body =====
  const robePath = () => {
    ctx.beginPath();
    ctx.moveTo(-112, 0);
    ctx.bezierCurveTo(-122, -46, -84, -92, -40, -130);
    ctx.bezierCurveTo(-8, -190, 36, -228, 72, -216);
    ctx.bezierCurveTo(106, -198, 108, -120, 122, -52);
    ctx.quadraticCurveTo(140, -8, 114, 0);
    ctx.closePath();
  };
  ctx.fillStyle = body;
  robePath();
  ctx.fill();
  ctx.save();
  robePath();
  ctx.clip();
  // warm light from the left (fire), deep shadow on the right knee
  ctx.fillStyle = linear(ctx, -116, -140, 20, 0, [
    [0, 'rgba(255,196,116,0.3)'],
    [0.45, 'rgba(255,196,116,0.08)'],
    [1, 'rgba(255,196,116,0)'],
  ]);
  ctx.fillRect(-130, -220, 160, 230);
  ctx.fillStyle = linear(ctx, 20, -210, 140, -10, [
    [0, 'rgba(4,3,3,0)'],
    [0.55, 'rgba(4,3,3,0.24)'],
    [1, 'rgba(4,3,3,0.56)'],
  ]);
  ctx.fillRect(0, -230, 150, 240);
  // cloth folds
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(8,5,4,0.42)';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(40, -184);
  ctx.quadraticCurveTo(54, -100, 88, -20);
  ctx.moveTo(10, -126);
  ctx.quadraticCurveTo(20, -72, 36, -10);
  ctx.moveTo(72, -186);
  ctx.quadraticCurveTo(96, -112, 108, -30);
  ctx.moveTo(-10, -82);
  ctx.quadraticCurveTo(8, -52, 22, -12);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,200,128,0.18)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(30, -176);
  ctx.quadraticCurveTo(42, -100, 74, -24);
  ctx.moveTo(2, -120);
  ctx.quadraticCurveTo(8, -74, 24, -18);
  ctx.stroke();
  // patched cloth + stitches
  ctx.fillStyle = 'rgba(214,182,132,0.2)';
  ctx.beginPath();
  ctx.roundRect(30, -98, 38, 32, 4);
  ctx.fill();
  ctx.strokeStyle = 'rgba(236,206,156,0.42)';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.roundRect(34, -94, 30, 24, 3);
  ctx.stroke();
  ctx.setLineDash([]);
  // hem embroidery band
  ctx.strokeStyle = 'rgba(236,196,128,0.32)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-104, -12);
  ctx.quadraticCurveTo(-60, -2, -10, -8);
  ctx.quadraticCurveTo(50, 4, 118, -8);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(236,196,128,0.22)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    const px = -78 + i * 22;
    ctx.beginPath();
    ctx.arc(px, -15 + Math.sin(i * 1.3) * 2, 4.6, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
  }
  ctx.restore();

  // ===== child: swaddled bundle leaning toward mother =====
  const childG = linear(ctx, -120 + pull, -130, -20 + pull, 0, [
    [0, '#5a3a2c'],
    [0.5, '#3a261e'],
    [1, '#1d1310'],
  ]);
  ctx.fillStyle = childG;
  ctx.beginPath();
  ctx.moveTo(-110 + pull * 0.5, -2);
  ctx.bezierCurveTo(-124 + pull, -52, -108 + pull, -102, -72 + pull, -118);
  ctx.bezierCurveTo(-46 + pull, -130, -24 + pull, -104, -24 + pull, -64);
  ctx.quadraticCurveTo(-22 + pull, -22, -30 + pull, -2);
  ctx.closePath();
  ctx.fill();
  // swaddle blanket band of faded crimson with pattern
  ctx.fillStyle = 'rgba(150,52,38,0.72)';
  ctx.beginPath();
  ctx.moveTo(-118 + pull, -34);
  ctx.quadraticCurveTo(-84 + pull, -50, -50 + pull, -44);
  ctx.quadraticCurveTo(-34 + pull, -40, -26 + pull, -48);
  ctx.lineTo(-24 + pull, -22);
  ctx.quadraticCurveTo(-56 + pull, -18, -86 + pull, -14);
  ctx.quadraticCurveTo(-104 + pull, -12, -112 + pull, -6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = rgba(C.goldPale, 0.4);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-114 + pull, -32);
  ctx.quadraticCurveTo(-84 + pull, -46, -52 + pull, -42);
  ctx.stroke();
  ctx.fillStyle = 'rgba(248,224,180,0.34)';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(-96 + pull + i * 18, -28 - Math.sin(i) * 2, 2.6, 0, TAU);
    ctx.fill();
  }
  // swaddle diagonal fold
  ctx.strokeStyle = 'rgba(8,5,4,0.4)';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(-92 + pull, -110);
  ctx.quadraticCurveTo(-70 + pull, -74, -58 + pull, -30);
  ctx.moveTo(-52 + pull, -112);
  ctx.quadraticCurveTo(-40 + pull, -70, -38 + pull, -20);
  ctx.stroke();
  // warm firelight on the child's back edge
  ctx.fillStyle = linear(ctx, -124 + pull, 0, -70 + pull, 0, [
    [0, 'rgba(255,186,104,0.34)'],
    [1, 'rgba(255,186,104,0)'],
  ]);
  ctx.beginPath();
  ctx.moveTo(-110 + pull * 0.5, -2);
  ctx.bezierCurveTo(-124 + pull, -52, -108 + pull, -102, -72 + pull, -118);
  ctx.lineTo(-86 + pull, -64);
  ctx.quadraticCurveTo(-96 + pull, -26, -94 + pull, -2);
  ctx.closePath();
  ctx.fill();

  // ===== mother's head (bowed toward child) =====
  ctx.save();
  ctx.translate(32 - pull * 0.12, -202 + pull * 0.1 + breathe);
  ctx.rotate(-0.2 + hug * 0.12);
  // bun + wooden hairpin
  ctx.fillStyle = '#0d0b0c';
  ctx.beginPath();
  ctx.ellipse(31, -19, 22, 19, 0.2, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#7a5a38';
  ctx.lineWidth = 4.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(12, -34);
  ctx.lineTo(52, -20);
  ctx.stroke();
  // hair mass
  ctx.beginPath();
  ctx.ellipse(14, 0, 36, 38, 0.1, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(84,86,96,0.5)';
  ctx.beginPath();
  ctx.ellipse(26, -20, 9, 4, 0.7, 0, TAU);
  ctx.fill();
  // loose hair at the nape
  ctx.strokeStyle = '#0d0b0c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(40, 22);
  ctx.quadraticCurveTo(48, 44, 40, 62);
  ctx.moveTo(32, 28);
  ctx.quadraticCurveTo(36, 44, 30, 56);
  ctx.stroke();
  // face (looking down-left)
  const faceG = ctx.createLinearGradient(-38, -22, 30, 36);
  faceG.addColorStop(0, '#e0b084');
  faceG.addColorStop(0.55, '#ba8861');
  faceG.addColorStop(1, '#865e42');
  ctx.fillStyle = faceG;
  ctx.beginPath();
  ctx.moveTo(-28, -6);
  ctx.bezierCurveTo(-22, -28, 12, -32, 28, -12);
  ctx.bezierCurveTo(36, 10, 26, 34, 6, 38);
  ctx.bezierCurveTo(-16, 38, -32, 22, -34, 8);
  ctx.lineTo(-40, 2);
  ctx.quadraticCurveTo(-42, -4, -34, -4);
  ctx.closePath();
  ctx.fill();
  // cheek warmth & shadow
  ctx.fillStyle = 'rgba(210,110,86,0.24)';
  ctx.beginPath();
  ctx.ellipse(-14, 16, 12, 7, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(60,34,20,0.22)';
  ctx.beginPath();
  ctx.ellipse(14, 14, 12, 20, -0.25, 0, TAU);
  ctx.fill();
  // hairline + fringe strand
  ctx.fillStyle = '#0d0b0c';
  ctx.beginPath();
  ctx.moveTo(-28, -8);
  ctx.bezierCurveTo(-18, -32, 16, -34, 32, -12);
  ctx.quadraticCurveTo(4, -22, -10, -16);
  ctx.quadraticCurveTo(-20, -14, -28, -8);
  ctx.fill();
  ctx.strokeStyle = '#0d0b0c';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(-26, -10);
  ctx.quadraticCurveTo(-32, 4, -30, 16);
  ctx.stroke();
  // brow: soft, tired
  ctx.strokeStyle = '#2a1a14';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-27, -6);
  ctx.quadraticCurveTo(-20, -10, -12, -6.5);
  ctx.stroke();
  // closed eye with lashes
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(-25, 2);
  ctx.quadraticCurveTo(-18, 7.5, -9, 2.5);
  ctx.stroke();
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-22, 5);
  ctx.lineTo(-24.5, 8.6);
  ctx.moveTo(-17, 6);
  ctx.lineTo(-17.6, 10);
  ctx.stroke();
  // nose
  ctx.strokeStyle = 'rgba(92,56,34,0.62)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-36, 2);
  ctx.quadraticCurveTo(-42, 8, -37, 11);
  ctx.lineTo(-31, 10);
  ctx.stroke();
  // lips: faint, gentle
  ctx.fillStyle = '#b76a5e';
  ctx.beginPath();
  ctx.moveTo(-30, 22);
  ctx.quadraticCurveTo(-22, 19.6, -14, 21.6);
  ctx.quadraticCurveTo(-22, 26, -30, 22);
  ctx.fill();
  ctx.strokeStyle = 'rgba(102,46,38,0.55)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-30, 22.2);
  ctx.quadraticCurveTo(-22, 23.4, -13.6, 21.2);
  ctx.stroke();
  // ear
  ctx.fillStyle = '#b2825e';
  ctx.beginPath();
  ctx.ellipse(27, 9, 5.4, 8.4, 0.2, 0, TAU);
  ctx.fill();
  ctx.restore();

  // second arm (behind the child, cradling its head from the far side)
  ctx.strokeStyle = color2;
  ctx.lineWidth = 29;
  ctx.beginPath();
  ctx.moveTo(28, -152 + breathe);
  ctx.bezierCurveTo(-16, -182, -72, -172, -102 + pull * 0.8, -142 + hug * 4);
  ctx.stroke();
  ctx.fillStyle = '#a67a58';
  ctx.beginPath();
  ctx.ellipse(-110 + pull * 0.8, -136 + hug * 4, 14.5, 12.5, 0.2, 0, TAU);
  ctx.fill();

  // ===== child's head, tucked at mother's chest =====
  ctx.save();
  ctx.translate(-78 + pull, -142 + pull * 0.3 - hug * 2 + breathe * 0.6);
  ctx.rotate(0.15 + hug * 0.15);
  // soft dark hair
  ctx.fillStyle = '#0d0b0c';
  ctx.beginPath();
  ctx.arc(-4, -4, 34, 0, TAU);
  ctx.fill();
  // tiny hair tuft
  ctx.beginPath();
  ctx.ellipse(-12, -34, 6, 10, -0.4, 0, TAU);
  ctx.fill();
  // face
  const cSkin = ctx.createLinearGradient(-20, -24, 30, 30);
  cSkin.addColorStop(0, '#efc9a2');
  cSkin.addColorStop(0.55, '#d3a377');
  cSkin.addColorStop(1, '#a87a56');
  ctx.fillStyle = cSkin;
  ctx.beginPath();
  ctx.moveTo(-2, -26);
  ctx.bezierCurveTo(18, -26, 30, -10, 28, 10);
  ctx.bezierCurveTo(26, 26, 10, 34, -4, 28);
  ctx.bezierCurveTo(-22, 22, -28, 6, -24, -10);
  ctx.bezierCurveTo(-22, -20, -12, -26, -2, -26);
  ctx.closePath();
  ctx.fill();
  // hair fringe
  ctx.fillStyle = '#0d0b0c';
  ctx.beginPath();
  ctx.moveTo(-26, -10);
  ctx.quadraticCurveTo(-16, -35, 17, -28);
  ctx.quadraticCurveTo(8, -19, 3, -13);
  ctx.quadraticCurveTo(-2, -18, -7, -14);
  ctx.quadraticCurveTo(-14, -16, -26, -10);
  ctx.fill();
  // warm cheek + cool shade
  ctx.fillStyle = 'rgba(232,126,104,0.34)';
  ctx.beginPath();
  ctx.ellipse(12, 11, 9, 6, 0.1, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(92,56,34,0.2)';
  ctx.beginPath();
  ctx.ellipse(18, 6, 7, 16, -0.2, 0, TAU);
  ctx.fill();
  // brows + closed eyes
  ctx.strokeStyle = '#3a231a';
  ctx.lineCap = 'round';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(2, -5);
  ctx.quadraticCurveTo(8, -8, 14, -5);
  ctx.moveTo(19, -4.6);
  ctx.quadraticCurveTo(23, -7, 27, -4.6);
  ctx.stroke();
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(3, 2.6);
  ctx.quadraticCurveTo(9, 6.4, 15, 2.6);
  ctx.moveTo(19, 2.8);
  ctx.quadraticCurveTo(23, 5.6, 27, 2.8);
  ctx.stroke();
  // nose + small mouth
  ctx.strokeStyle = 'rgba(110,66,44,0.55)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(18, 6);
  ctx.quadraticCurveTo(22, 10.4, 18.6, 12.4);
  ctx.stroke();
  ctx.fillStyle = '#c8756a';
  ctx.beginPath();
  ctx.ellipse(14, 18, 5, 3, 0.1, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(110,52,44,0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(9, 18);
  ctx.quadraticCurveTo(14, 20.4, 19, 17.8);
  ctx.stroke();
  // ear
  ctx.fillStyle = '#cfa077';
  ctx.beginPath();
  ctx.ellipse(-20, 6, 5, 7, -0.2, 0, TAU);
  ctx.fill();
  ctx.restore();

  // ===== tiny hand gripping mother's collar =====
  ctx.fillStyle = '#ddb188';
  ctx.beginPath();
  ctx.ellipse(-42 + pull, -86, 9.5, 8, -0.3, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(120,74,48,0.5)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-46 + pull, -88);
  ctx.lineTo(-42 + pull, -83);
  ctx.moveTo(-41 + pull, -90);
  ctx.lineTo(-37 + pull, -84);
  ctx.stroke();

  // ===== mother's arm wrapping around the child (lower, under the child's chin) =====
  const armG = ctx.createLinearGradient(10, -146, -100, -76);
  armG.addColorStop(0, '#5a3f2f');
  armG.addColorStop(0.6, color);
  armG.addColorStop(1, '#2a1c16');
  ctx.strokeStyle = armG;
  ctx.lineWidth = 34;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(12, -138 + breathe);
  ctx.bezierCurveTo(-30, -140 - pull * 0.4 + breathe, -62, -114 + hug * 8, -88 + pull, -88 - hug * 12);
  ctx.stroke();
  // sleeve fold lines on arm
  ctx.strokeStyle = 'rgba(8,5,4,0.4)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-22, -148 + breathe);
  ctx.quadraticCurveTo(-42, -138 + breathe, -56, -120 + hug * 4);
  ctx.moveTo(-44, -128 + breathe);
  ctx.quadraticCurveTo(-60, -120 + breathe * 0.6, -70, -104 - hug * 4);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,196,120,0.26)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(8, -152 + breathe);
  ctx.bezierCurveTo(-28, -154, -60, -134, -84, -110 - hug * 6);
  ctx.stroke();
  // sleeve cuff band
  ctx.strokeStyle = 'rgba(214,164,96,0.5)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-76 + pull, -84 - hug * 10);
  ctx.lineTo(-70 + pull, -106 - hug * 12);
  ctx.stroke();
  // hand cradling the child
  ctx.fillStyle = '#c2946c';
  ctx.beginPath();
  ctx.ellipse(-94 + pull, -84 - hug * 12, 17, 13.5, -0.42, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,210,150,0.35)';
  ctx.beginPath();
  ctx.ellipse(-99 + pull, -86 - hug * 12, 8, 5.4, -0.4, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(84,50,32,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-109 + pull, -84 - hug * 12);
  ctx.quadraticCurveTo(-105 + pull, -78 - hug * 12, -97 + pull, -76 - hug * 10);
  ctx.moveTo(-103 + pull, -90 - hug * 12);
  ctx.quadraticCurveTo(-99 + pull, -82 - hug * 12, -91 + pull, -80 - hug * 10);
  ctx.stroke();

  // ===== warm rim light (fire from the left) =====
  rimStroke(ctx, rim, rimAlpha, 4.2, () => {
    ctx.beginPath();
    ctx.moveTo(-108, -6);
    ctx.bezierCurveTo(-118, -50, -88, -96, -42, -134);
    ctx.moveTo(-116 + pull, -64);
    ctx.bezierCurveTo(-122 + pull, -88, -110 + pull, -108, -94 + pull, -118);
  });
  rimStroke(ctx, rim, rimAlpha * 0.8, 3.2, () => {
    ctx.beginPath();
    ctx.moveTo(-104, -158);
    ctx.bezierCurveTo(-125, -144, -134, -130, -134, -118);
    ctx.moveTo(62, -215);
    ctx.bezierCurveTo(112, -198, 144 - sway, -136, 152 + sway * 0.6, -64);
  });
  rimStroke(ctx, rim, rimAlpha * 0.64, 2.8, () => {
    ctx.beginPath();
    ctx.arc(28 - pull * 0.12, -206 + pull * 0.1 + breathe, 35, -2.5, -0.9);
  });
  ctx.restore();
}

/** Huang Rong, full body, origin at feet, height ≈ 290 * s. Faces left by default. */
/** Huang Rong, full body, origin at feet, height ≈ 294 * s. Faces left by default. */
export function huangRong(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  opts: FigureOpts & { branch?: boolean; flute?: boolean; hairFlow?: number } = {},
): void {
  const {
    color = '#e3ece4',
    color2 = '#7fa6a0',
    rim = '#fff1d0',
    rimAlpha = 0.8,
    alpha = 1,
    flip = false,
    t = 0,
    phase = 0,
    branch = false,
    flute = false,
    hairFlow = 1,
  } = opts;
  const flow = Math.sin(t * 1.8 + phase) * 10 * hairFlow;
  const flow2 = Math.sin(t * 2.2 + phase + 0.9) * 7 * hairFlow;
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  ctx.scale(s, s);
  ctx.globalAlpha *= alpha;

  // soft ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  ctx.beginPath();
  ctx.ellipse(4, 4, 92, 15, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.24)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 70, 11, 0, 0, TAU);
  ctx.fill();

  // ===== long hair behind, with cool sheen =====
  const hairBack = ctx.createLinearGradient(0, -280, 60, -60);
  hairBack.addColorStop(0, '#1a1a22');
  hairBack.addColorStop(0.5, '#101016');
  hairBack.addColorStop(1, '#07070b');
  ctx.fillStyle = hairBack;
  ctx.beginPath();
  ctx.moveTo(-8, -276);
  ctx.bezierCurveTo(26, -280, 46, -244, 50 + flow * 0.4, -190);
  ctx.bezierCurveTo(56 + flow, -142, 36 + flow2, -96, 58 + flow * 1.8, -46);
  ctx.bezierCurveTo(44 + flow * 1.2, -52, 32 + flow * 0.8, -72, 26 + flow * 0.6, -98);
  ctx.bezierCurveTo(18 + flow * 0.4, -70, 28 + flow2, -38, 46 + flow * 1.5, -18);
  ctx.bezierCurveTo(20 + flow, -30, 8 + flow * 0.4, -80, 14, -140);
  ctx.bezierCurveTo(15, -190, 2, -228, -16, -246);
  ctx.closePath();
  ctx.fill();
  // hair sheen strands
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(132,150,186,0.26)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(16, -258);
  ctx.bezierCurveTo(40, -236, 44 + flow * 0.2, -186, 40 + flow * 0.5, -138);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(132,150,186,0.16)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(24, -250);
  ctx.bezierCurveTo(48, -218, 50 + flow * 0.3, -164, 52 + flow * 0.7, -112);
  ctx.stroke();
  // loose hair strands at the tips
  ctx.strokeStyle = '#0c0c12';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(56 + flow * 1.8, -46);
  ctx.quadraticCurveTo(66 + flow * 1.6, -36, 72 + flow * 1.4, -30);
  ctx.moveTo(48 + flow * 1.5, -20);
  ctx.quadraticCurveTo(58 + flow * 1.4, -10, 60 + flow * 1.2, 2);
  ctx.stroke();

  // ===== golden ribbons =====
  const ribbon = (width: number, alphaR: number, y0: number, spread: number) => {
    ctx.strokeStyle = rgba(C.goldPale, alphaR);
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(8, y0);
    ctx.bezierCurveTo(46, y0 + 2 + flow * 0.3, 76 + flow * 0.8, y0 + 22, 112 + flow * 1.5, y0 + 8 - spread);
    ctx.stroke();
  };
  ribbon(7.5, 0.94, -254, 0);
  ribbon(4.2, 0.88, -250, 34);
  ribbon(3, 0.6, -252, 20);
  // ribbon highlight
  ctx.strokeStyle = 'rgba(255,250,230,0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(14, -255);
  ctx.bezierCurveTo(48, -252 + flow * 0.3, 76 + flow * 0.8, -233, 106 + flow * 1.45, -244);
  ctx.stroke();
  // ribbon knot at hair
  ctx.fillStyle = C.goldBright;
  ctx.beginPath();
  ctx.ellipse(12, -252, 10, 6, 0.2, 0, TAU);
  ctx.fill();
  ctx.fillStyle = C.goldDark;
  ctx.beginPath();
  ctx.ellipse(12, -252, 4.2, 2.6, 0.2, 0, TAU);
  ctx.fill();

  // ===== underskirt (darker teal, peeks past the outer hem) =====
  ctx.fillStyle = linear(ctx, -50, -170, 74, -8, [
    [0, '#6d9892'],
    [0.5, '#4f7d79'],
    [1, '#2f5554'],
  ]);
  ctx.beginPath();
  ctx.moveTo(-28, -152);
  ctx.bezierCurveTo(-48, -108, -76 - flow * 0.6, -58, -74 - flow, -8);
  ctx.quadraticCurveTo(-40, 4, -18, -10);
  ctx.quadraticCurveTo(4, 2, 24, -11);
  ctx.quadraticCurveTo(52 + flow, 4, 92 + flow * 1.6, -8);
  ctx.bezierCurveTo(74 + flow, -66, 46, -116, 28, -152);
  ctx.closePath();
  ctx.fill();

  // ===== main gown =====
  const dress = ctx.createLinearGradient(-64, -214, 68, -10);
  dress.addColorStop(0, '#f7f7ee');
  dress.addColorStop(0.3, color);
  dress.addColorStop(0.62, color);
  dress.addColorStop(1, color2);
  const skirtPath = () => {
    ctx.beginPath();
    ctx.moveTo(-30, -150);
    ctx.bezierCurveTo(-46, -110, -67 - flow * 0.5, -58, -62 - flow, -10);
    ctx.quadraticCurveTo(-34, 0, -18, -12);
    ctx.quadraticCurveTo(2, -2, 22, -15);
    ctx.quadraticCurveTo(48 + flow, -2, 82 + flow * 1.6, -14);
    ctx.bezierCurveTo(66 + flow, -68, 44, -116, 28, -152);
    ctx.closePath();
  };
  ctx.fillStyle = dress;
  skirtPath();
  ctx.fill();
  ctx.save();
  skirtPath();
  ctx.clip();
  // darker right flank
  ctx.fillStyle = linear(ctx, 0, -150, 74, -10, [
    [0, 'rgba(40,82,84,0)'],
    [0.55, 'rgba(40,82,84,0.24)'],
    [1, 'rgba(26,58,62,0.5)'],
  ]);
  ctx.fillRect(-90, -170, 190, 180);
  // translucent inner panel, pleated
  ctx.fillStyle = 'rgba(71,117,110,0.3)';
  ctx.beginPath();
  ctx.moveTo(-5, -142);
  ctx.quadraticCurveTo(-12, -72, -22, -8);
  ctx.lineTo(30, -10);
  ctx.quadraticCurveTo(19, -70, 21, -142);
  ctx.closePath();
  ctx.fill();
  // fine vertical pleats
  ctx.strokeStyle = 'rgba(42,86,86,0.2)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const px = -4 + i * 5.5;
    ctx.moveTo(px, -130);
    ctx.quadraticCurveTo(px - 1, -70, px - 3 + (i - 2) * 1.2, -14);
  }
  ctx.stroke();
  // big folds with lit ridges
  ctx.strokeStyle = 'rgba(48,92,92,0.36)';
  ctx.lineWidth = 2.6;
  [
    [-18, -136, -32 - flow * 0.5, -22],
    [4, -136, 2, -16],
    [22, -134, 50 + flow, -22],
    [34, -128, 72 + flow * 1.3, -30],
  ].forEach(([ax, ay, bx, by]) => {
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.quadraticCurveTo((ax + bx) / 2, (ay + by) / 2, bx, by);
    ctx.stroke();
  });
  ctx.strokeStyle = 'rgba(255,255,255,0.42)';
  ctx.lineWidth = 2;
  [
    [-24, -130, -40 - flow * 0.4, -26],
    [-2, -130, -6, -18],
    [16, -130, 36 + flow * 0.8, -24],
  ].forEach(([ax, ay, bx, by]) => {
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.quadraticCurveTo((ax + bx) / 2 - 4, (ay + by) / 2, bx, by);
    ctx.stroke();
  });
  // hem: pale band + gold cloud embroidery
  ctx.strokeStyle = 'rgba(255,250,238,0.5)';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-68 - flow, -17);
  ctx.quadraticCurveTo(-34, -5, -18, -17);
  ctx.quadraticCurveTo(2, -7, 22, -20);
  ctx.quadraticCurveTo(48 + flow, -7, 86 + flow * 1.6, -19);
  ctx.stroke();
  ctx.strokeStyle = rgba(C.goldBright, 0.75);
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-63 - flow, -25);
  ctx.quadraticCurveTo(-34, -13, -18, -25);
  ctx.quadraticCurveTo(2, -15, 22, -28);
  ctx.quadraticCurveTo(48 + flow, -15, 80 + flow * 1.6, -27);
  ctx.stroke();
  // tiny cloud curls along the hem
  ctx.strokeStyle = rgba(C.goldBright, 0.62);
  ctx.lineWidth = 1.8;
  for (let i = 0; i < 6; i++) {
    const px = -50 + i * 21 + flow * 0.2 * i;
    const py = -29 + Math.abs(i - 2.5) * 1.6 + (i % 2) * 1.2;
    ctx.beginPath();
    ctx.arc(px, py, 4.2, Math.PI * 0.95, Math.PI * 2.0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(px + 6.5, py + 1.4, 3, Math.PI * 1.1, Math.PI * 2.05);
    ctx.stroke();
  }
  ctx.restore();

  // ===== waist sash =====
  ctx.strokeStyle = C.gold;
  ctx.lineWidth = 7.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-30, -154);
  ctx.quadraticCurveTo(0, -146, 31, -155);
  ctx.stroke();
  ctx.strokeStyle = rgba(C.goldPale, 0.85);
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-28, -156.5);
  ctx.quadraticCurveTo(0, -149.5, 29, -157.5);
  ctx.stroke();
  // sash tail ribbons (teal + gold)
  ctx.strokeStyle = 'rgba(94,144,138,0.9)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(22, -150);
  ctx.bezierCurveTo(40 + flow * 0.3, -124, 34 + flow * 0.8, -92, 56 + flow * 1.3, -72);
  ctx.stroke();
  ctx.strokeStyle = rgba(C.goldPale, 0.86);
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.moveTo(26, -150);
  ctx.bezierCurveTo(48 + flow * 0.4, -126, 44 + flow, -96, 66 + flow * 1.3, -84);
  ctx.stroke();
  // jade pendant with tassel
  ctx.strokeStyle = rgba(C.goldDark, 0.8);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-6, -150);
  ctx.lineTo(-9, -132);
  ctx.stroke();
  ctx.fillStyle = '#7fb7a6';
  ctx.beginPath();
  ctx.arc(-9.5, -124, 8.5, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.beginPath();
  ctx.arc(-12.5, -127, 2.8, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = C.goldBright;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(-9.5, -124, 8.5, 0, TAU);
  ctx.stroke();
  ctx.strokeStyle = C.vermilionBright;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-9.5, -115);
  ctx.lineTo(-12 + flow * 0.3, -96);
  ctx.stroke();

  // ===== torso =====
  const torsoPath = () => {
    ctx.beginPath();
    ctx.moveTo(-27, -228);
    ctx.quadraticCurveTo(0, -240, 29, -226);
    ctx.quadraticCurveTo(34, -194, 28, -152);
    ctx.lineTo(-28, -152);
    ctx.quadraticCurveTo(-36, -190, -27, -228);
    ctx.closePath();
  };
  ctx.fillStyle = dress;
  torsoPath();
  ctx.fill();
  ctx.save();
  torsoPath();
  ctx.clip();
  // chest light + waist shade
  ctx.fillStyle = linear(ctx, -30, -232, 30, -152, [
    [0, 'rgba(255,255,255,0.5)'],
    [0.5, 'rgba(255,255,255,0)'],
    [1, 'rgba(40,82,84,0.32)'],
  ]);
  ctx.fillRect(-40, -244, 80, 100);
  // bust fold hint
  ctx.strokeStyle = 'rgba(60,104,102,0.35)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-22, -186);
  ctx.quadraticCurveTo(-8, -176, 4, -180);
  ctx.stroke();
  ctx.restore();

  // crossed collar: cream inner collar + gold piping
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(255,252,244,0.9)';
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.moveTo(-17, -230);
  ctx.quadraticCurveTo(-6, -210, 7, -194);
  ctx.stroke();
  ctx.strokeStyle = rgba(C.gold, 0.85);
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-25, -228);
  ctx.quadraticCurveTo(-10, -204, 10, -184);
  ctx.moveTo(14, -232);
  ctx.quadraticCurveTo(6, -214, -6, -196);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(86,130,126,0.5)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(20, -230);
  ctx.quadraticCurveTo(10, -210, -2, -192);
  ctx.stroke();

  // ===== far sleeve =====
  ctx.fillStyle = color2;
  ctx.beginPath();
  ctx.moveTo(24, -222);
  ctx.bezierCurveTo(46, -206, 58, -170, 50 + flow * 0.4, -134);
  ctx.quadraticCurveTo(31, -140, 24, -164);
  ctx.quadraticCurveTo(28, -196, 18, -214);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = rgba(C.goldPale, 0.55);
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(50 + flow * 0.4, -137);
  ctx.quadraticCurveTo(38, -134, 28, -150);
  ctx.stroke();

  // ===== near sleeve (wide, flowing) =====
  const sleevePath = () => {
    ctx.beginPath();
    ctx.moveTo(-25, -224);
    ctx.bezierCurveTo(-52, -216, -64, -186, -76 - flow * 0.3, -156);
    ctx.quadraticCurveTo(-62, -140, -46, -146);
    ctx.quadraticCurveTo(-34, -148, -28, -160);
    ctx.quadraticCurveTo(-22, -188, -10, -206);
    ctx.closePath();
  };
  ctx.fillStyle = dress;
  sleevePath();
  ctx.fill();
  ctx.save();
  sleevePath();
  ctx.clip();
  ctx.fillStyle = linear(ctx, -20, -220, -72, -150, [
    [0, 'rgba(255,255,255,0.42)'],
    [0.55, 'rgba(255,255,255,0)'],
    [1, 'rgba(44,88,90,0.32)'],
  ]);
  ctx.fillRect(-90, -236, 86, 110);
  ctx.strokeStyle = 'rgba(50,94,94,0.34)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-32, -214);
  ctx.quadraticCurveTo(-52, -196, -58, -164);
  ctx.moveTo(-22, -206);
  ctx.quadraticCurveTo(-36, -188, -40, -160);
  ctx.stroke();
  ctx.restore();
  // sleeve hem: white band + gold line
  ctx.strokeStyle = 'rgba(255,251,240,0.86)';
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.moveTo(-77 - flow * 0.3, -156);
  ctx.quadraticCurveTo(-61, -140, -44, -147);
  ctx.stroke();
  ctx.strokeStyle = rgba(C.goldBright, 0.72);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-76 - flow * 0.3, -160);
  ctx.quadraticCurveTo(-61, -145, -45, -151.5);
  ctx.stroke();
  // hand (slender, relaxed)
  ctx.fillStyle = '#f0d6bd';
  ctx.beginPath();
  ctx.ellipse(-64 - flow * 0.16, -151, 8.2, 10.2, 0.36, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,246,234,0.6)';
  ctx.beginPath();
  ctx.ellipse(-66 - flow * 0.16, -153, 3.6, 5.2, 0.4, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(150,98,74,0.5)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(-63 - flow * 0.16, -148, 5, 0.2, 1.9);
  ctx.stroke();

  // ===== peach branch =====
  if (branch) {
    ctx.save();
    ctx.translate(-66, -156);
    ctx.rotate(-0.85);
    // gnarled branch
    ctx.strokeStyle = '#5d3d2b';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(4, 8);
    ctx.quadraticCurveTo(-36, -26, -98, -30);
    ctx.stroke();
    ctx.strokeStyle = '#7c5840';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.quadraticCurveTo(-38, -30, -92, -34);
    ctx.stroke();
    // twigs
    ctx.strokeStyle = '#5d3d2b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-34, -20);
    ctx.quadraticCurveTo(-44, -48, -62, -58);
    ctx.moveTo(-66, -28);
    ctx.quadraticCurveTo(-76, -8, -96, -2);
    ctx.stroke();
    // blossoms: 5 round petals, glowing centers, buds & leaves
    const blossom = (bx: number, by: number, r: number, rot: number, warm: number) => {
      glow(ctx, bx, by, r * 2.6, C.peachLight, 0.3 + warm * 0.2);
      for (let k = 0; k < 5; k++) {
        const a = rot + (k / 5) * TAU;
        const px = bx + Math.cos(a) * r * 0.78;
        const py = by + Math.sin(a) * r * 0.78;
        ctx.fillStyle = k % 2 ? '#fde3d8' : '#f8c4ba';
        ctx.beginPath();
        ctx.ellipse(px, py, r * 0.62, r * 0.52, a, 0, TAU);
        ctx.fill();
        ctx.fillStyle = 'rgba(216,120,120,0.3)';
        ctx.beginPath();
        ctx.ellipse(px + Math.cos(a) * r * 0.16, py + Math.sin(a) * r * 0.16, r * 0.24, r * 0.2, a, 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = '#b23a2e';
      ctx.beginPath();
      ctx.arc(bx, by, r * 0.2, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#ffe6a6';
      ctx.lineWidth = Math.max(1, r * 0.09);
      for (let k = 0; k < 6; k++) {
        const a = rot + k * 1.05;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(a) * r * 0.42, by + Math.sin(a) * r * 0.42);
        ctx.stroke();
        ctx.fillStyle = '#ffe6a6';
        ctx.beginPath();
        ctx.arc(bx + Math.cos(a) * r * 0.46, by + Math.sin(a) * r * 0.46, r * 0.07, 0, TAU);
        ctx.fill();
      }
    };
    const spots: Array<[number, number, number, number]> = [
      [-20, -22, 11, 0.3],
      [-42, -34, 12, 1.1],
      [-64, -42, 10.5, 2.0],
      [-84, -32, 11.5, 0.7],
      [-58, -62, 10, 1.6],
      [-94, -10, 9.5, 2.4],
      [-104, -30, 8.5, 0.2],
      [-30, -46, 7.5, 0.9],
    ];
    spots.forEach(([bx, by, r, rot], i) => blossom(bx, by, r, rot + Math.sin(t * 1.5 + i) * 0.08, (i % 3) / 2));
    // buds
    ctx.fillStyle = '#e58f96';
    for (const [bx, by] of [
      [-108, -44],
      [-52, -70],
      [-78, -66],
    ] as Array<[number, number]>) {
      ctx.beginPath();
      ctx.ellipse(bx, by, 4.6, 6.4, 0.5, 0, TAU);
      ctx.fill();
    }
    // small leaves
    ctx.fillStyle = '#6f9b84';
    for (const [lx, ly, a] of [
      [-12, -10, 0.5],
      [-46, -22, -0.6],
      [-74, -22, 2.2],
    ] as Array<[number, number, number]>) {
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.ellipse(0, 0, 8.5, 3.4, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
  if (flute) {
    ctx.save();
    ctx.translate(-66, -152);
    ctx.rotate(-0.55 - flow * 0.01);
    // bamboo body
    ctx.strokeStyle = '#5f8469';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-26, 8);
    ctx.lineTo(132, -16);
    ctx.stroke();
    ctx.strokeStyle = '#a9c7a4';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-24, 5);
    ctx.lineTo(130, -19);
    ctx.stroke();
    // bamboo nodes
    ctx.strokeStyle = 'rgba(46,72,52,0.7)';
    ctx.lineWidth = 2.2;
    for (const px of [-4, 28, 60, 94]) {
      ctx.beginPath();
      ctx.moveTo(px, 3.4 - (px + 26) * 0.152);
      ctx.lineTo(px + 1.4, 11 - (px + 26) * 0.152);
      ctx.stroke();
    }
    // finger holes
    ctx.fillStyle = 'rgba(30,48,36,0.8)';
    for (const px of [10, 34, 52, 70, 90]) {
      const py = -2 - (px + 26) * 0.152;
      ctx.beginPath();
      ctx.arc(px, py, 1.9, 0, TAU);
      ctx.fill();
    }
    // red tassel hanging from the end
    const sw = Math.sin(t * 2.2) * 6;
    ctx.strokeStyle = C.vermilionBright;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-24, 8);
    ctx.quadraticCurveTo(-30 + sw * 0.4, 24, -26 + sw, 42);
    ctx.moveTo(-22, 9);
    ctx.quadraticCurveTo(-24 + sw * 0.5, 24, -18 + sw, 38);
    ctx.stroke();
    ctx.restore();
  }

  // ===== neck =====
  ctx.fillStyle = '#f0d2b6';
  ctx.beginPath();
  ctx.roundRect(-10, -250, 21, 28, 7);
  ctx.fill();
  // neck shadow
  ctx.fillStyle = 'rgba(160,104,78,0.3)';
  ctx.beginPath();
  ctx.ellipse(0, -246, 11, 6, 0.04, 0, TAU);
  ctx.fill();
  // back hair over shoulder
  ctx.fillStyle = '#101016';
  ctx.beginPath();
  ctx.moveTo(8, -260);
  ctx.bezierCurveTo(36, -252, 46, -216, 42 + flow * 0.5, -164);
  ctx.bezierCurveTo(33, -190, 22, -210, 8, -226);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(128,148,186,0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(18, -250);
  ctx.quadraticCurveTo(36, -224, 36 + flow * 0.3, -186);
  ctx.stroke();

  // ===== head (3/4 facing left) =====
  ctx.save();
  ctx.translate(-2, -264);
  // hair mass
  ctx.fillStyle = '#121217';
  ctx.beginPath();
  ctx.ellipse(8, -2, 30, 32, -0.06, 0, TAU);
  ctx.fill();
  // face
  const skin = ctx.createLinearGradient(-26, -16, 24, 24);
  skin.addColorStop(0, '#fbe7d3');
  skin.addColorStop(0.55, '#f2d6bd');
  skin.addColorStop(1, '#d2ab8c');
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.moveTo(-24, -12);
  ctx.bezierCurveTo(-18, -28, 10, -30, 22, -14);
  ctx.bezierCurveTo(29, 0, 26, 19, 14, 28);
  ctx.bezierCurveTo(2, 35, -15, 31, -24, 18);
  ctx.lineTo(-31, 9);
  ctx.quadraticCurveTo(-35, 5, -28, 2);
  ctx.closePath();
  ctx.fill();
  // soft cheek shadow
  ctx.fillStyle = 'rgba(180,110,86,0.2)';
  ctx.beginPath();
  ctx.ellipse(11, 14, 9, 12, -0.25, 0, TAU);
  ctx.fill();
  // fringe: parted, with fine strands
  ctx.fillStyle = '#111116';
  ctx.beginPath();
  ctx.moveTo(-26, -9);
  ctx.bezierCurveTo(-22, -35, 12, -37, 27, -14);
  ctx.quadraticCurveTo(15, -23, 3, -22);
  ctx.quadraticCurveTo(1, -15, -5, -10);
  ctx.quadraticCurveTo(-7, -17, -13, -20);
  ctx.quadraticCurveTo(-20, -17, -26, -9);
  ctx.fill();
  ctx.strokeStyle = 'rgba(104,116,156,0.5)';
  ctx.lineWidth = 1.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-12, -27);
  ctx.quadraticCurveTo(2, -32, 16, -23);
  ctx.stroke();
  // side locks framing the face
  ctx.fillStyle = '#111116';
  ctx.beginPath();
  ctx.moveTo(16, -18);
  ctx.quadraticCurveTo(26, -6, 23 + Math.sin(t * 1.6) * 1.5, 16);
  ctx.quadraticCurveTo(18, 4, 12, -8);
  ctx.closePath();
  ctx.fill();
  // golden hairpin with flower
  ctx.strokeStyle = C.goldBright;
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(-20, -25);
  ctx.quadraticCurveTo(2, -37, 25, -22);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,246,214,0.75)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-16, -28);
  ctx.quadraticCurveTo(2, -38, 22, -26);
  ctx.stroke();
  // flower pin
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * TAU + 0.4;
    ctx.fillStyle = k % 2 ? '#fbe0c0' : '#f5c48a';
    ctx.beginPath();
    ctx.ellipse(8 + Math.cos(a) * 5.2, -31 + Math.sin(a) * 5.2, 4.4, 3.2, a, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = C.vermilionBright;
  ctx.beginPath();
  ctx.arc(8, -31, 2.6, 0, TAU);
  ctx.fill();
  // dangling tassel from the pin
  const pinSw = Math.sin(t * 2 + 0.4) * 2.2;
  ctx.strokeStyle = rgba(C.goldPale, 0.85);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-17, -24);
  ctx.quadraticCurveTo(-22 + pinSw, -14, -20 + pinSw, -4);
  ctx.stroke();
  ctx.fillStyle = C.vermilionBright;
  ctx.beginPath();
  ctx.ellipse(-20 + pinSw, -2, 2.4, 4, 0, 0, TAU);
  ctx.fill();

  // brows
  ctx.strokeStyle = '#2e1d17';
  ctx.lineWidth = 2.1;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-23, -8);
  ctx.quadraticCurveTo(-17, -11.5, -10, -8.5);
  ctx.stroke();
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.moveTo(2, -9);
  ctx.quadraticCurveTo(8, -11.5, 14, -8);
  ctx.stroke();
  // eyes: almond whites, brown-gold iris, catchlights, lashes
  ctx.fillStyle = 'rgba(252,246,236,0.92)';
  ctx.beginPath();
  ctx.ellipse(-16, -1.5, 6.8, 4, 0.08, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(6, -1.5, 5.6, 3.6, 0.04, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#3a281e';
  ctx.beginPath();
  ctx.arc(-18.2, -1.2, 3.2, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(4.8, -1.2, 2.8, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#9a6a3e';
  ctx.beginPath();
  ctx.arc(-18.2, -0.4, 1.5, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,252,244,0.95)';
  ctx.beginPath();
  ctx.arc(-19.3, -2.4, 1.15, 0, TAU);
  ctx.arc(3.6, -2.3, 1.0, 0, TAU);
  ctx.fill();
  // upper lash lines
  ctx.strokeStyle = '#241712';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-24, -2.2);
  ctx.quadraticCurveTo(-17, -6.8, -9, -2.4);
  ctx.moveTo(0.5, -2.6);
  ctx.quadraticCurveTo(6.5, -6.4, 12.5, -2);
  ctx.stroke();
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-24.5, -2.4);
  ctx.lineTo(-27.5, -4.2);
  ctx.moveTo(12.6, -2.2);
  ctx.lineTo(15, -4);
  ctx.stroke();
  // nose hint
  ctx.strokeStyle = 'rgba(150,96,72,0.55)';
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.moveTo(-28, 4);
  ctx.quadraticCurveTo(-32, 9.5, -27.5, 11);
  ctx.stroke();
  // lips
  ctx.fillStyle = '#c66a62';
  ctx.beginPath();
  ctx.moveTo(-23, 17.5);
  ctx.quadraticCurveTo(-17, 14.6, -11, 17);
  ctx.quadraticCurveTo(-16, 22.4, -23, 17.5);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,214,200,0.5)';
  ctx.beginPath();
  ctx.ellipse(-16.5, 19.4, 3.8, 1.2, -0.1, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(120,52,48,0.55)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-22.4, 17.6);
  ctx.quadraticCurveTo(-17, 18.4, -11.2, 17.1);
  ctx.stroke();
  // blush
  ctx.fillStyle = 'rgba(236,142,128,0.3)';
  ctx.beginPath();
  ctx.ellipse(-6, 10, 10, 5.6, 0, 0, TAU);
  ctx.fill();
  // earring: pearl drop
  ctx.fillStyle = '#f6e3c3';
  ctx.beginPath();
  ctx.arc(18, 14, 3.2, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = C.goldBright;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(18, 17);
  ctx.lineTo(18 + Math.sin(t * 2.4) * 1.6, 25);
  ctx.stroke();
  ctx.fillStyle = C.goldBright;
  ctx.beginPath();
  ctx.arc(18 + Math.sin(t * 2.4) * 1.6, 27, 2.7, 0, TAU);
  ctx.fill();
  ctx.restore();

  // ===== rim light =====
  rimStroke(ctx, rim, rimAlpha, 3, () => {
    ctx.beginPath();
    ctx.moveTo(-25, -224);
    ctx.bezierCurveTo(-52, -216, -64, -186, -75, -158);
    ctx.moveTo(-30, -150);
    ctx.bezierCurveTo(-46, -110, -67 - flow * 0.5, -58, -62 - flow, -12);
    ctx.arc(-2, -264, 30, -2.35, -0.7);
  });
  rimStroke(ctx, rim, rimAlpha * 0.5, 2.2, () => {
    ctx.beginPath();
    ctx.moveTo(28, -226);
    ctx.quadraticCurveTo(38, -196, 30, -156);
    ctx.quadraticCurveTo(48, -108, 76 + flow * 1.4, -18);
  });
  ctx.restore();
}

/** Yang Kang, full body in golden princely robes. Origin at feet, height ≈ 315 * s. Faces left. */
/** Yang Kang, full body in golden princely robes. Origin at feet, height ≈ 322 * s (crown to ≈ 360). Faces left. */
export function yangKang(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  opts: FigureOpts & { fan?: boolean; crown?: boolean; empty?: boolean } = {},
): void {
  const {
    color = '#d4a13e',
    color2 = '#7a4617',
    rim = '#ffe6a8',
    rimAlpha = 0.75,
    alpha = 1,
    flip = false,
    t = 0,
    phase = 0,
    fan = true,
    crown = true,
    empty = false,
  } = opts;
  const flow = Math.sin(t * 2.1 + phase) * 5;
  const sway = Math.sin(t * 1.4 + phase) * 2;
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  ctx.scale(s, s);
  ctx.globalAlpha *= alpha;

  // ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.beginPath();
  ctx.ellipse(6, 5, 112, 20, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.beginPath();
  ctx.ellipse(4, 3, 86, 14, 0, 0, TAU);
  ctx.fill();

  // back cloak / train pooled behind
  ctx.fillStyle = linear(ctx, 30, -250, 120, -6, [
    [0, '#7e241d'],
    [0.55, '#571713'],
    [1, '#2e0c0a'],
  ]);
  ctx.beginPath();
  ctx.moveTo(20, -222);
  ctx.bezierCurveTo(64, -218, 104, -170, 118 + flow * 0.6, -98);
  ctx.bezierCurveTo(128 + flow, -58, 132 + flow * 1.3, -22, 118 + flow * 1.5, -2);
  ctx.quadraticCurveTo(76, 8, 40, -6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = rgba(C.goldPale, 0.4);
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(22, -222);
  ctx.bezierCurveTo(66, -218, 106, -170, 120 + flow * 0.6, -98);
  ctx.stroke();

  // ===== floor-length gold robe =====
  const robeGrad = ctx.createLinearGradient(-78, -306, 92, 0);
  robeGrad.addColorStop(0, '#f5d27a');
  robeGrad.addColorStop(0.2, color);
  robeGrad.addColorStop(0.52, color);
  robeGrad.addColorStop(1, color2);
  const skirtPath = () => {
    ctx.beginPath();
    ctx.moveTo(-52, -166);
    ctx.bezierCurveTo(-74, -114, -98 - flow, -54, -92 - flow, -6);
    ctx.quadraticCurveTo(-56, 6, -32, -8);
    ctx.quadraticCurveTo(0, 8, 30, -8);
    ctx.quadraticCurveTo(64, 6, 100 + flow, -6);
    ctx.bezierCurveTo(86, -66, 62, -120, 44, -166);
    ctx.closePath();
  };
  ctx.fillStyle = robeGrad;
  skirtPath();
  ctx.fill();
  ctx.save();
  skirtPath();
  ctx.clip();
  // right-side deep shade
  ctx.fillStyle = linear(ctx, -6, 0, 94, 0, [
    [0, 'rgba(58,28,8,0)'],
    [0.55, 'rgba(58,28,8,0.24)'],
    [1, 'rgba(34,14,5,0.56)'],
  ]);
  ctx.fillRect(-110, -200, 230, 220);
  // left lit sweep
  ctx.fillStyle = linear(ctx, -96, -150, -20, -20, [
    [0, 'rgba(255,243,204,0.35)'],
    [1, 'rgba(255,243,204,0)'],
  ]);
  ctx.fillRect(-110, -200, 110, 220);
  // crimson front panel (open coat showing the red under-robe)
  ctx.fillStyle = linear(ctx, -22, -166, 22, -8, [
    [0, '#a13528'],
    [0.55, '#7e241d'],
    [1, '#4a1411'],
  ]);
  ctx.beginPath();
  ctx.moveTo(-18, -166);
  ctx.quadraticCurveTo(-22, -90, -24 - flow * 0.4, -6);
  ctx.quadraticCurveTo(0, 4, 22 - flow * 0.2, -8);
  ctx.quadraticCurveTo(16, -88, 16, -166);
  ctx.closePath();
  ctx.fill();
  // inner panel pleats
  ctx.strokeStyle = 'rgba(42,10,8,0.3)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-8, -156);
  ctx.quadraticCurveTo(-10, -80, -12 - flow * 0.3, -10);
  ctx.moveTo(6, -156);
  ctx.quadraticCurveTo(6, -82, 4, -10);
  ctx.stroke();
  // gold coat edges framing the panel
  ctx.strokeStyle = rgba(C.goldPale, 0.86);
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-24, -166);
  ctx.quadraticCurveTo(-30, -88, -32 - flow * 0.4, -10);
  ctx.moveTo(22, -166);
  ctx.quadraticCurveTo(18, -88, 24 - flow * 0.2, -10);
  ctx.stroke();
  ctx.strokeStyle = rgba(C.goldBright, 0.5);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-29, -164);
  ctx.quadraticCurveTo(-36, -88, -38 - flow * 0.4, -14);
  ctx.moveTo(27, -164);
  ctx.quadraticCurveTo(24, -88, 30 - flow * 0.2, -14);
  ctx.stroke();
  // outer coat trim stripes & fold lines
  ctx.strokeStyle = rgba(C.goldPale, 0.55);
  ctx.lineWidth = 4;
  [
    [-60, -142, -80 - flow * 0.7, -20],
    [40, -150, 74 + flow * 0.7, -20],
    [52, -140, 92 + flow * 0.9, -14],
  ].forEach(([ax, ay, bx, by]) => {
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.quadraticCurveTo((ax + bx) / 2 + 8, (ay + by) / 2, bx, by);
    ctx.stroke();
  });
  ctx.strokeStyle = 'rgba(58,28,8,0.3)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-46, -150);
  ctx.quadraticCurveTo(-60, -90, -68 - flow * 0.5, -22);
  ctx.moveTo(34, -148);
  ctx.quadraticCurveTo(44, -86, 56 + flow * 0.6, -22);
  ctx.stroke();
  // hem: gold band with embroidered roundels (团花)
  ctx.fillStyle = 'rgba(92,32,18,0.55)';
  ctx.beginPath();
  ctx.moveTo(-98 - flow, -26);
  ctx.quadraticCurveTo(-56, -12, -32, -24);
  ctx.quadraticCurveTo(0, -8, 30, -24);
  ctx.quadraticCurveTo(64, -10, 104 + flow, -22);
  ctx.lineTo(104 + flow, -2);
  ctx.quadraticCurveTo(64, 10, 30, -4);
  ctx.quadraticCurveTo(0, 12, -32, -4);
  ctx.quadraticCurveTo(-56, 10, -98 - flow, -2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = rgba(C.goldPale, 0.88);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-96 - flow, -22);
  ctx.quadraticCurveTo(-56, -8, -32, -20);
  ctx.quadraticCurveTo(0, -4, 30, -20);
  ctx.quadraticCurveTo(64, -6, 102 + flow, -18);
  ctx.stroke();
  // roundel motifs along hem
  ctx.strokeStyle = rgba(C.goldBright, 0.72);
  ctx.lineWidth = 2;
  for (const [mx, my] of [
    [-74, -14],
    [-44, -10],
    [48, -12],
    [82, -13],
  ] as Array<[number, number]>) {
    ctx.beginPath();
    ctx.arc(mx + flow * (mx > 0 ? 0.8 : -0.8), my, 8, 0, TAU);
    ctx.stroke();
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * TAU + 0.4;
      ctx.beginPath();
      ctx.arc(mx + flow * (mx > 0 ? 0.8 : -0.8) + Math.cos(a) * 8, my + Math.sin(a) * 8, 2.4, 0, TAU);
      ctx.stroke();
    }
  }
  ctx.restore();

  // ===== torso =====
  const torsoPath = () => {
    ctx.beginPath();
    ctx.moveTo(-48, -250 + sway);
    ctx.quadraticCurveTo(0, -272 + sway, 48, -248 + sway);
    ctx.quadraticCurveTo(56, -210, 43, -160);
    ctx.lineTo(-43, -160);
    ctx.quadraticCurveTo(-58, -208, -48, -250 + sway);
    ctx.closePath();
  };
  ctx.fillStyle = robeGrad;
  torsoPath();
  ctx.fill();
  ctx.save();
  torsoPath();
  ctx.clip();
  // cel-shade on torso
  ctx.fillStyle = linear(ctx, -52, -260, 20, -170, [
    [0, 'rgba(255,244,208,0.34)'],
    [1, 'rgba(255,244,208,0)'],
  ]);
  ctx.fillRect(-64, -280, 96, 130);
  ctx.fillStyle = linear(ctx, 10, -264, 56, -166, [
    [0, 'rgba(58,28,8,0)'],
    [1, 'rgba(58,28,8,0.42)'],
  ]);
  ctx.fillRect(8, -280, 64, 130);
  // chest embroidery: small roundels
  ctx.strokeStyle = rgba(C.goldPale, 0.6);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(26, -216, 9, 0, TAU);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(24, -190, 5.5, 0, TAU);
  ctx.stroke();
  ctx.restore();

  // inner crimson collar + gold crossing
  ctx.fillStyle = C.crimson;
  ctx.beginPath();
  ctx.moveTo(-22, -256 + sway);
  ctx.lineTo(4, -212);
  ctx.lineTo(26, -252 + sway);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f0e2c8';
  ctx.beginPath();
  ctx.moveTo(-12, -258 + sway);
  ctx.lineTo(4, -230);
  ctx.lineTo(18, -256 + sway);
  ctx.closePath();
  ctx.fill();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = C.goldPale;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-38, -252 + sway);
  ctx.quadraticCurveTo(-18, -222, 12, -190);
  ctx.lineTo(-8, -164);
  ctx.stroke();
  ctx.strokeStyle = C.gold;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(34, -250 + sway);
  ctx.quadraticCurveTo(13, -222, -4, -194);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(96,52,18,0.6)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-33, -250 + sway);
  ctx.quadraticCurveTo(-13, -220, 9, -192);
  ctx.moveTo(30, -248 + sway);
  ctx.quadraticCurveTo(10, -220, -6, -196);
  ctx.stroke();

  // wide belt + gold buckle + jade + tassel
  ctx.fillStyle = '#521a16';
  ctx.beginPath();
  ctx.roundRect(-48, -172, 94, 18, 3);
  ctx.fill();
  ctx.fillStyle = C.goldBright;
  ctx.fillRect(-46, -170, 90, 5);
  ctx.fillStyle = 'rgba(60,20,14,0.6)';
  ctx.fillRect(-46, -161, 90, 2.4);
  // jade plaque
  ctx.fillStyle = C.goldDark;
  ctx.beginPath();
  ctx.roundRect(-13, -179, 26, 30, 6);
  ctx.fill();
  ctx.fillStyle = '#7fb9a8';
  ctx.beginPath();
  ctx.roundRect(-9, -175, 18, 22, 5);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.beginPath();
  ctx.ellipse(-3.5, -168, 3, 4.4, -0.4, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = C.goldBright;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(-13, -179, 26, 30, 6);
  ctx.stroke();
  // tassel hanging from belt
  ctx.strokeStyle = C.vermilionBright;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -149);
  ctx.quadraticCurveTo(2 + flow * 0.4, -136, -2 + flow * 0.6, -122);
  ctx.moveTo(3, -149);
  ctx.quadraticCurveTo(8 + flow * 0.4, -136, 5 + flow * 0.6, -124);
  ctx.stroke();
  ctx.fillStyle = C.goldBright;
  ctx.beginPath();
  ctx.arc(0, -149, 4, 0, TAU);
  ctx.fill();

  // ===== far sleeve =====
  ctx.fillStyle = color2;
  ctx.beginPath();
  ctx.moveTo(38, -244 + sway);
  ctx.bezierCurveTo(72, -226, 94, -188, 88 + flow, -144);
  ctx.quadraticCurveTo(60, -136, 38, -164);
  ctx.quadraticCurveTo(46, -198, 28, -226 + sway);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = rgba(C.goldPale, 0.62);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(87 + flow, -148);
  ctx.quadraticCurveTo(62, -140, 42, -160);
  ctx.stroke();
  ctx.fillStyle = '#d8b693';
  ctx.beginPath();
  ctx.ellipse(56, -142, 8.5, 10, 0.35, 0, TAU);
  ctx.fill();

  // ===== near sleeve (big, draped) =====
  const sleevePath = () => {
    ctx.beginPath();
    ctx.moveTo(-44, -246 + sway);
    ctx.bezierCurveTo(-74, -234, -94, -204, -90 - flow * 0.4, -164);
    ctx.quadraticCurveTo(-68, -144, -42, -156);
    ctx.quadraticCurveTo(-38, -190, -22, -212);
    ctx.quadraticCurveTo(-28, -236, -44, -246 + sway);
    ctx.closePath();
  };
  ctx.fillStyle = robeGrad;
  sleevePath();
  ctx.fill();
  ctx.save();
  sleevePath();
  ctx.clip();
  ctx.fillStyle = linear(ctx, -46, -244, -92, -160, [
    [0, 'rgba(255,244,210,0.4)'],
    [0.55, 'rgba(255,244,210,0)'],
    [1, 'rgba(58,28,8,0.36)'],
  ]);
  ctx.fillRect(-110, -260, 100, 130);
  ctx.strokeStyle = 'rgba(58,28,8,0.34)';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-48, -232 + sway);
  ctx.quadraticCurveTo(-72, -210, -80, -168);
  ctx.moveTo(-36, -218);
  ctx.quadraticCurveTo(-52, -194, -56, -160);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,240,200,0.3)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-56, -238 + sway);
  ctx.quadraticCurveTo(-80, -216, -88, -180);
  ctx.stroke();
  ctx.restore();
  // sleeve cuff bands
  ctx.strokeStyle = rgba(C.goldPale, 0.86);
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-90 - flow * 0.4, -164);
  ctx.quadraticCurveTo(-68, -144, -42, -156);
  ctx.stroke();
  ctx.strokeStyle = '#8a2a20';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-89 - flow * 0.4, -170);
  ctx.quadraticCurveTo(-68, -151, -44, -162);
  ctx.stroke();
  // hand
  ctx.fillStyle = '#e6c8a8';
  ctx.beginPath();
  ctx.ellipse(-72, -160, 10, 12.5, 0.3, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,246,230,0.5)';
  ctx.beginPath();
  ctx.ellipse(-75, -164, 4.4, 5.6, 0.4, 0, TAU);
  ctx.fill();

  if (fan && !empty) {
    // folding fan, painted with a plum branch
    ctx.save();
    ctx.translate(-74, -166);
    ctx.rotate(-0.55 + Math.sin(t * 2.0 + phase) * 0.04);
    ctx.fillStyle = '#f5e8cc';
    ctx.strokeStyle = C.goldDark;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-48, -78);
    ctx.quadraticCurveTo(-8, -102, 38, -84);
    ctx.closePath();
    ctx.fill();
    ctx.save();
    ctx.clip();
    // paper shading
    ctx.fillStyle = linear(ctx, -44, -84, 30, -20, [
      [0, 'rgba(255,255,255,0.4)'],
      [0.6, 'rgba(255,255,255,0)'],
      [1, 'rgba(110,70,26,0.28)'],
    ]);
    ctx.fillRect(-60, -110, 110, 112);
    // ink plum branch
    ctx.strokeStyle = 'rgba(60,36,24,0.85)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-36, -22);
    ctx.quadraticCurveTo(-24, -52, -12, -78);
    ctx.moveTo(-26, -44);
    ctx.quadraticCurveTo(-12, -52, 4, -58);
    ctx.moveTo(-18, -64);
    ctx.quadraticCurveTo(-26, -74, -34, -76);
    ctx.stroke();
    // red plum blossoms
    for (const [bx, by, br] of [
      [-12, -78, 5.5],
      [4, -58, 4.6],
      [-34, -76, 4.2],
      [-22, -52, 3.8],
    ] as Array<[number, number, number]>) {
      ctx.fillStyle = C.vermilionBright;
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * TAU + bx;
        ctx.beginPath();
        ctx.arc(bx + Math.cos(a) * br, by + Math.sin(a) * br, br * 0.72, 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = C.goldBright;
      ctx.beginPath();
      ctx.arc(bx, by, br * 0.36, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
    // ribs
    ctx.strokeStyle = 'rgba(122,70,23,0.55)';
    ctx.lineWidth = 1.6;
    for (let i = 1; i < 8; i++) {
      const a = -0.42 - i * 0.135;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(Math.PI + a) * 98, Math.sin(Math.PI + a) * 98);
      ctx.stroke();
    }
    ctx.strokeStyle = C.goldDark;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-48, -78);
    ctx.quadraticCurveTo(-8, -102, 38, -84);
    ctx.closePath();
    ctx.stroke();
    // fan pivot + tassel
    ctx.fillStyle = C.goldBright;
    ctx.beginPath();
    ctx.arc(0, 0, 5.5, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = C.vermilionBright;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.quadraticCurveTo(8, 20, 2 + flow * 0.8, 38);
    ctx.stroke();
    ctx.restore();
  }

  // ===== neck & head =====
  ctx.fillStyle = '#e3c3a4';
  ctx.beginPath();
  ctx.roundRect(-13, -276 + sway, 27, 32, 8);
  ctx.fill();
  ctx.fillStyle = 'rgba(140,86,58,0.34)';
  ctx.beginPath();
  ctx.ellipse(0, -270 + sway, 14, 7, 0.05, 0, TAU);
  ctx.fill();
  ctx.save();
  ctx.translate(0, -294 + sway);
  // hair
  ctx.fillStyle = '#0e0d10';
  ctx.beginPath();
  ctx.ellipse(0, -2, 28, 31, -0.06, 0, TAU);
  ctx.fill();
  // topknot
  ctx.beginPath();
  ctx.ellipse(-2, -34, 16, 14, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = rgba(C.goldBright, 0.9);
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-20, -36);
  ctx.lineTo(26, -40);
  ctx.stroke();
  // face
  const skin = ctx.createLinearGradient(-28, -18, 24, 24);
  skin.addColorStop(0, '#fae6cf');
  skin.addColorStop(0.55, '#ecd2b3');
  skin.addColorStop(1, '#c8a17c');
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.moveTo(-23, -11);
  ctx.bezierCurveTo(-17, -27, 10, -29, 21, -13);
  ctx.bezierCurveTo(28, 0, 25, 18, 13, 27);
  ctx.bezierCurveTo(2, 34, -14, 30, -22, 17);
  ctx.lineTo(-29, 8);
  ctx.quadraticCurveTo(-33, 4, -27, 1);
  ctx.closePath();
  ctx.fill();
  // cheek contour
  ctx.fillStyle = 'rgba(160,96,70,0.2)';
  ctx.beginPath();
  ctx.ellipse(11, 13, 8.5, 12, -0.25, 0, TAU);
  ctx.fill();
  // hairline with parted locks
  ctx.fillStyle = '#0e0d10';
  ctx.beginPath();
  ctx.moveTo(-25, -9);
  ctx.bezierCurveTo(-20, -33, 12, -35, 26, -13);
  ctx.quadraticCurveTo(13, -22, 2, -21);
  ctx.quadraticCurveTo(0, -14, -5, -10);
  ctx.quadraticCurveTo(-8, -16, -14, -19);
  ctx.quadraticCurveTo(-20, -16, -25, -9);
  ctx.fill();
  // sideburn / side lock
  ctx.beginPath();
  ctx.moveTo(16, -18);
  ctx.quadraticCurveTo(25, -6, 22, 10);
  ctx.quadraticCurveTo(17, 0, 12, -8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(92,90,100,0.6)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-12, -25);
  ctx.quadraticCurveTo(2, -30, 14, -23);
  ctx.stroke();
  // phoenix eyes (narrow, clever)
  ctx.fillStyle = 'rgba(250,244,232,0.9)';
  ctx.beginPath();
  ctx.ellipse(-15.5, -1.6, 6.2, 3.2, 0.08, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(6.5, -1.6, 5.4, 2.9, 0.04, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#261a14';
  ctx.beginPath();
  ctx.arc(-17.4, -1.4, 2.7, 0, TAU);
  ctx.arc(4.8, -1.4, 2.4, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,250,238,0.9)';
  ctx.beginPath();
  ctx.arc(-18.3, -2.4, 0.95, 0, TAU);
  ctx.arc(3.9, -2.3, 0.85, 0, TAU);
  ctx.fill();
  // upper lids, slightly upturned at the corners
  ctx.strokeStyle = '#231712';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-23, -2);
  ctx.quadraticCurveTo(-16, -6.4, -8.4, -2.2);
  ctx.lineTo(-6.8, -3.6);
  ctx.moveTo(0.6, -2.2);
  ctx.quadraticCurveTo(6.5, -6, 13.4, -2.4);
  ctx.lineTo(15.2, -3.8);
  ctx.stroke();
  // brows: arched, confident
  ctx.strokeStyle = '#1c1410';
  ctx.lineWidth = 2.9;
  ctx.beginPath();
  ctx.moveTo(-24, -9.5);
  ctx.quadraticCurveTo(-16, -14.5, -6.5, -10.5);
  ctx.moveTo(2, -10.5);
  ctx.quadraticCurveTo(10, -14.6, 20.5, -9.6);
  ctx.stroke();
  // nose
  ctx.strokeStyle = 'rgba(132,84,58,0.6)';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.moveTo(-27, 3.5);
  ctx.quadraticCurveTo(-31, 9, -26.6, 11);
  ctx.lineTo(-22.6, 9.8);
  ctx.stroke();
  // mouth: faint smirk
  ctx.fillStyle = '#b65a50';
  ctx.beginPath();
  ctx.moveTo(-22, 17.6);
  ctx.quadraticCurveTo(-16.4, 14.9, -10, 16.8);
  ctx.quadraticCurveTo(-14.4, 19.8, -22, 17.6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(104,42,38,0.6)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-22, 17.6);
  ctx.quadraticCurveTo(-15, 18.6, -9.2, 16.2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(104,42,38,0.4)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-8.2, 15);
  ctx.quadraticCurveTo(-6.2, 13.8, -5.4, 12.2);
  ctx.stroke();
  // ear
  ctx.fillStyle = '#dcb996';
  ctx.beginPath();
  ctx.ellipse(21, 4, 5.4, 8.4, 0.2, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(120,74,50,0.5)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(21, 4, 2.8, -1.2, 1.4);
  ctx.stroke();
  ctx.restore();

  // crown / hair ornament
  if (crown) {
    ctx.save();
    ctx.translate(0, -336 + sway);
    // base band
    ctx.fillStyle = C.goldDark;
    ctx.beginPath();
    ctx.roundRect(-30, -2, 60, 12, 4);
    ctx.fill();
    ctx.fillStyle = C.gold;
    ctx.beginPath();
    ctx.moveTo(-26, 8);
    ctx.lineTo(-19, -19);
    ctx.lineTo(-9, -5);
    ctx.lineTo(0, -27);
    ctx.lineTo(9, -5);
    ctx.lineTo(19, -19);
    ctx.lineTo(26, 8);
    ctx.closePath();
    ctx.fill();
    // lit facets
    ctx.fillStyle = 'rgba(255,244,206,0.6)';
    ctx.beginPath();
    ctx.moveTo(-19, -19);
    ctx.lineTo(-9, -5);
    ctx.lineTo(-13, 4);
    ctx.lineTo(-22, -6);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, -27);
    ctx.lineTo(9, -5);
    ctx.lineTo(3, 6);
    ctx.lineTo(-3, 6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = rgba(C.goldPale, 0.85);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-26, 8);
    ctx.lineTo(-19, -19);
    ctx.lineTo(-9, -5);
    ctx.lineTo(0, -27);
    ctx.lineTo(9, -5);
    ctx.lineTo(19, -19);
    ctx.lineTo(26, 8);
    ctx.stroke();
    // gems
    ctx.fillStyle = C.vermilionBright;
    ctx.beginPath();
    ctx.arc(0, 1, 4.2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#7fb9a8';
    ctx.beginPath();
    ctx.arc(-15, 2, 2.6, 0, TAU);
    ctx.arc(15, 2, 2.6, 0, TAU);
    ctx.fill();
    // dangling bead strings at the sides
    ctx.strokeStyle = rgba(C.goldBright, 0.85);
    ctx.lineWidth = 1.8;
    for (const sd of [-1, 1]) {
      const bx = sd * 31;
      const sw = Math.sin(t * 1.8 + sd) * 1.5;
      ctx.beginPath();
      ctx.moveTo(bx, 4);
      ctx.lineTo(bx + sd * 2 + sw, 30);
      ctx.stroke();
      ctx.fillStyle = C.vermilionBright;
      ctx.beginPath();
      ctx.arc(bx + sd * 2 + sw, 33, 3, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  // ===== rim light =====
  rimStroke(ctx, rim, rimAlpha, 3.2, () => {
    ctx.beginPath();
    ctx.moveTo(-44, -246 + sway);
    ctx.bezierCurveTo(-74, -234, -94, -204, -90, -164);
    ctx.moveTo(-50, -162);
    ctx.bezierCurveTo(-74, -114, -98 - flow, -54, -92 - flow, -8);
    ctx.moveTo(24, -322 + sway);
    ctx.quadraticCurveTo(0, -336 + sway, -24, -322 + sway);
  });
  rimStroke(ctx, rim, rimAlpha * 0.4, 2.2, () => {
    ctx.beginPath();
    ctx.moveTo(26, -250 + sway);
    ctx.bezierCurveTo(46, -218, 56, -186, 48, -166);
  });
  ctx.restore();

  if (empty) {
    // the robe is just an empty heap; handled by caller with scale/alpha if desired
    ctx.save();
    ctx.fillStyle = 'rgba(5,6,8,0.62)';
    ctx.beginPath();
    ctx.moveTo(-64, -150);
    ctx.quadraticCurveTo(-8, -122, 44, -154);
    ctx.quadraticCurveTo(28, -60, 10, -20);
    ctx.quadraticCurveTo(-14, -10, -40, -28);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

/** Yin Zhiping, Quanzhen Taoist. Origin at feet, height ≈ 300 * s. Faces left. */
/** Yin Zhiping, Quanzhen Taoist. Origin at feet, height ≈ 304 * s. Faces left. */
export function yinZhiping(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  opts: FigureOpts & { sword?: boolean; tilt?: number } = {},
): void {
  const {
    color = '#e2e8e4',
    color2 = '#6f8b9c',
    rim = '#e8f4ff',
    rimAlpha = 0.65,
    alpha = 1,
    flip = false,
    t = 0,
    phase = 0,
    sword = true,
    tilt = 0,
  } = opts;
  const flow = Math.sin(t * 1.9 + phase) * 6;
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  ctx.rotate(tilt);
  ctx.scale(s, s);
  ctx.globalAlpha *= alpha;

  // ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath();
  ctx.ellipse(4, 5, 98, 17, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 3, 74, 12, 0, 0, TAU);
  ctx.fill();

  // ===== sword on back =====
  if (sword) {
    ctx.save();
    ctx.translate(30, -212);
    ctx.rotate(0.55);
    // scabbard / blade body
    ctx.strokeStyle = '#b9cad3';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.lineTo(-26, -126);
    ctx.stroke();
    // blade highlight & fuller
    ctx.strokeStyle = 'rgba(244,251,255,0.8)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-2, 4);
    ctx.lineTo(-27, -120);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(72,104,124,0.55)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(3, 6);
    ctx.lineTo(-21, -118);
    ctx.stroke();
    // guard
    ctx.strokeStyle = C.goldDark;
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(-16, -30);
    ctx.lineTo(18, -36);
    ctx.stroke();
    ctx.strokeStyle = C.goldBright;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-14, -31);
    ctx.lineTo(16, -36.5);
    ctx.stroke();
    // grip with wrapping
    ctx.strokeStyle = '#5a3a22';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(0, -26);
    ctx.lineTo(9, 10);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(226,196,140,0.55)';
    ctx.lineWidth = 2;
    for (let k = 0; k < 5; k++) {
      const p = k / 4;
      ctx.beginPath();
      ctx.moveTo(lerp(-4, 5, p), lerp(-20, 0, p));
      ctx.lineTo(lerp(4, 13, p), lerp(-22, -2, p));
      ctx.stroke();
    }
    // pommel
    ctx.fillStyle = C.goldBright;
    ctx.beginPath();
    ctx.arc(9, 12, 6.5, 0, TAU);
    ctx.fill();
    // red tassel
    ctx.strokeStyle = '#b9372c';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, 14);
    ctx.quadraticCurveTo(8 + flow * 0.4, 34, -8 + flow, 56);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,180,150,0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-2, 16);
    ctx.quadraticCurveTo(10 + flow * 0.4, 34, -5 + flow, 54);
    ctx.stroke();
    ctx.restore();
  }

  // ===== robe skirt =====
  const robe = ctx.createLinearGradient(-66, -214, 78, 0);
  robe.addColorStop(0, '#ffffff');
  robe.addColorStop(0.22, color);
  robe.addColorStop(0.56, color);
  robe.addColorStop(1, color2);
  const skirtPath = () => {
    ctx.beginPath();
    ctx.moveTo(-38, -164);
    ctx.bezierCurveTo(-58, -114, -76 - flow, -52, -74 - flow, -8);
    ctx.quadraticCurveTo(-40, 2, -20, -12);
    ctx.quadraticCurveTo(2, 0, 24, -12);
    ctx.quadraticCurveTo(50, 2, 80 + flow, -10);
    ctx.bezierCurveTo(64, -64, 46, -118, 38, -164);
    ctx.closePath();
  };
  ctx.fillStyle = robe;
  skirtPath();
  ctx.fill();
  ctx.save();
  skirtPath();
  ctx.clip();
  // right-hand shade
  ctx.fillStyle = linear(ctx, -4, -160, 78, -4, [
    [0, 'rgba(38,66,88,0)'],
    [0.55, 'rgba(38,66,88,0.2)'],
    [1, 'rgba(26,48,68,0.5)'],
  ]);
  ctx.fillRect(-90, -180, 190, 190);
  // blue-grey inner panel
  ctx.fillStyle = 'rgba(84,118,140,0.32)';
  ctx.beginPath();
  ctx.moveTo(-8, -150);
  ctx.quadraticCurveTo(-16, -78, -30, -8);
  ctx.lineTo(32, -8);
  ctx.quadraticCurveTo(22, -76, 22, -150);
  ctx.closePath();
  ctx.fill();
  // sharp pleats
  ctx.strokeStyle = 'rgba(44,76,98,0.38)';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-18, -146);
  ctx.quadraticCurveTo(-30, -80, -42 - flow * 0.5, -24);
  ctx.moveTo(4, -148);
  ctx.lineTo(2, -22);
  ctx.moveTo(24, -148);
  ctx.quadraticCurveTo(40, -86, 52 + flow * 0.5, -26);
  ctx.moveTo(30, -142);
  ctx.quadraticCurveTo(50, -86, 68 + flow * 0.8, -28);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-24, -140);
  ctx.quadraticCurveTo(-38, -82, -50 - flow * 0.4, -26);
  ctx.moveTo(-2, -142);
  ctx.lineTo(-8, -24);
  ctx.moveTo(16, -142);
  ctx.quadraticCurveTo(26, -86, 35 + flow * 0.4, -28);
  ctx.stroke();
  ctx.restore();
  // hem band: blue-grey with gold line and wave motif
  const hemBand = () => {
    ctx.beginPath();
    ctx.moveTo(-76 - flow, -24);
    ctx.quadraticCurveTo(-40, -11, -20, -27);
    ctx.quadraticCurveTo(2, -13, 24, -27);
    ctx.quadraticCurveTo(50, -11, 82 + flow, -25);
    ctx.lineTo(80 + flow, -8);
    ctx.quadraticCurveTo(50, 3, 24, -11);
    ctx.quadraticCurveTo(2, 1, -20, -11);
    ctx.quadraticCurveTo(-40, 3, -74 - flow, -5);
    ctx.closePath();
  };
  ctx.fillStyle = 'rgba(56,86,108,0.72)';
  hemBand();
  ctx.fill();
  ctx.strokeStyle = rgba(C.goldPale, 0.7);
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-73 - flow, -24);
  ctx.quadraticCurveTo(-40, -11, -20, -26);
  ctx.quadraticCurveTo(2, -12, 24, -26);
  ctx.quadraticCurveTo(50, -10, 80 + flow, -24);
  ctx.stroke();
  // wave crests on the hem band
  ctx.strokeStyle = 'rgba(214,232,240,0.5)';
  ctx.lineWidth = 1.8;
  for (let i = 0; i < 8; i++) {
    const px = -58 + i * 18 + flow * 0.3 * (i - 3.5);
    const py = -16 + Math.abs(i - 3.5) * 0.6;
    ctx.beginPath();
    ctx.arc(px, py, 5, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
  }

  // ===== torso =====
  const torsoPath = () => {
    ctx.beginPath();
    ctx.moveTo(-42, -244);
    ctx.quadraticCurveTo(0, -262, 42, -242);
    ctx.quadraticCurveTo(48, -206, 38, -160);
    ctx.lineTo(-38, -160);
    ctx.quadraticCurveTo(-52, -206, -42, -244);
    ctx.closePath();
  };
  ctx.fillStyle = robe;
  torsoPath();
  ctx.fill();
  ctx.save();
  torsoPath();
  ctx.clip();
  ctx.fillStyle = linear(ctx, -46, -252, 10, -168, [
    [0, 'rgba(255,255,255,0.55)'],
    [1, 'rgba(255,255,255,0)'],
  ]);
  ctx.fillRect(-56, -268, 82, 114);
  ctx.fillStyle = linear(ctx, 6, -250, 50, -164, [
    [0, 'rgba(38,66,88,0)'],
    [1, 'rgba(38,66,88,0.4)'],
  ]);
  ctx.fillRect(4, -268, 56, 114);
  // yin-yang emblem on chest
  ctx.save();
  ctx.translate(-22, -212);
  ctx.rotate(-0.1);
  ctx.fillStyle = 'rgba(246,248,244,0.92)';
  ctx.beginPath();
  ctx.arc(0, 0, 14, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#2f4b62';
  ctx.beginPath();
  ctx.arc(0, 0, 14, -Math.PI / 2, Math.PI / 2);
  ctx.arc(0, 7, 7, Math.PI / 2, -Math.PI / 2, true);
  ctx.arc(0, -7, 7, Math.PI / 2, -Math.PI / 2, false);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2f4b62';
  ctx.beginPath();
  ctx.arc(0, -7, 2.6, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(246,248,244,0.95)';
  ctx.beginPath();
  ctx.arc(0, 7, 2.6, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#3a576f';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, 0, 14, 0, TAU);
  ctx.stroke();
  ctx.restore();
  ctx.restore();

  // collar trim (dark blue crossing) + gold edge + white inner collar
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#3d5c75';
  ctx.lineWidth = 8.5;
  ctx.beginPath();
  ctx.moveTo(-25, -249);
  ctx.quadraticCurveTo(-10, -220, 12, -190);
  ctx.lineTo(-8, -160);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(248,251,248,0.95)';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(-19, -251);
  ctx.quadraticCurveTo(-4, -222, 18, -190);
  ctx.stroke();
  ctx.strokeStyle = rgba(C.goldPale, 0.72);
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.moveTo(-30, -247);
  ctx.quadraticCurveTo(-15, -218, 7, -188);
  ctx.moveTo(30, -244);
  ctx.quadraticCurveTo(10, -220, -4, -190);
  ctx.stroke();
  // trigram marks on the lapel (three short bars, one broken)
  ctx.strokeStyle = 'rgba(48,76,98,0.6)';
  ctx.lineWidth = 2.2;
  for (let k = 0; k < 3; k++) {
    const yy = -208 + k * 7;
    ctx.beginPath();
    ctx.moveTo(14 + k * 1.5, yy);
    ctx.lineTo(28 + k * 1.5, yy);
    if (k === 1) ctx.moveTo(19 + k * 1.5, yy);
    ctx.stroke();
  }

  // sash: blue-grey with gold line + hanging jade & tassel
  ctx.strokeStyle = '#466882';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(-41, -171);
  ctx.quadraticCurveTo(0, -162, 41, -171);
  ctx.stroke();
  ctx.strokeStyle = rgba(C.goldPale, 0.9);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-39, -174);
  ctx.quadraticCurveTo(0, -165, 39, -174);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(24,44,62,0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-38, -166);
  ctx.quadraticCurveTo(0, -158, 38, -166);
  ctx.stroke();
  // sash knot & pendant
  ctx.fillStyle = '#31506a';
  ctx.beginPath();
  ctx.ellipse(-26, -168, 9, 8, -0.2, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#31506a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-26, -162);
  ctx.quadraticCurveTo(-30 + flow * 0.4, -138, -24 + flow * 0.8, -112);
  ctx.stroke();
  ctx.fillStyle = '#89bfae';
  ctx.beginPath();
  ctx.arc(-25 + flow * 0.7, -104, 8, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.beginPath();
  ctx.arc(-27.5 + flow * 0.7, -107, 2.6, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = C.goldBright;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-25 + flow * 0.7, -104, 8, 0, TAU);
  ctx.stroke();
  ctx.strokeStyle = C.vermilionBright;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-25 + flow * 0.7, -96);
  ctx.lineTo(-28 + flow * 0.9, -80);
  ctx.stroke();

  // ===== big Taoist sleeves (both arms folded in front) =====
  // far sleeve peeking out on the right
  ctx.fillStyle = color2;
  ctx.beginPath();
  ctx.moveTo(34, -240);
  ctx.bezierCurveTo(56, -226, 66, -198, 58, -172);
  ctx.quadraticCurveTo(42, -164, 30, -180);
  ctx.closePath();
  ctx.fill();
  // main near sleeve, deep blue-grey first (shadow layer)
  ctx.fillStyle = color2;
  ctx.beginPath();
  ctx.moveTo(-40, -240);
  ctx.bezierCurveTo(-72, -226, -88, -196, -84, -164);
  ctx.quadraticCurveTo(-58, -140, -24, -154);
  ctx.quadraticCurveTo(-26, -190, -16, -216);
  ctx.closePath();
  ctx.fill();
  // white sleeve top layer
  const sleeve = () => {
    ctx.beginPath();
    ctx.moveTo(-40, -238);
    ctx.bezierCurveTo(-68, -224, -82, -198, -78, -168);
    ctx.quadraticCurveTo(-54, -146, -24, -158);
    ctx.quadraticCurveTo(-26, -194, -18, -218);
    ctx.closePath();
  };
  ctx.fillStyle = robe;
  sleeve();
  ctx.fill();
  ctx.save();
  sleeve();
  ctx.clip();
  ctx.fillStyle = linear(ctx, -40, -236, -76, -156, [
    [0, 'rgba(255,255,255,0.6)'],
    [0.5, 'rgba(255,255,255,0)'],
    [1, 'rgba(44,76,98,0.34)'],
  ]);
  ctx.fillRect(-96, -250, 90, 116);
  ctx.strokeStyle = 'rgba(52,86,110,0.36)';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-44, -226);
  ctx.quadraticCurveTo(-64, -206, -70, -172);
  ctx.moveTo(-32, -218);
  ctx.quadraticCurveTo(-46, -196, -50, -164);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.62)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-52, -228);
  ctx.quadraticCurveTo(-72, -208, -76, -180);
  ctx.stroke();
  ctx.restore();
  // sleeve cuff: blue-grey band + gold piping
  ctx.strokeStyle = '#456882';
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.moveTo(-78, -168);
  ctx.quadraticCurveTo(-54, -147, -24, -158);
  ctx.stroke();
  ctx.strokeStyle = rgba(C.goldPale, 0.85);
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-78, -174);
  ctx.quadraticCurveTo(-54, -153, -25, -164);
  ctx.stroke();
  // second sleeve crossing in front
  ctx.fillStyle = 'rgba(226,234,230,0.97)';
  ctx.beginPath();
  ctx.moveTo(36, -236);
  ctx.bezierCurveTo(20, -210, -24, -186, -68, -180);
  ctx.quadraticCurveTo(-58, -152, -22, -158);
  ctx.quadraticCurveTo(18, -170, 38, -200);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(52,84,108,0.42)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(22, -214);
  ctx.quadraticCurveTo(-14, -190, -54, -180);
  ctx.stroke();
  // cuff of the crossing sleeve
  ctx.strokeStyle = '#456882';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-68, -180);
  ctx.quadraticCurveTo(-58, -152, -22, -158);
  ctx.stroke();
  ctx.strokeStyle = rgba(C.goldPale, 0.85);
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-63, -184);
  ctx.quadraticCurveTo(-52, -158, -20, -164);
  ctx.stroke();
  // hanging sleeve tip
  ctx.fillStyle = 'rgba(206,220,224,0.96)';
  ctx.beginPath();
  ctx.moveTo(-22, -158);
  ctx.quadraticCurveTo(-18, -142, -26, -134);
  ctx.quadraticCurveTo(-34, -142, -36, -156);
  ctx.closePath();
  ctx.fill();

  // ===== neck & head =====
  ctx.fillStyle = '#ecd0b5';
  ctx.beginPath();
  ctx.roundRect(-12, -272, 25, 30, 8);
  ctx.fill();
  ctx.fillStyle = 'rgba(140,92,64,0.32)';
  ctx.beginPath();
  ctx.ellipse(0, -266, 12, 6, 0.04, 0, TAU);
  ctx.fill();
  // head group
  ctx.save();
  ctx.translate(0, -288);
  // hair mass + topknot + hairpin + small gold crown
  ctx.fillStyle = '#0f1014';
  ctx.beginPath();
  ctx.ellipse(0, -2, 27, 30, -0.05, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(2, -37, 16, 14, 0, 0, TAU);
  ctx.fill();
  // small lotus crown
  ctx.fillStyle = C.goldDark;
  ctx.beginPath();
  ctx.moveTo(-15, -41);
  ctx.quadraticCurveTo(-13, -54, -4, -57);
  ctx.lineTo(0, -50);
  ctx.lineTo(4, -57);
  ctx.quadraticCurveTo(13, -54, 15, -41);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = C.goldBright;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-18, -40);
  ctx.lineTo(26, -34);
  ctx.stroke();
  ctx.fillStyle = '#89bfae';
  ctx.beginPath();
  ctx.arc(-1, -47, 2.8, 0, TAU);
  ctx.fill();
  // face
  const skin = ctx.createLinearGradient(-27, -16, 24, 24);
  skin.addColorStop(0, '#fae8d4');
  skin.addColorStop(0.55, '#ecd2b7');
  skin.addColorStop(1, '#c5a080');
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.moveTo(-23, -10);
  ctx.bezierCurveTo(-17, -26, 10, -29, 21, -13);
  ctx.bezierCurveTo(28, 0, 25, 18, 13, 26);
  ctx.bezierCurveTo(2, 33, -14, 29, -23, 16);
  ctx.lineTo(-30, 7);
  ctx.quadraticCurveTo(-34, 3, -27, 0);
  ctx.closePath();
  ctx.fill();
  // cheek shade
  ctx.fillStyle = 'rgba(160,100,74,0.18)';
  ctx.beginPath();
  ctx.ellipse(10, 12, 8, 12, -0.25, 0, TAU);
  ctx.fill();
  // hairline
  ctx.fillStyle = '#0f1014';
  ctx.beginPath();
  ctx.moveTo(-25, -9);
  ctx.bezierCurveTo(-20, -31, 12, -34, 25, -13);
  ctx.quadraticCurveTo(8, -22, -4, -20);
  ctx.quadraticCurveTo(-15, -17, -25, -9);
  ctx.fill();
  // side lock
  ctx.beginPath();
  ctx.moveTo(17, -16);
  ctx.quadraticCurveTo(25, -5, 22, 9);
  ctx.quadraticCurveTo(17, 0, 12, -8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(98,100,112,0.55)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-12, -24);
  ctx.quadraticCurveTo(2, -29, 14, -22);
  ctx.stroke();
  // serene brows
  ctx.strokeStyle = '#221a16';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-22, -11.5);
  ctx.quadraticCurveTo(-14, -15, -5.5, -11);
  ctx.moveTo(4, -11);
  ctx.quadraticCurveTo(12, -15, 21, -10);
  ctx.stroke();
  // calm eyes
  ctx.fillStyle = 'rgba(250,244,232,0.9)';
  ctx.beginPath();
  ctx.ellipse(-14, -4, 6, 3.2, 0.06, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(7, -4, 5.4, 3, 0.03, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#231a16';
  ctx.beginPath();
  ctx.arc(-15.6, -4, 2.6, 0, TAU);
  ctx.arc(5.4, -4, 2.3, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,250,238,0.9)';
  ctx.beginPath();
  ctx.arc(-16.4, -4.9, 0.9, 0, TAU);
  ctx.arc(4.6, -4.8, 0.8, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#241a16';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-21, -4.2);
  ctx.quadraticCurveTo(-14, -8.2, -7, -4.4);
  ctx.moveTo(1, -4.4);
  ctx.quadraticCurveTo(7, -8, 13.4, -4);
  ctx.stroke();
  // nose
  ctx.strokeStyle = 'rgba(132,86,60,0.58)';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.moveTo(-27, 3);
  ctx.quadraticCurveTo(-32, 8.6, -27.4, 10.8);
  ctx.lineTo(-23, 9.8);
  ctx.stroke();
  // mouth: calm, faint smile
  ctx.fillStyle = '#b7655c';
  ctx.beginPath();
  ctx.moveTo(-21, 17);
  ctx.quadraticCurveTo(-15, 15.2, -10, 16.6);
  ctx.quadraticCurveTo(-15, 20, -21, 17);
  ctx.fill();
  ctx.strokeStyle = 'rgba(104,50,44,0.6)';
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.moveTo(-21, 17.2);
  ctx.quadraticCurveTo(-15.4, 18.2, -9.6, 16.2);
  ctx.stroke();
  // ear
  ctx.fillStyle = '#dcb996';
  ctx.beginPath();
  ctx.ellipse(20, 3, 5, 7.8, 0.2, 0, TAU);
  ctx.fill();
  ctx.restore();

  // ===== rim light =====
  rimStroke(ctx, rim, rimAlpha, 3.2, () => {
    ctx.beginPath();
    ctx.moveTo(-40, -240);
    ctx.bezierCurveTo(-68, -224, -82, -198, -78, -168);
    ctx.moveTo(-38, -162);
    ctx.bezierCurveTo(-58, -114, -76 - flow, -52, -74 - flow, -10);
    ctx.moveTo(28, -308);
    ctx.arc(0, -286, 27, -2.4, -0.7);
  });
  rimStroke(ctx, rim, rimAlpha * 0.45, 2.2, () => {
    ctx.beginPath();
    ctx.moveTo(28, -244);
    ctx.quadraticCurveTo(44, -212, 40, -176);
    ctx.quadraticCurveTo(56, -92, 78 + flow, -18);
  });
  ctx.restore();
}

/** seated beggar girl (Huang Rong in disguise). Origin at seat base. */
/** seated beggar girl (Huang Rong in disguise). Origin at seat base. */
export function beggarGirl(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  opts: { alpha?: number; color?: string; rim?: string; t?: number; flip?: boolean; reach?: number } = {},
): void {
  const { alpha = 1, color = '#49443c', rim = C.goldBright, t = 0, flip = false, reach = 0 } = opts;
  const tilt = Math.sin(t * 1.3) * 0.02;
  const breathe = Math.sin(t * 1.5) * 1.2;
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  ctx.scale(s, s);
  ctx.globalAlpha *= alpha;
  ctx.rotate(tilt);

  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath();
  ctx.ellipse(2, 4, 88, 16, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.26)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 72, 12, 0, 0, TAU);
  ctx.fill();

  // small cloth bundle / alms pouch by her side
  ctx.fillStyle = '#3a322a';
  ctx.beginPath();
  ctx.ellipse(-66, -14, 26, 21, 0.2, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(222,198,154,0.32)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-86, -18);
  ctx.quadraticCurveTo(-64, -26, -46, -14);
  ctx.stroke();
  ctx.fillStyle = '#2a221c';
  ctx.beginPath();
  ctx.ellipse(-80, -30, 10, 7, 0.5, 0, TAU);
  ctx.fill();

  // squatting bundle body
  const body = ctx.createLinearGradient(-52, -122, 58, 4);
  body.addColorStop(0, '#7b7263');
  body.addColorStop(0.35, '#5f584c');
  body.addColorStop(0.7, color);
  body.addColorStop(1, '#1d1915');
  const bodyPath = () => {
    ctx.beginPath();
    ctx.moveTo(-64, 2);
    ctx.bezierCurveTo(-78, -38, -58, -94, -24, -114 + breathe * 0.4);
    ctx.bezierCurveTo(4, -128 + breathe * 0.4, 40, -112, 54, -80);
    ctx.bezierCurveTo(70, -44, 68, -12, 60, 2);
    ctx.quadraticCurveTo(0, 8, -64, 2);
    ctx.closePath();
  };
  ctx.fillStyle = body;
  bodyPath();
  ctx.fill();
  ctx.save();
  bodyPath();
  ctx.clip();
  // soft warm rim on her back (left), shadow near the ground
  ctx.fillStyle = linear(ctx, -80, 0, -30, 0, [
    [0, rgba(rim, 0.3)],
    [1, rgba(rim, 0)],
  ]);
  ctx.fillRect(-90, -130, 70, 140);
  ctx.fillStyle = linear(ctx, 0, -40, 0, 8, [
    [0, 'rgba(6,4,3,0)'],
    [1, 'rgba(6,4,3,0.5)'],
  ]);
  ctx.fillRect(-80, -40, 160, 50);
  ctx.restore();
  // ragged hem + fold strokes
  ctx.strokeStyle = 'rgba(16,12,9,0.5)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-20, -104 + breathe * 0.4);
  ctx.quadraticCurveTo(8, -72, 18, -14);
  ctx.moveTo(20, -100 + breathe * 0.4);
  ctx.quadraticCurveTo(42, -66, 44, -14);
  ctx.moveTo(-34, -70);
  ctx.quadraticCurveTo(-26, -40, -30, -6);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(232,214,180,0.24)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-14, -98);
  ctx.quadraticCurveTo(12, -68, 22, -18);
  ctx.stroke();
  // patched knees with stitching
  ctx.fillStyle = 'rgba(206,186,150,0.26)';
  ctx.beginPath();
  ctx.roundRect(-44, -58, 40, 32, 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(236,214,170,0.5)';
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.roundRect(-40, -54, 32, 24, 4);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(170,150,120,0.24)';
  ctx.beginPath();
  ctx.roundRect(22, -84, 30, 24, 5);
  ctx.fill();
  ctx.strokeStyle = 'rgba(236,214,170,0.4)';
  ctx.beginPath();
  ctx.roundRect(25, -81, 24, 18, 4);
  ctx.stroke();

  // ragged collar / hood draped on her shoulders
  ctx.fillStyle = '#3b352d';
  ctx.beginPath();
  ctx.moveTo(-30, -108 + breathe * 0.4);
  ctx.quadraticCurveTo(0, -100 + breathe * 0.4, 36, -112 + breathe * 0.4);
  ctx.quadraticCurveTo(44, -94, 30, -88);
  ctx.quadraticCurveTo(0, -78, -24, -88);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(226,206,170,0.3)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-24, -102 + breathe * 0.4);
  ctx.quadraticCurveTo(0, -94 + breathe * 0.4, 32, -104 + breathe * 0.4);
  ctx.stroke();

  // folded legs / feet
  ctx.fillStyle = '#2e2821';
  ctx.beginPath();
  ctx.ellipse(-38, -8, 35, 14, -0.08, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(34, -7, 32, 13, 0.1, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(232,214,180,0.2)';
  ctx.beginPath();
  ctx.ellipse(-46, -13, 16, 4.4, -0.1, 0, TAU);
  ctx.fill();
  // straw sandal peek
  ctx.fillStyle = '#6b5a3c';
  ctx.beginPath();
  ctx.ellipse(46, -2, 16, 5.5, 0.08, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(40,30,18,0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(36, -3);
  ctx.lineTo(56, -2);
  ctx.stroke();

  // far arm hugging her knees (in shadow)
  ctx.strokeStyle = '#2e2a24';
  ctx.lineWidth = 20;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-28, -78 + breathe * 0.3);
  ctx.quadraticCurveTo(-38, -48, -14, -36);
  ctx.stroke();
  ctx.fillStyle = '#b18a6c';
  ctx.beginPath();
  ctx.ellipse(-8, -34, 9, 7.5, 0.3, 0, TAU);
  ctx.fill();

  // near arm reaching forward (toward whoever offers food)
  const handX = 42 + reach * 56;
  const handY = -64 - reach * 8 + breathe * 0.3;
  const sleeveG = ctx.createLinearGradient(16, -86, handX, handY);
  sleeveG.addColorStop(0, '#575046');
  sleeveG.addColorStop(1, '#332e28');
  ctx.strokeStyle = sleeveG;
  ctx.lineWidth = 21;
  ctx.beginPath();
  ctx.moveTo(16, -86 + breathe * 0.4);
  ctx.quadraticCurveTo(34, -82, handX - 4, handY);
  ctx.stroke();
  // sleeve cuff edge
  ctx.strokeStyle = 'rgba(232,214,180,0.35)';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(handX - 12, handY - 12);
  ctx.lineTo(handX - 4, handY + 8);
  ctx.stroke();
  // hand + fingers
  ctx.fillStyle = '#e3bf9f';
  ctx.beginPath();
  ctx.ellipse(handX + 4, handY - 2, 11.5, 9.2, 0.24, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,240,220,0.5)';
  ctx.beginPath();
  ctx.ellipse(handX + 2, handY - 5, 6, 3.4, 0.3, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(120,80,54,0.5)';
  ctx.lineWidth = 1.8;
  for (let k = 0; k < 2; k++) {
    ctx.beginPath();
    ctx.moveTo(handX + 9 + k * 3, handY - 5 + k * 3);
    ctx.lineTo(handX + 17 + k * 2.6, handY - 3 + k * 4.4);
    ctx.stroke();
  }

  // ===== head: messy hair, bright clever eyes, facing right =====
  ctx.save();
  ctx.translate(8, -128 + breathe * 0.5);
  ctx.rotate(0.06 + Math.sin(t * 1.1) * 0.02);
  // back hair & wild tufts
  ctx.fillStyle = '#171411';
  ctx.beginPath();
  ctx.ellipse(-7, -2, 32, 34, 0.08, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-30, -26);
  ctx.quadraticCurveTo(-48, -22, -42, -6);
  ctx.quadraticCurveTo(-54, 4, -38, 14);
  ctx.quadraticCurveTo(-44, 24, -28, 24);
  ctx.lineTo(-18, 8);
  ctx.closePath();
  ctx.fill();
  // stray hair strands catching light
  ctx.strokeStyle = 'rgba(92,84,72,0.6)';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-26, -24);
  ctx.quadraticCurveTo(-40, -16, -38, -2);
  ctx.moveTo(-14, -32);
  ctx.quadraticCurveTo(-30, -30, -34, -14);
  ctx.stroke();
  // face
  const skin = ctx.createLinearGradient(-10, -22, 30, 24);
  skin.addColorStop(0, '#f0d0b2');
  skin.addColorStop(0.55, '#e0ba98');
  skin.addColorStop(1, '#b98d6c');
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.moveTo(2, -26);
  ctx.bezierCurveTo(22, -26, 34, -10, 32, 9);
  ctx.bezierCurveTo(30, 24, 15, 33, 0, 28);
  ctx.bezierCurveTo(-13, 23, -21, 8, -19, -8);
  ctx.closePath();
  ctx.fill();
  // cheek shadow
  ctx.fillStyle = 'rgba(140,86,58,0.2)';
  ctx.beginPath();
  ctx.ellipse(0, 12, 10, 14, -0.2, 0, TAU);
  ctx.fill();
  // hair fringe: parted, uneven strands
  ctx.fillStyle = '#171411';
  ctx.beginPath();
  ctx.moveTo(-23, -4);
  ctx.bezierCurveTo(-22, -30, 14, -38, 31, -18);
  ctx.quadraticCurveTo(18, -24, 8, -18);
  ctx.quadraticCurveTo(4, -8, -3, -4);
  ctx.quadraticCurveTo(-8, -14, -14, -14);
  ctx.quadraticCurveTo(-18, -8, -23, -4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(92,84,72,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-8, -28);
  ctx.quadraticCurveTo(8, -32, 22, -22);
  ctx.stroke();
  // wide, clever eyes: whites, warm brown iris, catchlights, lashes
  ctx.fillStyle = 'rgba(250,246,238,0.95)';
  ctx.beginPath();
  ctx.ellipse(14.5, -3, 9, 5.6, 0.04, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#1c1410';
  ctx.beginPath();
  ctx.arc(16.6, -3, 4.2, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#8f5f36';
  ctx.beginPath();
  ctx.arc(16.6, -2.6, 2.4, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#14100d';
  ctx.beginPath();
  ctx.arc(16.8, -3, 1.5, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,252,244,0.95)';
  ctx.beginPath();
  ctx.arc(15.2, -4.8, 1.5, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#2a1a14';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(4.5, -3.4);
  ctx.quadraticCurveTo(14, -9, 24.5, -4.2);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(25, -4.4);
  ctx.lineTo(28.5, -6.6);
  ctx.stroke();
  // small brow (raised, curious)
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(4, -12);
  ctx.quadraticCurveTo(14, -17.5, 25, -11.4);
  ctx.stroke();
  // nose hint
  ctx.strokeStyle = 'rgba(140,86,60,0.55)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(27, 3);
  ctx.quadraticCurveTo(32, 8, 28, 10.4);
  ctx.stroke();
  // mouth: small, gently open in surprise/hope
  ctx.fillStyle = '#b55c52';
  ctx.beginPath();
  ctx.ellipse(19, 17, 6.2, 3.8, 0.12, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(96,42,36,0.6)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(12.6, 16.6);
  ctx.quadraticCurveTo(19, 19.6, 25.4, 16.2);
  ctx.stroke();
  // dirt smudge + blush
  ctx.fillStyle = 'rgba(96,66,44,0.26)';
  ctx.beginPath();
  ctx.ellipse(2, 8, 9, 4.6, -0.2, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(232,128,110,0.24)';
  ctx.beginPath();
  ctx.ellipse(20, 10, 7, 4, 0, 0, TAU);
  ctx.fill();
  // dirt smudge on forehead
  ctx.fillStyle = 'rgba(96,66,44,0.2)';
  ctx.beginPath();
  ctx.ellipse(14, -20, 7, 3.4, 0.2, 0, TAU);
  ctx.fill();
  ctx.restore();

  // rim light along her back & shoulder
  ctx.strokeStyle = rgba(rim, 0.56);
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-62, -20);
  ctx.bezierCurveTo(-72, -44, -56, -90, -24, -112 + breathe * 0.4);
  ctx.stroke();
  ctx.strokeStyle = rgba(rim, 0.36);
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(8, -128 + breathe * 0.5, 33, -2.5, -1.1);
  ctx.stroke();
  ctx.restore();
}

/** Recurve bow and optional arrow, drawn around (x,y). Height ≈ 300 * s. Angle in radians. */
export function drawBow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  rot: number,
  draw = 1,
  wood: string = '#6b4728',
  stringColor: string = C.paper,
  stringAlpha = 0.8,
  arrow = false,
  arrowColor: string = C.paper,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(s, s);

  const litWood = mixHex(wood, '#ffe4b0', 0.55);
  const tipX = 9;
  const tipY = 150;
  const nockX = -4 - draw * 58;

  // one limb (upper by default), mirrored with scale(1, sign)
  const drawLimb = (sign: 1 | -1) => {
    ctx.save();
    ctx.scale(1, sign);
    const path = () => {
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.bezierCurveTo(22, -16, 38, -44, 36, -78);
      ctx.bezierCurveTo(35, -98, 28, -112, 20, -122);
      ctx.bezierCurveTo(13, -131, 7, -139, tipX, -tipY);
    };
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // silhouette / dark core
    path();
    ctx.strokeStyle = '#2b1a0e';
    ctx.lineWidth = 12.5;
    ctx.stroke();
    // wood body
    path();
    ctx.strokeStyle = wood;
    ctx.lineWidth = 8.8;
    ctx.stroke();
    // lit edge
    ctx.save();
    ctx.translate(-1.6, -0.8);
    path();
    ctx.strokeStyle = rgba(litWood, 0.55);
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.restore();
    // shade edge
    ctx.save();
    ctx.translate(2.2, 1);
    path();
    ctx.strokeStyle = 'rgba(18,9,4,0.36)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
    // limb bands (decorative wraps)
    ctx.strokeStyle = 'rgba(24,13,7,0.72)';
    ctx.lineWidth = 9.4;
    ctx.beginPath();
    ctx.moveTo(8, -24);
    ctx.lineTo(14, -21);
    ctx.moveTo(25, -108);
    ctx.lineTo(32, -104);
    ctx.stroke();
    ctx.strokeStyle = rgba(C.goldBright, 0.8);
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(8, -27);
    ctx.lineTo(15, -24);
    ctx.moveTo(25, -111);
    ctx.lineTo(33, -107);
    ctx.stroke();
    // horn nock at the tip
    ctx.strokeStyle = '#d9b36a';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(10, -137);
    ctx.quadraticCurveTo(7.5, -143, tipX, -tipY);
    ctx.stroke();
    ctx.fillStyle = '#f6d98f';
    ctx.beginPath();
    ctx.arc(tipX, -tipY, 4, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#4a3016';
    ctx.beginPath();
    ctx.arc(tipX, -tipY, 1.8, 0, TAU);
    ctx.fill();
    ctx.restore();
  };
  drawLimb(1);
  drawLimb(-1);

  // riser / grip
  ctx.fillStyle = '#2a190d';
  ctx.beginPath();
  ctx.roundRect(-13, -23, 27, 46, 9);
  ctx.fill();
  ctx.fillStyle = linear(ctx, -10, -20, 12, 20, [
    [0, '#7a512c'],
    [0.5, '#5a3a1e'],
    [1, '#3a2412'],
  ]);
  ctx.beginPath();
  ctx.roundRect(-9, -20, 17, 40, 6);
  ctx.fill();
  // leather wrap lines
  ctx.strokeStyle = 'rgba(244,214,154,0.5)';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  for (let k = -3; k <= 3; k++) {
    ctx.beginPath();
    ctx.moveTo(-8, k * 5.2);
    ctx.lineTo(7, k * 5.2 + 1.4);
    ctx.stroke();
  }
  // brass plate + arrow shelf
  ctx.fillStyle = C.goldDark;
  ctx.beginPath();
  ctx.roundRect(-15, -6, 9, 13, 3);
  ctx.fill();
  ctx.fillStyle = C.goldBright;
  ctx.beginPath();
  ctx.roundRect(-13.5, -4.5, 6, 10, 2.5);
  ctx.fill();
  ctx.fillStyle = C.goldDark;
  ctx.beginPath();
  ctx.moveTo(10, -10);
  ctx.lineTo(18, -6);
  ctx.lineTo(10, -2);
  ctx.closePath();
  ctx.fill();

  // bowstring
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = rgba(stringColor, stringAlpha);
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(tipX, -tipY + 2);
  ctx.lineTo(nockX, 0);
  ctx.lineTo(tipX, tipY - 2);
  ctx.stroke();
  // centre serving near the nock
  const sx1 = nockX + (tipX - nockX) * 0.16;
  const sy1 = tipY * 0.16;
  ctx.strokeStyle = rgba(stringColor, 0.55);
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(sx1, -sy1);
  ctx.lineTo(nockX, 0);
  ctx.lineTo(sx1, sy1);
  ctx.stroke();

  if (arrow) {
    const tip = 168;
    // shaft with soft outline
    ctx.strokeStyle = 'rgba(20,12,8,0.55)';
    ctx.lineWidth = 6.4;
    ctx.beginPath();
    ctx.moveTo(nockX, 0);
    ctx.lineTo(144, 0);
    ctx.stroke();
    ctx.strokeStyle = arrowColor;
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(nockX, 0);
    ctx.lineTo(146, 0);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(nockX + 8, -1.3);
    ctx.lineTo(142, -1.3);
    ctx.stroke();
    // nock
    ctx.fillStyle = C.vermilion;
    ctx.beginPath();
    ctx.roundRect(nockX - 4, -4, 12, 8, 3);
    ctx.fill();
    // fletching: three swept vanes in vermilion with pale bands
    const fX = nockX + 8;
    for (let k = 0; k < 3; k++) {
      const fx = fX + k * 15;
      for (const sd of [-1, 1]) {
        ctx.fillStyle = k % 2 ? '#c33f2e' : '#e0623f';
        ctx.beginPath();
        ctx.moveTo(fx, 0);
        ctx.quadraticCurveTo(fx + 7, sd * 13, fx + 26, sd * 15);
        ctx.quadraticCurveTo(fx + 24, sd * 6, fx + 17, 0);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,232,200,0.55)';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(fx + 5, sd * 7);
        ctx.lineTo(fx + 20, sd * 11);
        ctx.stroke();
      }
    }
    // steel arrowhead: leaf-shaped with ridge
    ctx.fillStyle = '#d9dde0';
    ctx.beginPath();
    ctx.moveTo(tip, 0);
    ctx.quadraticCurveTo(152, -12, 138, -9);
    ctx.lineTo(142, 0);
    ctx.lineTo(138, 9);
    ctx.quadraticCurveTo(152, 12, tip, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath();
    ctx.moveTo(tip, 0);
    ctx.quadraticCurveTo(152, -8, 142, -6);
    ctx.lineTo(142, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(40,48,56,0.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(tip, 0);
    ctx.lineTo(140, 0);
    ctx.stroke();
  }
  ctx.restore();
}

/** galloping red horse with rider (Guo Jing on Xiao Hong Ma). Origin at ground center. */
export function horseAndRider(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  t: number,
  opts: {
    rider?: boolean;
    color?: string;
    rim?: string;
    alpha?: number;
    flip?: boolean;
    phase?: number;
    bundle?: boolean;
  } = {},
): void {
  const { rider = true, color = '#8c3524', rim = C.goldBright, alpha = 1, flip = false, phase = 0, bundle = true } = opts;
  const gallop = t * 9 + phase;
  const bob = Math.sin(gallop * 0.5) * 10;
  const lit = mixHex(color, '#ffd6a0', 0.46);
  const mid = color;
  const dark = mixHex(color, '#1c0a09', 0.56);
  const far = mixHex(color, '#1c0a09', 0.34);
  const FACE = 2.48; // head direction from poll to muzzle

  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  ctx.scale(s, s);
  ctx.globalAlpha *= alpha;

  // ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.beginPath();
  ctx.ellipse(0, 10, 200, 26, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.26)';
  ctx.beginPath();
  ctx.ellipse(0, 8, 150, 16, 0, 0, TAU);
  ctx.fill();

  ctx.translate(0, bob);
  // slight pitch with the gallop rhythm
  ctx.rotate(Math.sin(gallop * 0.5 + 0.7) * 0.022);

  // ===== leg helper: angles in radians from straight down, positive = forward (left) =====
  const drawLeg = (
    hx: number,
    hy: number,
    upperLen: number,
    lowerLen: number,
    angUpper: number,
    angLower: number,
    width: number,
    colUpper: string,
    colLower: string,
    behind: boolean,
  ) => {
    const kx = hx - Math.sin(angUpper) * upperLen;
    const ky = hy + Math.cos(angUpper) * upperLen;
    const fx = kx - Math.sin(angLower) * lowerLen;
    const fy = ky + Math.cos(angLower) * lowerLen;
    ctx.lineCap = 'round';
    // upper segment (muscular)
    ctx.strokeStyle = colUpper;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.lineTo(kx, ky);
    ctx.stroke();
    // joint
    ctx.fillStyle = colUpper;
    ctx.beginPath();
    ctx.arc(kx, ky, width * 0.44, 0, TAU);
    ctx.fill();
    // cannon bone, tapering
    ctx.strokeStyle = colLower;
    ctx.lineWidth = width * 0.58;
    ctx.beginPath();
    ctx.moveTo(kx, ky);
    ctx.lineTo(fx, fy);
    ctx.stroke();
    ctx.lineWidth = width * 0.4;
    ctx.beginPath();
    ctx.moveTo(lerp(kx, fx, 0.45), lerp(ky, fy, 0.45));
    ctx.lineTo(fx, fy);
    ctx.stroke();
    // fetlock tuft + hoof
    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(-(angLower - angUpper) * 0.25);
    ctx.fillStyle = behind ? '#140d0c' : '#1a1210';
    ctx.beginPath();
    ctx.moveTo(-width * 0.36, -2);
    ctx.lineTo(width * 0.38, -2);
    ctx.lineTo(width * 0.52, 11);
    ctx.lineTo(-width * 0.26, 11);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,214,170,0.26)';
    ctx.fillRect(-width * 0.32, -2, width * 0.5, 3);
    ctx.restore();
  };

  // ===== far legs (behind the body) =====
  {
    const gF = gallop + 0.85;
    const uF = 0.3 + 0.92 * Math.sin(gF);
    const lF = uF + 0.15 - 1.05 * (0.5 - 0.5 * Math.cos(gF));
    drawLeg(-86, -132, 52, 64, uF, lF, 21, far, mixHex(far, '#120808', 0.28), true);
    const gH = gallop + 2.9;
    const uH = 0.1 + 0.78 * Math.sin(gH);
    const lH = uH - 0.35 - 0.45 * (0.5 + 0.5 * Math.cos(gH));
    drawLeg(46, -136, 58, 68, uH, lH, 25, far, mixHex(far, '#120808', 0.28), true);
  }

  // ===== tail: a fan of long streaming strands =====
  const tailSw = Math.sin(gallop * 0.8) * 20;
  const tailSw2 = Math.sin(gallop * 0.8 + 1.1) * 16;
  const tailG = ctx.createLinearGradient(90, -170, 220, -130);
  tailG.addColorStop(0, dark);
  tailG.addColorStop(0.5, mixHex(color, '#1c0a09', 0.25));
  tailG.addColorStop(1, mixHex(color, '#ffcf94', 0.22));
  ctx.lineCap = 'round';
  const tailStrands: Array<[number, number, number, number, number]> = [
    [12, 0, 0.5, -0.4, 86],
    [13, 10, 0.9, 0.2, 102],
    [11, 20, 1.1, 0.8, 96],
    [9, -8, 0.3, -0.7, 74],
    [8, 14, 0.7, 1.2, 84],
  ];
  tailStrands.forEach(([wd, off, curve, endDrop, len], i) => {
    ctx.strokeStyle = tailG;
    ctx.lineWidth = wd;
    const sx = 86;
    const sy = -164 + off;
    const sw = i % 2 ? tailSw : tailSw2;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.bezierCurveTo(sx + len * 0.34, sy - 34 + curve * 10 + sw * 0.25, sx + len * 0.68, sy - 22 + endDrop * 16 + sw * 0.7, sx + len, sy + 2 + endDrop * 30 + sw * 1.25);
    ctx.stroke();
  });
  // lit strands on top of tail
  ctx.strokeStyle = rgba(lit, 0.4);
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(92, -170);
  ctx.bezierCurveTo(128, -194 + tailSw * 0.25, 158, -176 + tailSw * 0.6, 182, -148 + tailSw);
  ctx.stroke();

  // ===== body: barrel + rump + chest =====
  const bodyGrad = ctx.createLinearGradient(-110, -200, 80, -92);
  bodyGrad.addColorStop(0, lit);
  bodyGrad.addColorStop(0.24, mid);
  bodyGrad.addColorStop(0.68, mid);
  bodyGrad.addColorStop(1, dark);
  const bodyPath = () => {
    ctx.beginPath();
    ctx.moveTo(-112, -158);
    ctx.bezierCurveTo(-76, -198, 22, -202, 76, -178);
    ctx.bezierCurveTo(106, -164, 108, -128, 84, -110);
    ctx.bezierCurveTo(34, -92, -52, -90, -94, -112);
    ctx.bezierCurveTo(-124, -126, -126, -146, -112, -158);
    ctx.closePath();
  };
  ctx.fillStyle = bodyGrad;
  bodyPath();
  ctx.fill();
  ctx.save();
  bodyPath();
  ctx.clip();
  // belly shadow
  ctx.fillStyle = linear(ctx, 0, -128, 0, -88, [
    [0, 'rgba(24,8,8,0)'],
    [1, 'rgba(24,8,8,0.5)'],
  ]);
  ctx.fillRect(-140, -140, 270, 60);
  // back sheen
  ctx.strokeStyle = rgba(lit, 0.62);
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-80, -186);
  ctx.bezierCurveTo(-40, -198, 30, -196, 68, -178);
  ctx.stroke();
  // rump muscle highlight
  ctx.fillStyle = radial(ctx, 62, -160, 4, 62, -160, 62, [
    [0, rgba(lit, 0.5)],
    [1, rgba(lit, 0)],
  ]);
  ctx.fillRect(0, -222, 130, 120);
  // shoulder muscle crease
  ctx.strokeStyle = 'rgba(36,12,10,0.35)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-96, -150);
  ctx.quadraticCurveTo(-78, -136, -72, -114);
  ctx.stroke();
  // faint dapples on the flank
  ctx.fillStyle = rgba(lit, 0.2);
  for (let i = 0; i < 7; i++) {
    const px = 6 + i * 11 + (i % 2) * 5;
    const py = -168 + Math.sin(i * 1.9) * 14 + (i % 3) * 5;
    ctx.beginPath();
    ctx.arc(px, py, 5.2 - (i % 3) * 0.8, 0, TAU);
    ctx.fill();
  }
  ctx.restore();

  // ===== neck =====
  const neckGrad = ctx.createLinearGradient(-160, -256, -70, -156);
  neckGrad.addColorStop(0, lit);
  neckGrad.addColorStop(0.45, mid);
  neckGrad.addColorStop(1, dark);
  ctx.fillStyle = neckGrad;
  ctx.beginPath();
  ctx.moveTo(-54, -180);
  ctx.bezierCurveTo(-84, -212, -110, -238, -140, -262);
  ctx.lineTo(-170, -230);
  ctx.bezierCurveTo(-142, -214, -126, -188, -110, -154);
  ctx.bezierCurveTo(-92, -150, -68, -164, -54, -180);
  ctx.closePath();
  ctx.fill();
  // neck crest light + throat shadow
  ctx.strokeStyle = rgba(lit, 0.58);
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-64, -186);
  ctx.bezierCurveTo(-90, -212, -114, -236, -140, -256);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(30,10,9,0.4)';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-164, -226);
  ctx.bezierCurveTo(-140, -210, -124, -184, -110, -158);
  ctx.stroke();

  // ===== mane: streaming back along the crest =====
  const maneWave = Math.sin(gallop * 0.9) * 9;
  const maneStrands: Array<[number, number, number, number, number, number]> = [
    [-138, -256, 30, -4, 10, -0.05],
    [-128, -248, 42, 2, 12, -0.1],
    [-116, -238, 48, 10, 12, -0.16],
    [-102, -226, 48, 18, 12, -0.2],
    [-88, -212, 44, 26, 11, -0.22],
    [-76, -200, 36, 30, 9, -0.24],
  ];
  maneStrands.forEach(([mx, my, len, drop, wd, slope], i) => {
    const wave = maneWave * (0.55 + i * 0.08);
    ctx.strokeStyle = i % 2 ? '#2a100d' : mixHex(color, '#2a100d', 0.55);
    ctx.lineWidth = wd;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(mx, my);
    ctx.quadraticCurveTo(mx + len * 0.55, my + slope * len + wave * 0.6 - 8, mx + len, my + drop + wave + slope * len * 0.6);
    ctx.stroke();
  });
  // lit top strand of mane
  ctx.strokeStyle = rgba(lit, 0.55);
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(-136, -262);
  ctx.quadraticCurveTo(-110, -272 + maneWave * 0.5, -86, -256 + maneWave * 0.85);
  ctx.stroke();

  // ===== head =====
  ctx.save();
  ctx.translate(-140, -252);
  ctx.rotate(FACE);
  // far ear
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.moveTo(-10, -10);
  ctx.lineTo(-27, -32);
  ctx.lineTo(0, -14);
  ctx.closePath();
  ctx.fill();
  // skull / long face
  const headG = ctx.createLinearGradient(0, -22, 86, 22);
  headG.addColorStop(0, lit);
  headG.addColorStop(0.42, mid);
  headG.addColorStop(1, dark);
  ctx.fillStyle = headG;
  ctx.beginPath();
  ctx.moveTo(-8, -14);
  ctx.bezierCurveTo(20, -21, 60, -14, 86, 1);
  ctx.quadraticCurveTo(95, 8, 86, 14);
  ctx.quadraticCurveTo(68, 20, 46, 20);
  ctx.bezierCurveTo(24, 24, 4, 24, -8, 16);
  ctx.closePath();
  ctx.fill();
  // jaw / cheek mass
  ctx.fillStyle = mid;
  ctx.beginPath();
  ctx.ellipse(20, 8, 25, 21, 0.12, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(30,10,9,0.32)';
  ctx.beginPath();
  ctx.ellipse(24, 16, 22, 10, 0.1, 0.15, Math.PI - 0.15);
  ctx.fill();
  // soft shadow under the jaw
  ctx.strokeStyle = 'rgba(30,10,9,0.34)';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(14, 22);
  ctx.quadraticCurveTo(44, 23, 68, 17);
  ctx.stroke();
  // muzzle highlight, nostril, mouth
  ctx.fillStyle = rgba(lit, 0.52);
  ctx.beginPath();
  ctx.ellipse(66, -4, 19, 5.6, 0.12, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(22,9,9,0.78)';
  ctx.beginPath();
  ctx.ellipse(86, 7, 4.2, 3.2, 0.35, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(24,10,9,0.75)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(88, 12.5);
  ctx.quadraticCurveTo(76, 17.5, 64, 16);
  ctx.stroke();
  // eye: dark, alert, with a warm catchlight
  ctx.fillStyle = '#1a0c0a';
  ctx.beginPath();
  ctx.ellipse(31, -4.5, 6.6, 5, -0.08, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#f3dab4';
  ctx.beginPath();
  ctx.arc(30, -5, 2.5, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#1a0c0a';
  ctx.beginPath();
  ctx.arc(29.4, -4.8, 1.5, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,248,232,0.92)';
  ctx.beginPath();
  ctx.arc(30.4, -6, 0.85, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(26,11,9,0.82)';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(21, -8);
  ctx.quadraticCurveTo(31, -12.5, 41, -6.5);
  ctx.stroke();
  // near ear
  ctx.fillStyle = mid;
  ctx.beginPath();
  ctx.moveTo(-6, -13);
  ctx.lineTo(-17, -42);
  ctx.lineTo(8, -16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = rgba(lit, 0.45);
  ctx.beginPath();
  ctx.moveTo(-5, -16);
  ctx.lineTo(-15, -37);
  ctx.lineTo(1, -19);
  ctx.closePath();
  ctx.fill();
  // forelock swept back by the wind
  ctx.fillStyle = '#240e0c';
  ctx.beginPath();
  ctx.moveTo(2, -15);
  ctx.quadraticCurveTo(16, -28, 34, -24);
  ctx.quadraticCurveTo(20, -21, 14, -12);
  ctx.quadraticCurveTo(8, -16, 2, -15);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-2, -14);
  ctx.quadraticCurveTo(8, -24, 24, -28);
  ctx.quadraticCurveTo(12, -20, 6, -12);
  ctx.closePath();
  ctx.fill();
  // bridle: slim dark leather straps with small brass studs
  ctx.strokeStyle = '#2b1a12';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(67, -14);
  ctx.quadraticCurveTo(71, 2, 67, 19);
  ctx.moveTo(32, -19);
  ctx.quadraticCurveTo(46, -2, 66, 11);
  ctx.moveTo(2, -15);
  ctx.quadraticCurveTo(26, -23, 54, -14);
  ctx.stroke();
  ctx.strokeStyle = rgba(C.goldBright, 0.72);
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(66, -13);
  ctx.quadraticCurveTo(70, 2, 66, 18);
  ctx.stroke();
  ctx.fillStyle = C.goldBright;
  ctx.beginPath();
  ctx.arc(67, 12, 3, 0, TAU);
  ctx.fill();
  // bit ring at the mouth corner
  ctx.strokeStyle = C.goldBright;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(74, 15, 3.8, 0, TAU);
  ctx.stroke();
  ctx.restore();

  // ===== saddle cloth + saddle =====
  const clothGrad = ctx.createLinearGradient(-64, -206, 34, -128);
  clothGrad.addColorStop(0, '#2c4a63');
  clothGrad.addColorStop(0.5, '#1c3145');
  clothGrad.addColorStop(1, '#0d1826');
  ctx.fillStyle = clothGrad;
  ctx.beginPath();
  ctx.moveTo(-62, -200);
  ctx.quadraticCurveTo(-14, -214, 34, -202);
  ctx.lineTo(44, -150);
  ctx.quadraticCurveTo(-4, -128, -56, -142);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = rgba(C.goldBright, 0.75);
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-52, -146);
  ctx.quadraticCurveTo(-6, -131, 40, -150);
  ctx.stroke();
  ctx.strokeStyle = rgba(C.goldPale, 0.42);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-56, -153);
  ctx.quadraticCurveTo(-6, -137, 42, -157);
  ctx.stroke();
  // tassel fringe along the saddle cloth
  ctx.strokeStyle = rgba(C.goldBright, 0.7);
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 7; i++) {
    const p = i / 6;
    const fx = lerp(-48, 34, p);
    const fy = -140 + Math.sin(p * Math.PI) * 9;
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.lineTo(fx - 2 + Math.sin(t * 6 + i) * 2, fy + 12);
    ctx.stroke();
  }
  // girth strap around the belly
  ctx.strokeStyle = '#1d140e';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-16, -198);
  ctx.quadraticCurveTo(-24, -140, -12, -96);
  ctx.stroke();
  ctx.strokeStyle = rgba(C.goldBright, 0.5);
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-19, -194);
  ctx.quadraticCurveTo(-27, -140, -15, -98);
  ctx.stroke();
  // saddle seat
  ctx.fillStyle = '#3a2517';
  ctx.beginPath();
  ctx.moveTo(-48, -204);
  ctx.quadraticCurveTo(-14, -214, 22, -204);
  ctx.quadraticCurveTo(18, -190, 4, -186);
  ctx.quadraticCurveTo(-20, -180, -42, -188);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,206,140,0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-44, -203);
  ctx.quadraticCurveTo(-14, -211, 18, -203);
  ctx.stroke();

  // ===== near legs (in front of body) =====
  {
    const gF = gallop;
    const uF = 0.3 + 0.98 * Math.sin(gF);
    const lF = uF + 0.15 - 1.1 * (0.5 - 0.5 * Math.cos(gF));
    drawLeg(-72, -126, 52, 64, uF, lF, 24, mixHex(mid, '#ffcf9c', 0.12), mixHex(mid, '#1c0a09', 0.24), false);
    const gH = gallop + 2.0;
    const uH = 0.1 + 0.84 * Math.sin(gH);
    const lH = uH - 0.35 - 0.48 * (0.5 + 0.5 * Math.cos(gH));
    drawLeg(64, -130, 60, 70, uH, lH, 29, mid, mixHex(mid, '#1c0a09', 0.16), false);
  }

  // ===== rider =====
  if (rider) {
    ctx.save();
    ctx.translate(-18, -204);
    ctx.rotate(0.05 + Math.sin(gallop * 0.5) * 0.02);
    const fl = Math.sin(gallop * 0.8) * 14;

    // flowing cloak with crimson lining
    ctx.fillStyle = linear(ctx, 0, -100, 130, -20, [
      [0, '#6e2a21'],
      [0.5, '#4a1a16'],
      [1, '#2a0e0c'],
    ]);
    ctx.beginPath();
    ctx.moveTo(4, -94);
    ctx.bezierCurveTo(42, -108, 96, -100 + fl * 0.4, 150, -72 + fl);
    ctx.bezierCurveTo(128, -58 + fl * 0.7, 112, -34 + fl * 0.5, 102, -10 + fl * 0.4);
    ctx.bezierCurveTo(74, -38, 40, -48, 10, -40);
    ctx.closePath();
    ctx.fill();
    // outer dark blue cloak layer (slightly smaller)
    ctx.fillStyle = linear(ctx, 0, -100, 120, -20, [
      [0, '#2c4359'],
      [0.5, '#1c2f42'],
      [1, '#0c1621'],
    ]);
    ctx.beginPath();
    ctx.moveTo(6, -94);
    ctx.bezierCurveTo(42, -106, 88, -100 + fl * 0.35, 132, -78 + fl * 0.85);
    ctx.bezierCurveTo(108, -60 + fl * 0.6, 96, -40 + fl * 0.45, 88, -22 + fl * 0.35);
    ctx.bezierCurveTo(66, -44, 38, -52, 12, -44);
    ctx.closePath();
    ctx.fill();
    // cloak folds
    ctx.strokeStyle = 'rgba(4,8,12,0.42)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(22, -92);
    ctx.quadraticCurveTo(64, -86 + fl * 0.3, 104, -66 + fl * 0.7);
    ctx.moveTo(18, -70);
    ctx.quadraticCurveTo(52, -62 + fl * 0.2, 86, -42 + fl * 0.5);
    ctx.stroke();
    ctx.strokeStyle = rgba(rim, 0.5);
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(8, -96);
    ctx.bezierCurveTo(46, -108, 96, -100 + fl * 0.4, 148, -72 + fl);
    ctx.stroke();

    // torso / robe
    const torsoG = ctx.createLinearGradient(-26, -96, 24, -6);
    torsoG.addColorStop(0, '#4d6a85');
    torsoG.addColorStop(0.4, '#2b435a');
    torsoG.addColorStop(1, '#132334');
    ctx.fillStyle = torsoG;
    ctx.beginPath();
    ctx.moveTo(-18, -4);
    ctx.quadraticCurveTo(-28, -52, -12, -94);
    ctx.quadraticCurveTo(4, -102, 20, -88);
    ctx.quadraticCurveTo(26, -48, 30, -8);
    ctx.closePath();
    ctx.fill();
    // collar + belt hints
    ctx.strokeStyle = 'rgba(236,224,200,0.55)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-12, -92);
    ctx.quadraticCurveTo(-2, -74, 10, -60);
    ctx.stroke();
    ctx.strokeStyle = '#0f141b';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-16, -26);
    ctx.quadraticCurveTo(4, -22, 28, -30);
    ctx.stroke();
    ctx.fillStyle = rgba(C.goldBright, 0.7);
    ctx.fillRect(2, -27, 7, 6);

    // bundle behind the saddle
    if (bundle) {
      ctx.save();
      ctx.translate(34, -66);
      ctx.rotate(0.1);
      ctx.fillStyle = '#6f533a';
      ctx.beginPath();
      ctx.roundRect(-18, -26, 42, 54, 11);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,220,170,0.2)';
      ctx.beginPath();
      ctx.roundRect(-18, -26, 20, 54, 11);
      ctx.fill();
      ctx.strokeStyle = 'rgba(25,16,10,0.55)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-15, -8);
      ctx.lineTo(21, 0);
      ctx.moveTo(-16, 10);
      ctx.lineTo(20, 14);
      ctx.stroke();
      // tiny gourd
      ctx.fillStyle = '#8b6a3e';
      ctx.beginPath();
      ctx.arc(25, 22, 6.5, 0, TAU);
      ctx.arc(25, 31, 4.6, 0, TAU);
      ctx.fill();
      ctx.restore();
    }

    // near leg: thigh, boot, stirrup
    ctx.strokeStyle = '#15222f';
    ctx.lineWidth = 24;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(4, -10);
    ctx.quadraticCurveTo(24, 2, 24, 26);
    ctx.stroke();
    ctx.lineWidth = 15;
    ctx.beginPath();
    ctx.moveTo(24, 26);
    ctx.lineTo(22, 56);
    ctx.stroke();
    // stirrup leather + iron (hanging from the saddle, cradling the boot)
    ctx.strokeStyle = '#24170e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(2, -60);
    ctx.quadraticCurveTo(14, -4, 26, 46);
    ctx.stroke();
    // boot: shaft, ankle, toe
    ctx.fillStyle = '#10161e';
    ctx.beginPath();
    ctx.moveTo(12, 50);
    ctx.lineTo(31, 48);
    ctx.quadraticCurveTo(38, 60, 42, 72);
    ctx.quadraticCurveTo(48, 80, 44, 88);
    ctx.lineTo(8, 90);
    ctx.quadraticCurveTo(6, 78, 12, 50);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,220,170,0.16)';
    ctx.beginPath();
    ctx.moveTo(14, 52);
    ctx.lineTo(21, 51);
    ctx.lineTo(17, 86);
    ctx.lineTo(10, 87);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(198,176,140,0.5)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(12, 53);
    ctx.lineTo(30, 51);
    ctx.stroke();
    // stirrup iron around the boot
    ctx.strokeStyle = '#d4c098';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(24, 58);
    ctx.lineTo(16, 82);
    ctx.quadraticCurveTo(16, 96, 28, 97);
    ctx.quadraticCurveTo(42, 96, 42, 84);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,244,214,0.5)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(25, 61);
    ctx.lineTo(19, 82);
    ctx.stroke();

    // arm reaching to the reins
    ctx.strokeStyle = '#2e485f';
    ctx.lineWidth = 19;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, -78);
    ctx.quadraticCurveTo(-22, -62, -42, -54);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(236,224,200,0.42)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-36, -62);
    ctx.lineTo(-30, -50);
    ctx.stroke();
    // hand + reins
    ctx.fillStyle = '#c0946c';
    ctx.beginPath();
    ctx.ellipse(-46, -52, 8, 9, 0.3, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(36,20,12,0.88)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-48, -48);
    ctx.quadraticCurveTo(-104, -26 + Math.sin(gallop) * 3, -186, -14);
    ctx.stroke();
    ctx.strokeStyle = rgba(C.goldBright, 0.36);
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-48, -50);
    ctx.quadraticCurveTo(-104, -29 + Math.sin(gallop) * 3, -185, -17);
    ctx.stroke();

    // head: profile facing left, topknot, wind-blown hair
    ctx.save();
    ctx.translate(-9, -108);
    // hair back
    ctx.fillStyle = '#0e0e12';
    ctx.beginPath();
    ctx.ellipse(2, -2, 18, 19, 0.1, 0, TAU);
    ctx.fill();
    // topknot + tie
    ctx.beginPath();
    ctx.ellipse(6, -21, 9.5, 8, 0.2, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#7d2a21';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(-2, -17);
    ctx.lineTo(14, -16);
    ctx.stroke();
    // face
    ctx.fillStyle = '#c6976e';
    ctx.beginPath();
    ctx.moveTo(-16, -2);
    ctx.quadraticCurveTo(-10, -14, 4, -12);
    ctx.quadraticCurveTo(12, -6, 10, 8);
    ctx.quadraticCurveTo(8, 18, -4, 19);
    ctx.quadraticCurveTo(-14, 16, -18, 8);
    ctx.closePath();
    ctx.fill();
    // jaw shadow
    ctx.fillStyle = 'rgba(60,34,20,0.3)';
    ctx.beginPath();
    ctx.ellipse(-2, 12, 9, 6, 0.1, 0, TAU);
    ctx.fill();
    // hair fringe
    ctx.fillStyle = '#0e0e12';
    ctx.beginPath();
    ctx.moveTo(-17, -3);
    ctx.quadraticCurveTo(-12, -16, 4, -16);
    ctx.quadraticCurveTo(14, -14, 16, -2);
    ctx.quadraticCurveTo(6, -8, -2, -8);
    ctx.quadraticCurveTo(-10, -8, -17, -3);
    ctx.fill();
    // brow / eye / mouth
    ctx.strokeStyle = '#1e1410';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-14, -3);
    ctx.lineTo(-5, -4);
    ctx.stroke();
    ctx.fillStyle = '#1a120f';
    ctx.beginPath();
    ctx.arc(-9, 1.4, 1.7, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(70,36,26,0.7)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-13, 10);
    ctx.quadraticCurveTo(-8, 11.4, -4, 9.6);
    ctx.stroke();
    ctx.restore();
    // rim light on rider
    ctx.strokeStyle = rgba(rim, 0.55);
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-18, -90);
    ctx.quadraticCurveTo(-26, -50, -18, -8);
    ctx.stroke();
    ctx.restore();
  }

  // ===== rim lights along the horse =====
  ctx.lineCap = 'round';
  ctx.strokeStyle = rgba(rim, 0.55);
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(-108, -164);
  ctx.bezierCurveTo(-74, -196, 22, -200, 74, -177);
  ctx.stroke();
  ctx.strokeStyle = rgba(rim, 0.42);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-144, -262);
  ctx.quadraticCurveTo(-112, -240, -86, -212);
  ctx.stroke();
  // hoof dust kicked up behind
  ctx.restore();
}

/** helper: small flock of faraway birds */
export function farBirds(ctx: CanvasRenderingContext2D, t: number, x: number, y: number, s: number, count = 5, color = 'rgba(20,25,32,0.6)'): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.5, 2.5 * s);
  ctx.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const bx = x + (i - count / 2) * 46 * s + Math.sin(t * 0.3 + i) * 8;
    const by = y + Math.sin(i * 1.7) * 24 * s + Math.cos(t * 0.5 + i * 1.3) * 5;
    const w = 12 * s * (0.7 + rand(i, 3) * 0.6);
    const f = Math.sin(t * 6 + i * 1.3) * 5 * s;
    ctx.beginPath();
    ctx.moveTo(bx - w, by - f);
    ctx.quadraticCurveTo(bx - w * 0.4, by - w * 0.5, bx, by);
    ctx.quadraticCurveTo(bx + w * 0.4, by - w * 0.5, bx + w, by - f);
    ctx.stroke();
  }
  ctx.restore();
}
