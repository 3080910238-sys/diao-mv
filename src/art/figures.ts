import { TAU, clamp, lerp, rand, rgba } from '../engine/util';
import { C, FONT, font, glow, inkBlob, eagle, feather } from './common';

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
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  ctx.scale(s, s);
  ctx.globalAlpha *= alpha;

  const bodyGrad = ctx.createLinearGradient(-70, -300, 80, 0);
  bodyGrad.addColorStop(0, color);
  bodyGrad.addColorStop(0.55, color);
  bodyGrad.addColorStop(1, color2);

  // Long shadow under feet
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(8, 3, 86, 14, 0, 0, TAU);
  ctx.fill();

  // hat hanging on back
  if (hatBack) {
    ctx.save();
    ctx.translate(42, -212);
    ctx.rotate(0.5);
    ctx.fillStyle = '#7d613f';
    ctx.beginPath();
    ctx.moveTo(-64, 0);
    ctx.quadraticCurveTo(0, -36, 64, 0);
    ctx.quadraticCurveTo(0, 22, -64, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(30,20,10,0.5)';
    ctx.lineWidth = 2;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 14, -2);
      ctx.lineTo(i * 6, 8);
      ctx.stroke();
    }
    ctx.restore();
  }

  // cloak behind
  if (cloak) {
    ctx.fillStyle = ctx.createLinearGradient(0, -260, 120, -60);
    ctx.fillStyle = color2;
    ctx.globalAlpha *= 0.95;
    ctx.beginPath();
    ctx.moveTo(-22, -252);
    ctx.bezierCurveTo(24, -262, 82, -238, 102 + flutter, -174);
    ctx.bezierCurveTo(124 + flutter * 1.6, -124, 96 + flutter, -64, 128 + flutter * 2, -24);
    ctx.bezierCurveTo(88 + flutter, -44, 68 + flutter * 0.5, -88, 48, -138);
    ctx.lineTo(30, -218);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = alpha;
    rimStroke(ctx, rim, rimAlpha * 0.55, 2.4, () => {
      ctx.beginPath();
      ctx.moveTo(26, -252);
      ctx.bezierCurveTo(82, -238, 124, -170, 126 + flutter * 2, -24);
    });
  }

  // legs / boots (walking offset)
  ctx.fillStyle = '#0d1117';
  const legA = walk * 14;
  const legB = -walk * 14;
  // back leg
  ctx.beginPath();
  ctx.moveTo(4 + legB, -68);
  ctx.quadraticCurveTo(22 + legB, -40, 24 + legB, -2);
  ctx.lineTo(4 + legB, -2);
  ctx.quadraticCurveTo(0 + legB, -38, -8, -68);
  ctx.closePath();
  ctx.fill();
  // front leg
  ctx.beginPath();
  ctx.moveTo(-34 + legA, -68);
  ctx.quadraticCurveTo(-22 + legA, -38, -20 + legA * 0.7, -2);
  ctx.lineTo(-40 + legA * 0.7, -2);
  ctx.quadraticCurveTo(-46 + legA, -40, -48, -68);
  ctx.closePath();
  ctx.fill();
  // soles
  ctx.fillRect(-44 + legA * 0.7, -5, 26, 7);
  ctx.fillRect(2 + legB, -5, 26, 7);

  // robe skirt
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-44, -166);
  ctx.quadraticCurveTo(-62, -112, -72 - flutter * 0.7, -42);
  ctx.quadraticCurveTo(-48, -28, -30, -40);
  ctx.quadraticCurveTo(-10, -24, 10, -36);
  ctx.quadraticCurveTo(36, -24, 67 + flutter, -40);
  ctx.quadraticCurveTo(56, -104, 42, -166);
  ctx.closePath();
  ctx.fill();

  // robe folds
  ctx.strokeStyle = 'rgba(4,7,11,0.38)';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  [
    [-24, -150, -40 - flutter * 0.4, -46],
    [2, -150, 8, -40],
    [22, -150, 38 + flutter * 0.5, -46],
    [-40, -110, -54, -54],
  ].forEach(([ax, ay, bx, by]) => {
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.quadraticCurveTo((ax + bx) / 2 - 6, (ay + by) / 2, bx, by);
    ctx.stroke();
  });
  // hem trim
  ctx.strokeStyle = rgba(C.paper, 0.18);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-70 - flutter * 0.7, -45);
  ctx.quadraticCurveTo(-46, -31, -30, -43);
  ctx.quadraticCurveTo(-10, -27, 10, -39);
  ctx.quadraticCurveTo(34, -27, 64 + flutter, -43);
  ctx.stroke();

  // torso
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-46, -246);
  ctx.quadraticCurveTo(0, -266, 44, -244);
  ctx.quadraticCurveTo(52, -212, 42, -162);
  ctx.lineTo(-44, -162);
  ctx.quadraticCurveTo(-58, -208, -46, -246);
  ctx.closePath();
  ctx.fill();

  // crossed collar
  ctx.strokeStyle = rgba(C.paper, 0.36);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-26, -248);
  ctx.quadraticCurveTo(-12, -220, 12, -186);
  ctx.lineTo(-12, -162);
  ctx.stroke();
  ctx.strokeStyle = rgba(C.paper, 0.2);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(22, -246);
  ctx.quadraticCurveTo(6, -218, -8, -182);
  ctx.stroke();
  // belt
  ctx.fillStyle = '#12151a';
  ctx.fillRect(-46, -172, 90, 13);
  ctx.fillStyle = 'rgba(214,170,92,0.48)';
  ctx.fillRect(-8, -172, 14, 13);

  if (!hideArms) {
    // far arm behind (right side of body when facing left)
    ctx.fillStyle = color2;
    ctx.beginPath();
    ctx.moveTo(34, -238);
    ctx.quadraticCurveTo(62, -214, 58, -162);
    ctx.quadraticCurveTo(48, -140, 30, -154);
    ctx.quadraticCurveTo(42, -190, 27, -226);
    ctx.closePath();
    ctx.fill();

    // near arm (left): wide sleeve + hand
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.moveTo(-42, -242);
    ctx.bezierCurveTo(-70, -230, -82, -198, -76, -168);
    ctx.quadraticCurveTo(-64, -148, -46, -152);
    ctx.quadraticCurveTo(-44, -182, -24, -208);
    ctx.quadraticCurveTo(-28, -232, -42, -242);
    ctx.closePath();
    ctx.fill();
    // hand
    ctx.fillStyle = '#b98f6a';
    ctx.beginPath();
    ctx.ellipse(-65, -150, 12, 14, 0.35, 0, TAU);
    ctx.fill();
  }

  // bundle on back if walking south
  if (bundle) {
    ctx.save();
    ctx.translate(48, -206);
    ctx.rotate(0.12);
    ctx.fillStyle = '#6f533a';
    ctx.beginPath();
    ctx.roundRect(-28, -30, 58, 70, 14);
    ctx.fill();
    ctx.strokeStyle = 'rgba(26,17,10,0.5)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-24, -8);
    ctx.lineTo(28, 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-30, -28);
    ctx.quadraticCurveTo(4, -48, 38, -24);
    ctx.stroke();
    ctx.restore();
  }

  // bow in near hand
  if (bow && !hideArms) {
    drawBow(ctx, -66, -160, 1.02, -0.08, 1, '#6a4323', C.goldPale, 0.75);
  }

  // neck
  ctx.fillStyle = '#aa805e';
  ctx.beginPath();
  ctx.roundRect(-16, -270, 30, 30, 8);
  ctx.fill();

  // head (3/4 facing left)
  ctx.save();
  ctx.translate(-2, -286);
  // hair bun/topknot
  ctx.fillStyle = '#0c0c0e';
  ctx.beginPath();
  ctx.ellipse(4, -36, 16, 14, -0.1, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#1a1718';
  ctx.beginPath();
  ctx.ellipse(0, -2, 27, 30, -0.08, 0, TAU);
  ctx.fill();
  // face
  const faceGrad = ctx.createLinearGradient(-30, -10, 22, 22);
  faceGrad.addColorStop(0, '#c99a6d');
  faceGrad.addColorStop(1, '#8c6342');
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
  // hair front
  ctx.fillStyle = '#111012';
  ctx.beginPath();
  ctx.moveTo(-24, -13);
  ctx.bezierCurveTo(-20, -32, 8, -34, 22, -18);
  ctx.quadraticCurveTo(10, -22, -4, -19);
  ctx.quadraticCurveTo(-15, -17, -24, -13);
  ctx.fill();
  // brow / eye line / mouth (minimal)
  ctx.strokeStyle = '#1b1512';
  ctx.lineCap = 'round';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-21, -3);
  ctx.lineTo(-7, -5);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-14, 2.5, 2.3, 0, TAU);
  ctx.fillStyle = '#151110';
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-20, 14);
  ctx.quadraticCurveTo(-14, 16, -9, 14);
  ctx.stroke();
  // ear
  ctx.fillStyle = '#a67a58';
  ctx.beginPath();
  ctx.ellipse(20, 3, 5, 8, 0.2, 0, TAU);
  ctx.fill();
  ctx.restore();

  // conical hat worn
  if (hat) {
    ctx.save();
    ctx.translate(-2, -300);
    ctx.fillStyle = '#5b452d';
    ctx.beginPath();
    ctx.moveTo(-78, 8);
    ctx.quadraticCurveTo(0, -58, 78, 8);
    ctx.quadraticCurveTo(0, 34, -78, 8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(22,14,8,0.55)';
    ctx.lineWidth = 2;
    for (let i = -4; i <= 4; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 16, 6);
      ctx.lineTo(i * 3.5, -18);
      ctx.stroke();
    }
    ctx.strokeStyle = rgba(C.goldPale, 0.38);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-74, 8);
    ctx.quadraticCurveTo(0, -20, 74, 8);
    ctx.stroke();
    ctx.restore();
  }

  // rim light along left edges
  rimStroke(ctx, rim, rimAlpha, 3, () => {
    ctx.beginPath();
    if (!hideArms) {
      ctx.moveTo(-44, -244);
      ctx.bezierCurveTo(-70, -230, -82, -198, -75, -168);
    }
    ctx.moveTo(-44, -166);
    ctx.quadraticCurveTo(-62, -112, -70 - flutter * 0.7, -46);
    ctx.moveTo(-45, -244);
    ctx.quadraticCurveTo(-2, -262, 16, -254);
  });
  rimStroke(ctx, rim, rimAlpha * 0.8, 2.6, () => {
    ctx.beginPath();
    ctx.arc(-2, -304, 24, -2.2, -0.7);
  });

  ctx.restore();
}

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

  // shoulders and rough robe
  const robe = ctx.createLinearGradient(-190, 100, 170, 280);
  robe.addColorStop(0, '#3c4d5e');
  robe.addColorStop(0.45, '#22303e');
  robe.addColorStop(1, '#0f1720');
  ctx.fillStyle = robe;
  ctx.beginPath();
  ctx.moveTo(-192, 290);
  ctx.bezierCurveTo(-182, 186 + breathe, -124, 132, -54, 104);
  ctx.lineTo(48, 102);
  ctx.bezierCurveTo(122, 126, 176, 172, 196, 290);
  ctx.closePath();
  ctx.fill();

  // collar
  ctx.strokeStyle = 'rgba(232,219,194,0.36)';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-58, 108);
  ctx.quadraticCurveTo(-12, 168, 22, 226);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(232,219,194,0.18)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(44, 104);
  ctx.quadraticCurveTo(4, 150, -18, 204);
  ctx.stroke();

  // neck
  ctx.fillStyle = '#8f6445';
  ctx.beginPath();
  ctx.moveTo(-48, 42);
  ctx.quadraticCurveTo(-40, 96, -54, 118);
  ctx.quadraticCurveTo(-4, 148, 44, 112);
  ctx.quadraticCurveTo(30, 86, 36, 38);
  ctx.closePath();
  ctx.fill();
  // neck shadow
  ctx.fillStyle = 'rgba(40,24,14,0.34)';
  ctx.beginPath();
  ctx.moveTo(-42, 62);
  ctx.quadraticCurveTo(0, 100, 34, 58);
  ctx.quadraticCurveTo(20, 108, -24, 112);
  ctx.closePath();
  ctx.fill();

  // back hair
  ctx.fillStyle = '#0b0c0f';
  ctx.beginPath();
  ctx.ellipse(12, -28, 88, 96, -0.06, 0, TAU);
  ctx.fill();
  // topknot
  ctx.beginPath();
  ctx.ellipse(2, -126, 30, 24, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(222,177,100,0.75)';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-26, -113);
  ctx.quadraticCurveTo(2, -104, 30, -113);
  ctx.stroke();

  // face shape (3/4 profile facing left)
  const skin = ctx.createLinearGradient(-86, -40, 76, 82);
  skin.addColorStop(0, '#dab184');
  skin.addColorStop(0.45, '#be8c60');
  skin.addColorStop(1, '#745038');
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

  // forehead/temple shading
  ctx.fillStyle = 'rgba(64,38,24,0.22)';
  ctx.beginPath();
  ctx.moveTo(26, -94);
  ctx.bezierCurveTo(64, -76, 76, -22, 64, 34);
  ctx.bezierCurveTo(58, 62, 30, 86, -2, 90);
  ctx.bezierCurveTo(36, 64, 50, 14, 44, -34);
  ctx.bezierCurveTo(40, -62, 34, -82, 26, -94);
  ctx.closePath();
  ctx.fill();

  // hair line
  ctx.fillStyle = '#0c0c0f';
  ctx.beginPath();
  ctx.moveTo(-58, -76);
  ctx.bezierCurveTo(-34, -106, 30, -106, 66, -62);
  ctx.bezierCurveTo(78, -46, 86, -26, 92, -18);
  ctx.bezierCurveTo(74, -18, 64, -30, 56, -48);
  ctx.bezierCurveTo(38, -74, -8, -82, -46, -66);
  ctx.quadraticCurveTo(-58, -60, -60, -48);
  ctx.closePath();
  ctx.fill();
  // stray hair strands
  ctx.strokeStyle = 'rgba(10,10,13,0.85)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-42, -82);
  ctx.quadraticCurveTo(-64, -66, -66, -42);
  ctx.moveTo(44, -84);
  ctx.quadraticCurveTo(66, -64, 72, -34);
  ctx.stroke();

  // ear
  ctx.fillStyle = '#a57755';
  ctx.beginPath();
  ctx.ellipse(66, 8, 15, 24, 0.16, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(55,32,20,0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(66, 8, 8, -1.2, 1.6);
  ctx.stroke();

  // cheek smudge / weather
  ctx.fillStyle = 'rgba(60,34,22,0.16)';
  ctx.beginPath();
  ctx.ellipse(-22, 42, 24, 11, -0.25, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(36, 26, 15, 28, -0.28, 0, TAU);
  ctx.fill();

  // eyebrows (thick, earnest)
  ctx.strokeStyle = '#1c1511';
  ctx.lineWidth = 8.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-60, -31);
  ctx.quadraticCurveTo(-42, -43, -20, -35);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(10, -36);
  ctx.quadraticCurveTo(32, -45, 52, -30);
  ctx.stroke();

  // eyes
  if (eyesClosed) {
    ctx.strokeStyle = '#241812';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(-52, -12);
    ctx.quadraticCurveTo(-36, -5, -20, -11);
    ctx.moveTo(14, -12);
    ctx.quadraticCurveTo(32, -5, 48, -12);
    ctx.stroke();
  } else {
    // eye whites
    ctx.fillStyle = 'rgba(246,235,214,0.85)';
    ctx.beginPath();
    ctx.ellipse(-37, -12, 17, 8.5, 0.05, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(29, -13, 16, 8, 0.02, 0, TAU);
    ctx.fill();
    // irises, looking left toward the distance
    ctx.fillStyle = '#2a1b12';
    ctx.beginPath();
    ctx.arc(-43, -11, 6.4, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(23, -12, 6, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,247,226,0.86)';
    ctx.beginPath();
    ctx.arc(-45, -13.5, 2, 0, TAU);
    ctx.arc(21, -14.5, 1.8, 0, TAU);
    ctx.fill();
    // upper lids
    ctx.strokeStyle = '#221712';
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(-55, -13);
    ctx.quadraticCurveTo(-38, -23, -20, -13);
    ctx.moveTo(12, -14);
    ctx.quadraticCurveTo(30, -23, 46, -13);
    ctx.stroke();
    // lower line
    ctx.strokeStyle = 'rgba(44,28,18,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-50, -6);
    ctx.quadraticCurveTo(-36, -1, -24, -7);
    ctx.moveTo(16, -7);
    ctx.quadraticCurveTo(30, -1, 43, -7);
    ctx.stroke();
  }

  // nose
  ctx.strokeStyle = 'rgba(74,42,26,0.72)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-66, -8);
  ctx.quadraticCurveTo(-75, 6, -83, 14);
  ctx.quadraticCurveTo(-76, 20, -64, 18);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(50,28,16,0.45)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-60, 20);
  ctx.quadraticCurveTo(-52, 24, -47, 19);
  ctx.stroke();

  // mouth
  const sm = smile * 8;
  ctx.strokeStyle = '#44231a';
  ctx.lineWidth = 4.4;
  ctx.beginPath();
  ctx.moveTo(-58, 48);
  ctx.quadraticCurveTo(-42, 49 + sm * 0.35, -26, 46 - sm);
  ctx.stroke();
  if (smile > 0.15) {
    ctx.strokeStyle = 'rgba(60,30,20,0.6)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-26, 46 - sm);
    ctx.quadraticCurveTo(-20, 44 - sm * 0.9, -18, 39 - sm * 0.8);
    ctx.stroke();
  }
  // lower lip shadow
  ctx.fillStyle = 'rgba(238,194,154,0.22)';
  ctx.beginPath();
  ctx.ellipse(-41, 58, 17, 5, -0.06, 0, TAU);
  ctx.fill();

  // jaw stubble / crease
  ctx.strokeStyle = 'rgba(40,26,18,0.28)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-26, 74);
  ctx.quadraticCurveTo(2, 85, 36, 64);
  ctx.stroke();

  // small scar / smear on cheek
  if (bandage) {
    ctx.save();
    ctx.translate(-26, 28);
    ctx.rotate(-0.3);
    ctx.fillStyle = 'rgba(224,209,184,0.72)';
    ctx.fillRect(-24, -5, 48, 11);
    ctx.fillStyle = 'rgba(90,50,34,0.3)';
    ctx.fillRect(-24, 1, 48, 2);
    ctx.restore();
  } else {
    ctx.strokeStyle = 'rgba(88,45,30,0.34)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-28, 28);
    ctx.lineTo(-18, 36);
    ctx.stroke();
  }

  // hat if worn (can be pulled down over the eyes)
  if (hat) {
    ctx.save();
    ctx.translate(0, hatPull * 66);
    // shadow cast by the brim on the face
    const sh = ctx.createLinearGradient(0, -40, 0, 88);
    sh.addColorStop(0, `rgba(6,5,6,${0.16 + hatPull * 0.46})`);
    sh.addColorStop(1, 'rgba(6,5,6,0)');
    ctx.fillStyle = sh;
    ctx.fillRect(-130, -46, 250, 150);
    ctx.fillStyle = '#54402a';
    ctx.beginPath();
    ctx.moveTo(-160, -62);
    ctx.quadraticCurveTo(0, -152, 164, -62);
    ctx.quadraticCurveTo(0, -28, -160, -62);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(25,15,8,0.55)';
    ctx.lineWidth = 3;
    for (let i = -6; i <= 6; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 24, -62);
      ctx.lineTo(i * 5, -102);
      ctx.stroke();
    }
    ctx.strokeStyle = rgba(C.goldPale, 0.38);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-152, -64);
    ctx.quadraticCurveTo(0, -112, 156, -64);
    ctx.stroke();
    ctx.restore();
  }

  // rim light
  rimStroke(ctx, rim, rimAlpha, 5, () => {
    if (rimSide === 'left') {
      ctx.beginPath();
      ctx.moveTo(-178, 226);
      ctx.bezierCurveTo(-172, 180, -124, 132, -54, 106);
      ctx.moveTo(-56, -78);
      ctx.bezierCurveTo(-26, -104, 22, -104, 52, -82);
      ctx.moveTo(-78, 14);
      ctx.bezierCurveTo(-84, 6, -82, -4, -72, -6);
    } else {
      ctx.beginPath();
      ctx.moveTo(184, 228);
      ctx.bezierCurveTo(176, 176, 128, 128, 50, 104);
      ctx.moveTo(64, -54);
      ctx.bezierCurveTo(78, -18, 76, 28, 58, 54);
    }
  });
  rimStroke(ctx, rim, rimAlpha * 0.55, 3, () => {
    ctx.beginPath();
    ctx.arc(18, -52, 86, -1.9, -0.5);
  });

  ctx.restore();
}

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
    color = '#402d24',
    color2 = '#160f0d',
    rim = C.goldBright,
    rimAlpha = 0.7,
    alpha = 1,
    t = 0,
    flip = false,
  } = opts;
  const sway = Math.sin(t * 1.2) * 3;
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  ctx.scale(s, s);
  ctx.globalAlpha *= alpha;
  const body = ctx.createLinearGradient(-110, -210, 80, 0);
  body.addColorStop(0, color);
  body.addColorStop(0.55, color);
  body.addColorStop(1, color2);

  // ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.beginPath();
  ctx.ellipse(10, 4, 138, 20, 0, 0, TAU);
  ctx.fill();

  // mother's skirt / seated body
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-112, 0);
  ctx.bezierCurveTo(-122, -46, -84, -92, -40, -130);
  ctx.bezierCurveTo(-8, -188, 34, -224, 68, -214);
  ctx.bezierCurveTo(102, -198, 104, -120, 118, -52);
  ctx.quadraticCurveTo(136, -8, 112, 0);
  ctx.closePath();
  ctx.fill();

  // patched robe folds
  ctx.strokeStyle = 'rgba(8,5,4,0.36)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(40, -180);
  ctx.quadraticCurveTo(54, -100, 86, -20);
  ctx.moveTo(10, -126);
  ctx.quadraticCurveTo(20, -72, 36, -10);
  ctx.stroke();
  // patch
  ctx.fillStyle = 'rgba(210,180,132,0.16)';
  ctx.beginPath();
  ctx.roundRect(30, -96, 36, 30, 4);
  ctx.fill();

  // child body, leaning toward mother
  const pull = hug * 12;
  ctx.fillStyle = '#31241e';
  ctx.beginPath();
  ctx.moveTo(-110 + pull * 0.5, -4);
  ctx.bezierCurveTo(-122 + pull, -50, -106 + pull, -100, -72 + pull, -116);
  ctx.bezierCurveTo(-46 + pull, -128, -26 + pull, -104, -26 + pull, -64);
  ctx.quadraticCurveTo(-24 + pull, -22, -32 + pull, -2);
  ctx.closePath();
  ctx.fill();

  // mother's head (bowed toward child)
  ctx.save();
  ctx.translate(32 - pull * 0.12, -202 + pull * 0.1);
  ctx.rotate(-0.2 + hug * 0.12);
  // bun
  ctx.fillStyle = '#0d0b0c';
  ctx.beginPath();
  ctx.ellipse(30, -18, 22, 19, 0.2, 0, TAU);
  ctx.fill();
  // hair
  ctx.beginPath();
  ctx.ellipse(14, 0, 36, 38, 0.1, 0, TAU);
  ctx.fill();
  // face (looking down-left)
  ctx.fillStyle = '#b78660';
  ctx.beginPath();
  ctx.moveTo(-28, -6);
  ctx.bezierCurveTo(-22, -28, 12, -32, 28, -12);
  ctx.bezierCurveTo(36, 10, 26, 34, 6, 38);
  ctx.bezierCurveTo(-16, 38, -32, 22, -34, 8);
  ctx.lineTo(-40, 2);
  ctx.quadraticCurveTo(-42, -4, -34, -4);
  ctx.closePath();
  ctx.fill();
  // hairline
  ctx.fillStyle = '#0d0b0c';
  ctx.beginPath();
  ctx.moveTo(-28, -8);
  ctx.bezierCurveTo(-18, -32, 16, -34, 32, -12);
  ctx.quadraticCurveTo(4, -22, -28, -8);
  ctx.fill();
  // closed eye, mouth
  ctx.strokeStyle = '#1d1310';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-22, 3);
  ctx.quadraticCurveTo(-14, 7, -7, 3);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-20, 22);
  ctx.quadraticCurveTo(-13, 24, -7, 21);
  ctx.stroke();
  ctx.restore();

  // child's head, tucked at mother's chest
  ctx.save();
  ctx.translate(-78 + pull, -142 + pull * 0.3 - hug * 2);
  ctx.rotate(0.15 + hug * 0.15);
  // hair
  ctx.fillStyle = '#0d0b0c';
  ctx.beginPath();
  ctx.arc(-4, -4, 34, 0, TAU);
  ctx.fill();
  // face
  ctx.fillStyle = '#c5966c';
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
  ctx.quadraticCurveTo(-16, -34, 16, -28);
  ctx.quadraticCurveTo(4, -18, -2, -12);
  ctx.quadraticCurveTo(-12, -16, -26, -10);
  ctx.fill();
  // closed eye, tiny mouth
  ctx.strokeStyle = '#241611';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(6, 2);
  ctx.quadraticCurveTo(12, 5, 17, 2);
  ctx.moveTo(8, 17);
  ctx.quadraticCurveTo(12, 18, 16, 16);
  ctx.stroke();
  ctx.restore();

  // mother's arm wrapping around the child (hug controls closure)
  ctx.strokeStyle = body;
  ctx.lineWidth = 36;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(10, -148);
  ctx.bezierCurveTo(-30, -150 - pull * 0.4, -64, -126 + hug * 8, -92 + pull, -104 - hug * 12);
  ctx.stroke();
  // hand
  ctx.fillStyle = '#b78660';
  ctx.beginPath();
  ctx.ellipse(-96 + pull, -102 - hug * 12, 16, 13, -0.4, 0, TAU);
  ctx.fill();
  // second arm (fainter, behind)
  ctx.strokeStyle = color2;
  ctx.lineWidth = 28;
  ctx.beginPath();
  ctx.moveTo(26, -152);
  ctx.bezierCurveTo(-16, -180, -72, -170, -102 + pull * 0.8, -140 + hug * 4);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(-106 + pull * 0.8, -138 + hug * 4, 14, 12, 0.2, 0, TAU);
  ctx.fillStyle = '#a67a58';
  ctx.fill();

  // warm rim light
  rimStroke(ctx, rim, rimAlpha, 4, () => {
    ctx.beginPath();
    ctx.moveTo(-108, -6);
    ctx.bezierCurveTo(-118, -50, -88, -96, -42, -134);
    ctx.moveTo(66, -214);
    ctx.bezierCurveTo(98, -196, 102, -120, 116, -54);
  });
  rimStroke(ctx, rim, rimAlpha * 0.8, 3, () => {
    ctx.beginPath();
    ctx.moveTo(-104, -156);
    ctx.bezierCurveTo(-125, -144, -134, -130, -134, -118);
  });
  ctx.restore();
}

/** Huang Rong, full body, origin at feet, height ≈ 290 * s. Faces left by default. */
export function huangRong(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  opts: FigureOpts & { branch?: boolean; flute?: boolean; hairFlow?: number } = {},
): void {
  const {
    color = '#dbe7dd',
    color2 = '#7da39c',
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
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  ctx.scale(s, s);
  ctx.globalAlpha *= alpha;

  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 72, 12, 0, 0, TAU);
  ctx.fill();

  // long hair behind, with golden ribbons
  ctx.fillStyle = '#121216';
  ctx.beginPath();
  ctx.moveTo(-4, -272);
  ctx.bezierCurveTo(30, -274, 44, -236, 48 + flow, -186);
  ctx.bezierCurveTo(54 + flow * 1.4, -140, 36 + flow, -90, 54 + flow * 1.8, -48);
  ctx.bezierCurveTo(24 + flow, -66, 14, -104, 16, -150);
  ctx.bezierCurveTo(16, -190, 4, -226, -14, -244);
  ctx.closePath();
  ctx.fill();
  // ribbon 1
  ctx.strokeStyle = rgba(C.goldPale, 0.92);
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(10, -252);
  ctx.bezierCurveTo(50, -252 + flow * 0.4, 76 + flow, -232, 114 + flow * 1.5, -244);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(10, -248);
  ctx.bezierCurveTo(48, -224 + flow * 0.3, 82 + flow, -212, 128 + flow * 1.6, -190);
  ctx.stroke();

  // long skirt, flowing
  const dress = ctx.createLinearGradient(-60, -210, 60, -10);
  dress.addColorStop(0, color);
  dress.addColorStop(0.58, color);
  dress.addColorStop(1, color2);
  ctx.fillStyle = dress;
  ctx.beginPath();
  ctx.moveTo(-30, -150);
  ctx.bezierCurveTo(-46, -110, -68 - flow * 0.5, -58, -62 - flow, -10);
  ctx.quadraticCurveTo(-34, 0, -18, -12);
  ctx.quadraticCurveTo(2, -2, 22, -15);
  ctx.quadraticCurveTo(48 + flow, -2, 82 + flow * 1.6, -14);
  ctx.bezierCurveTo(66 + flow, -68, 44, -116, 28, -152);
  ctx.closePath();
  ctx.fill();
  // skirt folds and translucency
  ctx.strokeStyle = 'rgba(53,93,92,0.34)';
  ctx.lineWidth = 2.5;
  [
    [-16, -134, -30 - flow * 0.5, -22],
    [4, -134, 2, -16],
    [22, -132, 48 + flow, -22],
  ].forEach(([ax, ay, bx, by]) => {
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.quadraticCurveTo((ax + bx) / 2, (ay + by) / 2, bx, by);
    ctx.stroke();
  });
  // hem
  ctx.strokeStyle = 'rgba(255,249,235,0.65)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-62 - flow, -12);
  ctx.quadraticCurveTo(-34, -1, -18, -13);
  ctx.quadraticCurveTo(2, -3, 22, -16);
  ctx.quadraticCurveTo(48 + flow, -3, 82 + flow * 1.6, -15);
  ctx.stroke();

  // inner darker skirt
  ctx.fillStyle = 'rgba(71,117,110,0.36)';
  ctx.beginPath();
  ctx.moveTo(-6, -142);
  ctx.quadraticCurveTo(-14, -70, -24, -8);
  ctx.lineTo(26, -10);
  ctx.quadraticCurveTo(16, -70, 20, -142);
  ctx.closePath();
  ctx.fill();

  // waist sash (gold)
  ctx.strokeStyle = C.gold;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-30, -154);
  ctx.quadraticCurveTo(0, -146, 31, -155);
  ctx.stroke();
  // sash ribbon tails
  ctx.strokeStyle = rgba(C.goldPale, 0.8);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(24, -150);
  ctx.bezierCurveTo(44 + flow * 0.4, -126, 40 + flow, -92, 62 + flow * 1.3, -78);
  ctx.stroke();

  // torso
  ctx.fillStyle = dress;
  ctx.beginPath();
  ctx.moveTo(-27, -226);
  ctx.quadraticCurveTo(0, -238, 29, -224);
  ctx.quadraticCurveTo(34, -194, 28, -152);
  ctx.lineTo(-28, -152);
  ctx.quadraticCurveTo(-36, -190, -27, -226);
  ctx.closePath();
  ctx.fill();
  // crossed neckline
  ctx.strokeStyle = 'rgba(255,249,236,0.72)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-16, -228);
  ctx.quadraticCurveTo(-4, -206, 9, -188);
  ctx.moveTo(12, -228);
  ctx.quadraticCurveTo(0, -206, -8, -192);
  ctx.stroke();

  // far sleeve
  ctx.fillStyle = color2;
  ctx.beginPath();
  ctx.moveTo(24, -220);
  ctx.bezierCurveTo(46, -204, 56, -170, 48 + flow * 0.4, -136);
  ctx.quadraticCurveTo(31, -142, 24, -164);
  ctx.quadraticCurveTo(28, -196, 18, -214);
  ctx.closePath();
  ctx.fill();

  // near arm/sleeve (left)
  ctx.fillStyle = dress;
  ctx.beginPath();
  ctx.moveTo(-25, -222);
  ctx.bezierCurveTo(-52, -214, -62, -186, -72 - flow * 0.3, -160);
  ctx.quadraticCurveTo(-51, -144, -30, -160);
  ctx.quadraticCurveTo(-22, -188, -10, -206);
  ctx.closePath();
  ctx.fill();
  // sleeve hem
  ctx.strokeStyle = 'rgba(255,247,233,0.7)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-72 - flow * 0.3, -160);
  ctx.quadraticCurveTo(-51, -144, -30, -160);
  ctx.stroke();
  // hand
  ctx.fillStyle = '#ecd3b8';
  ctx.beginPath();
  ctx.ellipse(-63 - flow * 0.2, -152, 10, 12, 0.3, 0, TAU);
  ctx.fill();

  // branch or flute
  if (branch) {
    ctx.save();
    ctx.translate(-66, -156);
    ctx.rotate(-0.85);
    ctx.strokeStyle = '#684431';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-40, -26, -96, -30);
    ctx.stroke();
    for (let i = 0; i < 9; i++) {
      const px = -12 - i * 10;
      const py = -8 - i * 2.6 + Math.sin(i * 1.6) * 7;
      glow(ctx, px, py, 18, C.peachLight, 0.45);
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * TAU + i;
        ctx.fillStyle = k % 2 ? C.peachLight : C.peach;
        ctx.beginPath();
        ctx.ellipse(px + Math.cos(a) * 6, py + Math.sin(a) * 6, 6, 4, a, 0, TAU);
        ctx.fill();
      }
    }
    ctx.restore();
  }
  if (flute) {
    ctx.save();
    ctx.translate(-66, -152);
    ctx.rotate(-0.55 - flow * 0.01);
    ctx.strokeStyle = '#6f8c73';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-26, 8);
    ctx.lineTo(132, -16);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(240,222,180,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-22, 8);
    ctx.lineTo(130, -14);
    ctx.stroke();
    ctx.restore();
  }

  // neck
  ctx.fillStyle = '#edcfb2';
  ctx.beginPath();
  ctx.roundRect(-10, -248, 21, 25, 7);
  ctx.fill();
  // back hair over shoulder
  ctx.fillStyle = '#111116';
  ctx.beginPath();
  ctx.moveTo(8, -258);
  ctx.bezierCurveTo(36, -250, 44, -216, 42 + flow * 0.5, -168);
  ctx.bezierCurveTo(32, -192, 22, -210, 8, -224);
  ctx.closePath();
  ctx.fill();

  // head (3/4 facing left)
  ctx.save();
  ctx.translate(-2, -262);
  ctx.fillStyle = '#121217';
  ctx.beginPath();
  ctx.ellipse(8, -2, 30, 32, -0.06, 0, TAU);
  ctx.fill();
  const skin = ctx.createLinearGradient(-26, -14, 22, 22);
  skin.addColorStop(0, '#f5deca');
  skin.addColorStop(1, '#d8b394');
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
  // fringe
  ctx.fillStyle = '#111116';
  ctx.beginPath();
  ctx.moveTo(-26, -9);
  ctx.bezierCurveTo(-22, -34, 12, -36, 26, -14);
  ctx.quadraticCurveTo(10, -24, -4, -21);
  ctx.quadraticCurveTo(-15, -18, -26, -9);
  ctx.fill();
  // golden hairband
  ctx.strokeStyle = C.goldBright;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-22, -24);
  ctx.quadraticCurveTo(2, -36, 25, -22);
  ctx.stroke();
  // eye / brow / mouth
  ctx.strokeStyle = '#2a1a15';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-20, -6);
  ctx.quadraticCurveTo(-14, -9, -8, -6);
  ctx.stroke();
  ctx.fillStyle = '#1a1312';
  ctx.beginPath();
  ctx.arc(-15, 1, 2.7, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#a05e57';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-20, 15);
  ctx.quadraticCurveTo(-13, 19, -7, 15);
  ctx.stroke();
  // blush
  ctx.fillStyle = 'rgba(230,140,125,0.28)';
  ctx.beginPath();
  ctx.ellipse(-10, 9, 11, 6, 0, 0, TAU);
  ctx.fill();
  // earring
  ctx.fillStyle = C.goldBright;
  ctx.beginPath();
  ctx.arc(18, 13, 3.2, 0, TAU);
  ctx.fill();
  ctx.restore();

  // turquoise/gold pendant at waist
  ctx.fillStyle = C.goldBright;
  ctx.beginPath();
  ctx.arc(2, -150, 5, 0, TAU);
  ctx.fill();

  // rim light
  rimStroke(ctx, rim, rimAlpha, 3, () => {
    ctx.beginPath();
    ctx.moveTo(-24, -224);
    ctx.bezierCurveTo(-50, -214, -62, -186, -70, -162);
    ctx.moveTo(-30, -150);
    ctx.bezierCurveTo(-46, -110, -68 - flow * 0.5, -58, -62 - flow, -12);
    ctx.moveTo(-2, -294);
    ctx.arc(-2, -262, 29, -2.3, -0.7);
  });
  ctx.restore();
}

/** Yang Kang, full body in golden princely robes. Origin at feet, height ≈ 315 * s. Faces left. */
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
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  ctx.scale(s, s);
  ctx.globalAlpha *= alpha;

  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(4, 3, 86, 14, 0, 0, TAU);
  ctx.fill();

  // floor-length gold robe
  const robe = ctx.createLinearGradient(-70, -300, 80, 0);
  robe.addColorStop(0, color);
  robe.addColorStop(0.45, color);
  robe.addColorStop(1, color2);
  ctx.fillStyle = robe;
  ctx.beginPath();
  ctx.moveTo(-52, -164);
  ctx.bezierCurveTo(-74, -114, -98 - flow, -54, -92 - flow, -6);
  ctx.quadraticCurveTo(-56, 6, -32, -8);
  ctx.quadraticCurveTo(0, 8, 30, -8);
  ctx.quadraticCurveTo(64, 6, 100 + flow, -6);
  ctx.bezierCurveTo(86, -66, 62, -120, 44, -164);
  ctx.closePath();
  ctx.fill();
  // outer coat overlay (darker red/gold)
  ctx.fillStyle = 'rgba(107,26,25,0.52)';
  ctx.beginPath();
  ctx.moveTo(-42, -164);
  ctx.quadraticCurveTo(-68, -106, -72 - flow, -30);
  ctx.quadraticCurveTo(-32, -26, -18, -42);
  ctx.quadraticCurveTo(-22, -100, -10, -158);
  ctx.closePath();
  ctx.fill();
  // trim stripes
  ctx.strokeStyle = rgba(C.goldPale, 0.6);
  ctx.lineWidth = 4;
  [
    [-60, -142, -80 - flow * 0.7, -20],
    [10, -152, 18, -20],
    [40, -150, 72 + flow * 0.7, -20],
  ].forEach(([ax, ay, bx, by]) => {
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.quadraticCurveTo((ax + bx) / 2 + 8, (ay + by) / 2, bx, by);
    ctx.stroke();
  });
  // hem embroidery
  ctx.strokeStyle = rgba(C.goldPale, 0.7);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-92 - flow, -10);
  ctx.quadraticCurveTo(-56, 1, -32, -12);
  ctx.quadraticCurveTo(0, 3, 30, -12);
  ctx.quadraticCurveTo(64, 1, 100 + flow, -10);
  ctx.stroke();

  // torso
  ctx.fillStyle = robe;
  ctx.beginPath();
  ctx.moveTo(-48, -250);
  ctx.quadraticCurveTo(0, -270, 48, -248);
  ctx.quadraticCurveTo(56, -210, 43, -160);
  ctx.lineTo(-43, -160);
  ctx.quadraticCurveTo(-58, -208, -48, -250);
  ctx.closePath();
  ctx.fill();
  // inner crimson collar and gold crossing
  ctx.fillStyle = C.crimson;
  ctx.beginPath();
  ctx.moveTo(-22, -254);
  ctx.lineTo(4, -212);
  ctx.lineTo(26, -252);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = C.goldPale;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-36, -252);
  ctx.quadraticCurveTo(-16, -222, 12, -190);
  ctx.lineTo(-10, -160);
  ctx.moveTo(32, -250);
  ctx.quadraticCurveTo(12, -222, -4, -194);
  ctx.stroke();
  // wide belt + jade
  ctx.fillStyle = '#5d1c19';
  ctx.fillRect(-48, -170, 94, 16);
  ctx.fillStyle = C.goldBright;
  ctx.fillRect(-46, -168, 90, 5);
  ctx.beginPath();
  ctx.arc(0, -162, 10, 0, TAU);
  ctx.fillStyle = '#8bc3b2';
  ctx.fill();
  ctx.strokeStyle = C.goldBright;
  ctx.lineWidth = 3;
  ctx.stroke();

  // far sleeve
  ctx.fillStyle = color2;
  ctx.beginPath();
  ctx.moveTo(38, -242);
  ctx.bezierCurveTo(72, -224, 92, -188, 86 + flow, -146);
  ctx.quadraticCurveTo(58, -140, 38, -164);
  ctx.quadraticCurveTo(46, -198, 28, -226);
  ctx.closePath();
  ctx.fill();
  // near sleeve (big, draped)
  ctx.fillStyle = robe;
  ctx.beginPath();
  ctx.moveTo(-44, -244);
  ctx.bezierCurveTo(-74, -232, -92, -204, -88 - flow * 0.4, -166);
  ctx.quadraticCurveTo(-68, -146, -42, -156);
  ctx.quadraticCurveTo(-38, -190, -22, -212);
  ctx.quadraticCurveTo(-28, -234, -44, -244);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = rgba(C.goldPale, 0.64);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-88 - flow * 0.4, -166);
  ctx.quadraticCurveTo(-68, -148, -44, -158);
  ctx.stroke();
  // hand
  ctx.fillStyle = '#e5c6a7';
  ctx.beginPath();
  ctx.ellipse(-72, -164, 11, 13, 0.3, 0, TAU);
  ctx.fill();

  if (fan && !empty) {
    // folding fan
    ctx.save();
    ctx.translate(-74, -168);
    ctx.rotate(-0.55);
    ctx.fillStyle = '#f3e6ca';
    ctx.strokeStyle = C.goldDark;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-46, -76);
    ctx.quadraticCurveTo(-8, -98, 34, -82);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(122,70,23,0.5)';
    ctx.lineWidth = 1.6;
    for (let i = 1; i < 7; i++) {
      const a = -0.8 - i * 0.15;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(Math.PI + a) * 96, Math.sin(Math.PI + a) * 96);
      ctx.stroke();
    }
    ctx.fillStyle = C.vermilion;
    ctx.beginPath();
    ctx.arc(-10, -62, 6, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  // neck & head
  ctx.fillStyle = '#e2c2a2';
  ctx.beginPath();
  ctx.roundRect(-13, -274, 27, 30, 8);
  ctx.fill();
  ctx.save();
  ctx.translate(0, -292);
  // hair
  ctx.fillStyle = '#0e0d10';
  ctx.beginPath();
  ctx.ellipse(0, -2, 27, 30, -0.06, 0, TAU);
  ctx.fill();
  // face
  const skin = ctx.createLinearGradient(-26, -14, 22, 22);
  skin.addColorStop(0, '#f4dfc8');
  skin.addColorStop(1, '#cba783');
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
  // hairline
  ctx.fillStyle = '#0e0d10';
  ctx.beginPath();
  ctx.moveTo(-25, -9);
  ctx.bezierCurveTo(-20, -32, 12, -34, 25, -13);
  ctx.quadraticCurveTo(8, -22, -4, -20);
  ctx.quadraticCurveTo(-15, -17, -25, -9);
  ctx.fill();
  // eyes (slightly narrow, clever)
  ctx.strokeStyle = '#1b1310';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-19, -4);
  ctx.quadraticCurveTo(-12, -8, -6, -4);
  ctx.moveTo(7, -4);
  ctx.quadraticCurveTo(13, -8, 19, -4);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-12, 1, 2.4, 0, TAU);
  ctx.arc(13, 1, 2.2, 0, TAU);
  ctx.fillStyle = '#191210';
  ctx.fill();
  // brow
  ctx.strokeStyle = '#1c1410';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(-21, -12);
  ctx.quadraticCurveTo(-14, -16, -6, -12);
  ctx.moveTo(6, -12);
  ctx.quadraticCurveTo(13, -16, 21, -11);
  ctx.stroke();
  // mouth smirk
  ctx.strokeStyle = '#8f4a42';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-18, 15);
  ctx.quadraticCurveTo(-10, 19, -4, 14);
  ctx.stroke();
  ctx.restore();

  // crown / hair ornament
  if (crown) {
    ctx.save();
    ctx.translate(0, -330);
    ctx.fillStyle = C.gold;
    ctx.beginPath();
    ctx.moveTo(-24, 8);
    ctx.lineTo(-18, -18);
    ctx.lineTo(-8, -4);
    ctx.lineTo(0, -25);
    ctx.lineTo(8, -4);
    ctx.lineTo(18, -18);
    ctx.lineTo(24, 8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = rgba(C.goldPale, 0.8);
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = C.vermilion;
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  // rim light
  rimStroke(ctx, rim, rimAlpha, 3, () => {
    ctx.beginPath();
    ctx.moveTo(-44, -244);
    ctx.bezierCurveTo(-74, -232, -92, -204, -88, -164);
    ctx.moveTo(-50, -162);
    ctx.bezierCurveTo(-74, -114, -98 - flow, -54, -92 - flow, -8);
    ctx.moveTo(24, -310);
    ctx.quadraticCurveTo(0, -324, -24, -312);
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
export function yinZhiping(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  opts: FigureOpts & { sword?: boolean; tilt?: number } = {},
): void {
  const {
    color = '#dfe6e3',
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

  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 3, 76, 13, 0, 0, TAU);
  ctx.fill();

  // sword on back
  if (sword) {
    ctx.save();
    ctx.translate(28, -210);
    ctx.rotate(0.55);
    ctx.strokeStyle = '#c7d5db';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.lineTo(-26, -124);
    ctx.stroke();
    ctx.strokeStyle = C.goldDark;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.lineTo(10, -28);
    ctx.stroke();
    ctx.strokeStyle = '#b9372c';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-4, 10);
    ctx.quadraticCurveTo(8, 34, -8 + flow, 54);
    ctx.stroke();
    ctx.restore();
  }

  // robe skirt (white-blue)
  const robe = ctx.createLinearGradient(-60, -210, 70, 0);
  robe.addColorStop(0, color);
  robe.addColorStop(0.48, color);
  robe.addColorStop(1, color2);
  ctx.fillStyle = robe;
  ctx.beginPath();
  ctx.moveTo(-38, -164);
  ctx.bezierCurveTo(-58, -114, -76 - flow, -52, -74 - flow, -8);
  ctx.quadraticCurveTo(-40, 2, -20, -12);
  ctx.quadraticCurveTo(2, 0, 24, -12);
  ctx.quadraticCurveTo(50, 2, 80 + flow, -10);
  ctx.bezierCurveTo(64, -64, 46, -118, 38, -164);
  ctx.closePath();
  ctx.fill();
  // blue-gray hem band
  ctx.fillStyle = 'rgba(68,95,116,0.5)';
  ctx.beginPath();
  ctx.moveTo(-74 - flow, -20);
  ctx.quadraticCurveTo(-40, -8, -20, -24);
  ctx.quadraticCurveTo(2, -10, 24, -24);
  ctx.quadraticCurveTo(50, -8, 80 + flow, -22);
  ctx.lineTo(80 + flow, -8);
  ctx.quadraticCurveTo(50, 2, 24, -12);
  ctx.quadraticCurveTo(2, 0, -20, -12);
  ctx.quadraticCurveTo(-40, 2, -74 - flow, -6);
  ctx.closePath();
  ctx.fill();
  // folds
  ctx.strokeStyle = 'rgba(52,82,102,0.34)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-18, -146);
  ctx.quadraticCurveTo(-30, -80, -42 - flow * 0.5, -24);
  ctx.moveTo(4, -148);
  ctx.lineTo(2, -22);
  ctx.moveTo(24, -148);
  ctx.quadraticCurveTo(40, -86, 52 + flow * 0.5, -26);
  ctx.stroke();

  // torso
  ctx.fillStyle = robe;
  ctx.beginPath();
  ctx.moveTo(-42, -244);
  ctx.quadraticCurveTo(0, -262, 42, -242);
  ctx.quadraticCurveTo(48, -206, 38, -160);
  ctx.lineTo(-38, -160);
  ctx.quadraticCurveTo(-52, -206, -42, -244);
  ctx.closePath();
  ctx.fill();
  // collar trim (dark blue crossing)
  ctx.strokeStyle = '#3f5e76';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-24, -248);
  ctx.quadraticCurveTo(-10, -220, 12, -190);
  ctx.lineTo(-8, -160);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-18, -248);
  ctx.quadraticCurveTo(-4, -220, 18, -190);
  ctx.stroke();
  // sash
  ctx.strokeStyle = '#486b84';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(-40, -172);
  ctx.quadraticCurveTo(0, -164, 40, -172);
  ctx.stroke();
  ctx.strokeStyle = rgba(C.goldPale, 0.8);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-38, -172);
  ctx.quadraticCurveTo(0, -165, 38, -172);
  ctx.stroke();

  // big Taoist sleeves (both arms folded in front, hidden hands)
  ctx.fillStyle = color2;
  ctx.beginPath();
  ctx.moveTo(-40, -240);
  ctx.bezierCurveTo(-72, -226, -86, -196, -82, -164);
  ctx.quadraticCurveTo(-58, -142, -26, -154);
  ctx.quadraticCurveTo(-26, -190, -16, -216);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-40, -238);
  ctx.bezierCurveTo(-68, -224, -82, -198, -78, -168);
  ctx.quadraticCurveTo(-54, -148, -24, -158);
  ctx.quadraticCurveTo(-26, -194, -18, -218);
  ctx.closePath();
  ctx.fill();
  // second sleeve crossing
  ctx.fillStyle = 'rgba(210,224,230,0.92)';
  ctx.beginPath();
  ctx.moveTo(36, -236);
  ctx.bezierCurveTo(20, -210, -24, -186, -68, -180);
  ctx.quadraticCurveTo(-58, -154, -22, -158);
  ctx.quadraticCurveTo(18, -170, 38, -200);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(56,88,110,0.42)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-62, -180);
  ctx.quadraticCurveTo(-44, -164, -22, -160);
  ctx.stroke();

  // neck & head
  ctx.fillStyle = '#e9cdb2';
  ctx.beginPath();
  ctx.roundRect(-12, -270, 25, 28, 8);
  ctx.fill();
  // head group (all features local to the head centre)
  ctx.save();
  ctx.translate(0, -286);
  // hair mass + bun + hairpin
  ctx.fillStyle = '#0f1014';
  ctx.beginPath();
  ctx.ellipse(0, -2, 27, 30, -0.05, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(2, -36, 16, 14, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#d8c08b';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-19, -38);
  ctx.lineTo(24, -32);
  ctx.stroke();
  // face
  const skin = ctx.createLinearGradient(-25, -14, 22, 24);
  skin.addColorStop(0, '#f1ddc8');
  skin.addColorStop(1, '#c8a685');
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
  // hairline
  ctx.fillStyle = '#0f1014';
  ctx.beginPath();
  ctx.moveTo(-25, -9);
  ctx.bezierCurveTo(-20, -31, 12, -34, 25, -13);
  ctx.quadraticCurveTo(8, -22, -4, -20);
  ctx.quadraticCurveTo(-15, -17, -25, -9);
  ctx.fill();
  // eyes/brow/mouth (serene)
  ctx.strokeStyle = '#261b17';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-21, -12);
  ctx.quadraticCurveTo(-13, -16, -5, -12);
  ctx.moveTo(6, -12);
  ctx.quadraticCurveTo(14, -16, 21, -11);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-19, -4);
  ctx.quadraticCurveTo(-13, -8, -6, -4);
  ctx.moveTo(7, -4);
  ctx.quadraticCurveTo(13, -8, 19, -4);
  ctx.stroke();
  ctx.fillStyle = '#1a1412';
  ctx.beginPath();
  ctx.arc(-12, 0.5, 2.3, 0, TAU);
  ctx.arc(13, 0.5, 2.1, 0, TAU);
  ctx.fill();
  // nose hint
  ctx.strokeStyle = 'rgba(110,74,52,0.55)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-28, 4);
  ctx.lineTo(-31, 9);
  ctx.quadraticCurveTo(-28, 12, -24, 10);
  ctx.stroke();
  ctx.strokeStyle = '#8f5248';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-17, 16);
  ctx.quadraticCurveTo(-10, 18, -4, 15);
  ctx.stroke();
  ctx.restore();

  // rim light
  rimStroke(ctx, rim, rimAlpha, 3, () => {
    ctx.beginPath();
    ctx.moveTo(-40, -240);
    ctx.bezierCurveTo(-68, -224, -82, -198, -78, -168);
    ctx.moveTo(-38, -162);
    ctx.bezierCurveTo(-58, -114, -76 - flow, -52, -74 - flow, -10);
    ctx.moveTo(-20, -306);
    ctx.arc(0, -284, 26, -2.4, -0.7);
  });
  ctx.restore();
}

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
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  ctx.scale(s, s);
  ctx.globalAlpha *= alpha;
  ctx.rotate(tilt);

  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.24)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 74, 13, 0, 0, TAU);
  ctx.fill();

  // squatting bundle body
  const body = ctx.createLinearGradient(-50, -120, 56, 0);
  body.addColorStop(0, '#676054');
  body.addColorStop(0.5, color);
  body.addColorStop(1, '#221e1a');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-64, 0);
  ctx.bezierCurveTo(-76, -38, -58, -92, -24, -112);
  ctx.bezierCurveTo(4, -126, 38, -110, 52, -78);
  ctx.bezierCurveTo(68, -44, 66, -12, 58, 0);
  ctx.closePath();
  ctx.fill();
  // patched knees
  ctx.fillStyle = 'rgba(206,186,150,0.22)';
  ctx.beginPath();
  ctx.roundRect(-44, -56, 38, 30, 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(20,15,11,0.42)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-20, -100);
  ctx.quadraticCurveTo(8, -70, 18, -14);
  ctx.moveTo(20, -98);
  ctx.quadraticCurveTo(40, -64, 42, -14);
  ctx.stroke();

  // folded legs / feet
  ctx.fillStyle = '#2e2821';
  ctx.beginPath();
  ctx.ellipse(-38, -8, 34, 13, -0.08, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(34, -7, 30, 12, 0.1, 0, TAU);
  ctx.fill();

  // small arm reaching forward (to the right, toward whoever offers food)
  ctx.strokeStyle = color;
  ctx.lineWidth = 20;
  ctx.lineCap = 'round';
  const handX = 42 + reach * 54;
  const handY = -62 - reach * 8;
  ctx.beginPath();
  ctx.moveTo(18, -84);
  ctx.quadraticCurveTo(34, -80, handX, handY);
  ctx.stroke();
  ctx.fillStyle = '#e2bd9e';
  ctx.beginPath();
  ctx.ellipse(handX + 4, handY - 2, 11, 9, 0.2, 0, TAU);
  ctx.fill();

  // head, messy hair, facing right
  ctx.save();
  ctx.translate(8, -126);
  ctx.rotate(0.06);
  ctx.fillStyle = '#161310';
  ctx.beginPath();
  ctx.ellipse(-6, -2, 31, 33, 0.08, 0, TAU);
  ctx.fill();
  // messy tufts
  ctx.beginPath();
  ctx.moveTo(-32, -24);
  ctx.quadraticCurveTo(-46, -18, -40, -4);
  ctx.quadraticCurveTo(-48, 8, -34, 14);
  ctx.fill();
  // face
  const skin = ctx.createLinearGradient(-6, -18, 28, 20);
  skin.addColorStop(0, '#e7c6a8');
  skin.addColorStop(1, '#c59a77');
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.moveTo(4, -24);
  ctx.bezierCurveTo(22, -24, 33, -9, 31, 9);
  ctx.bezierCurveTo(29, 24, 15, 32, 1, 27);
  ctx.bezierCurveTo(-12, 22, -20, 8, -18, -7);
  ctx.closePath();
  ctx.fill();
  // fringe
  ctx.fillStyle = '#161310';
  ctx.beginPath();
  ctx.moveTo(-22, -4);
  ctx.bezierCurveTo(-20, -28, 14, -36, 30, -18);
  ctx.quadraticCurveTo(14, -22, 6, -16);
  ctx.quadraticCurveTo(0, -4, -8, -4);
  ctx.lineTo(-12, 2);
  ctx.closePath();
  ctx.fill();
  // bright clever eyes
  ctx.fillStyle = '#f7f2e8';
  ctx.beginPath();
  ctx.ellipse(15, -3, 8, 5, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#1c1410';
  ctx.beginPath();
  ctx.arc(17, -3, 3.8, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#f7f2e8';
  ctx.beginPath();
  ctx.arc(18.2, -4.2, 1.1, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#2a1a14';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(7, -9);
  ctx.quadraticCurveTo(15, -13, 23, -9);
  ctx.stroke();
  ctx.strokeStyle = '#94574d';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(9, 14);
  ctx.quadraticCurveTo(15, 17, 21, 13);
  ctx.stroke();
  // blush / dirt
  ctx.fillStyle = 'rgba(105,72,48,0.2)';
  ctx.beginPath();
  ctx.ellipse(6, 8, 10, 5, -0.1, 0, TAU);
  ctx.fill();
  ctx.restore();

  // rim
  ctx.strokeStyle = rgba(rim, 0.5);
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-62, -18);
  ctx.bezierCurveTo(-70, -42, -54, -88, -24, -110);
  ctx.stroke();
  ctx.restore();
}

/** Bow and optional arrow, drawn around (x,y). Height ≈ 200 * s. Angle in radians. */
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
  // limbs recurve: bow faces right, string on left
  const limb = (sign: number) => {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(30, 14, 30, 72, 8, 100);
    ctx.bezierCurveTo(22, 112, 18, 134, 0, 142);
    ctx.stroke();
  };
  ctx.strokeStyle = wood;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // upper and lower limbs mirrored
  ctx.save();
  ctx.scale(1, 1);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(34, -14, 36, -72, 12, -102);
  ctx.bezierCurveTo(28, -112, 24, -136, 2, -146);
  ctx.stroke();
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(34, 14, 36, 72, 12, 102);
  ctx.bezierCurveTo(28, 112, 24, 136, 2, 146);
  ctx.stroke();
  // grip
  ctx.strokeStyle = '#3a2414';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(-11, -14);
  ctx.lineTo(-11, 14);
  ctx.stroke();
  ctx.fillStyle = rgba(C.goldBright, 0.68);
  ctx.fillRect(-15, -4, 8, 8);
  // string: nock point pulled back by `draw` (draw 0 = slack center x=-2? draw 1 = taut pulled to x=-draw*64)
  const tipTopX = 2;
  const tipTopY = -146;
  const tipBotX = 2;
  const tipBotY = 146;
  const nockX = -4 - draw * 58;
  ctx.strokeStyle = rgba(stringColor, stringAlpha);
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(tipTopX, tipTopY);
  ctx.lineTo(nockX, 0);
  ctx.lineTo(tipBotX, tipBotY);
  ctx.stroke();
  if (arrow) {
    ctx.strokeStyle = arrowColor;
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(nockX, 0);
    ctx.lineTo(136, 0);
    ctx.stroke();
    // arrowhead
    ctx.fillStyle = arrowColor;
    ctx.beginPath();
    ctx.moveTo(152, 0);
    ctx.lineTo(128, -10);
    ctx.lineTo(133, 0);
    ctx.lineTo(128, 10);
    ctx.closePath();
    ctx.fill();
    // fletching
    ctx.strokeStyle = 'rgba(180,55,42,0.9)';
    ctx.lineWidth = 4;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(nockX + 6 + i * 9, 0);
      ctx.lineTo(nockX + 18 + i * 9, -9);
      ctx.moveTo(nockX + 6 + i * 9, 0);
      ctx.lineTo(nockX + 18 + i * 9, 9);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/** galloping red horse with rider silhouette (Guo Jing on Xiao Hong Ma). Origin at ground center. */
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
  const { rider = true, color = '#7a2d22', rim = C.goldBright, alpha = 1, flip = false, phase = 0, bundle = true } = opts;
  const gallop = t * 9 + phase;
  const bob = Math.sin(gallop * 0.5) * 12;
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  ctx.scale(s, s);
  ctx.globalAlpha *= alpha;

  // speed dust cloud (painted by caller perhaps); shadow
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 8, 170, 20, 0, 0, TAU);
  ctx.fill();

  ctx.translate(0, bob);
  // body gradient
  const bodyG = ctx.createLinearGradient(-120, -220, 100, -100);
  bodyG.addColorStop(0, color);
  bodyG.addColorStop(1, '#3c1711');

  // tail
  const tailSw = Math.sin(gallop * 0.8) * 22;
  ctx.strokeStyle = '#2f120f';
  ctx.lineWidth = 16;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(98, -166);
  ctx.bezierCurveTo(150, -202 + tailSw * 0.4, 176, -162 + tailSw, 200, -132 + tailSw * 1.3);
  ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(102, -168);
  ctx.bezierCurveTo(144, -192 + tailSw * 0.3, 174, -160 + tailSw, 194, -136 + tailSw * 1.2);
  ctx.stroke();

  // legs (4, animated)
  const legs: Array<[number, number, number, number, number]> = [
    [62, -118, 1, 0, 0], // hind near
    [42, -122, 0.8, 1.5, 20], // hind far
    [-72, -126, 1, 0.8, -24], // front near
    [-88, -128, 0.85, 2.3, -30], // front far
  ];
  for (const [lx, ly, w, ph, reach] of legs) {
    const sw = Math.sin(gallop + ph * 2) * 30;
    const sw2 = Math.cos(gallop + ph * 2) * 22;
    ctx.strokeStyle = lx > 0 ? '#4d1b14' : '#5a2118';
    ctx.lineWidth = 18 * w;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    // upper segment
    const kneeX = lx + reach + sw * 0.7;
    const kneeY = ly + 58;
    ctx.quadraticCurveTo(kneeX, kneeY - 10, kneeX, kneeY);
    ctx.stroke();
    ctx.lineWidth = 11 * w;
    ctx.beginPath();
    ctx.moveTo(kneeX, kneeY);
    ctx.quadraticCurveTo(kneeX + sw * 0.3, kneeY + 34, kneeX + sw * 1.2 + sw2 * 0.4, kneeY + 62);
    ctx.stroke();
    // hoof
    ctx.fillStyle = '#1a1110';
    ctx.beginPath();
    ctx.ellipse(kneeX + sw * 1.2 + sw2 * 0.4, kneeY + 64, 12 * w, 7 * w, 0.2, 0, TAU);
    ctx.fill();
  }

  // body
  ctx.fillStyle = bodyG;
  ctx.beginPath();
  ctx.moveTo(-122, -172);
  ctx.bezierCurveTo(-74, -212, 42, -214, 96, -172);
  ctx.bezierCurveTo(118, -152, 108, -116, 80, -104);
  ctx.bezierCurveTo(28, -86, -62, -82, -106, -110);
  ctx.bezierCurveTo(-134, -130, -140, -154, -122, -172);
  ctx.closePath();
  ctx.fill();

  // neck and head
  ctx.beginPath();
  ctx.moveTo(-74, -180);
  ctx.bezierCurveTo(-102, -222, -132, -248, -154, -252);
  ctx.bezierCurveTo(-186, -256, -206, -238, -212, -216);
  ctx.bezierCurveTo(-196, -206, -178, -208, -164, -214);
  ctx.bezierCurveTo(-144, -198, -132, -168, -132, -140);
  ctx.closePath();
  ctx.fill();
  // ear
  ctx.beginPath();
  ctx.moveTo(-168, -248);
  ctx.lineTo(-178, -282);
  ctx.lineTo(-150, -258);
  ctx.closePath();
  ctx.fill();
  // mane
  const mane = Math.sin(gallop * 0.9) * 9;
  ctx.strokeStyle = '#2c100d';
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const p = i / 4;
    const mx = lerp(-122, -92, p);
    const my = lerp(-238, -194, p);
    ctx.beginPath();
    ctx.moveTo(mx, my);
    ctx.quadraticCurveTo(mx + 36 + mane, my - 16 + i * 4, mx + 66 + mane * 1.4, my - 4 + i * 9);
    ctx.stroke();
  }
  // eye
  ctx.fillStyle = '#f6e3c0';
  ctx.beginPath();
  ctx.arc(-178, -234, 3.6, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#1d100d';
  ctx.beginPath();
  ctx.arc(-179, -234, 1.8, 0, TAU);
  ctx.fill();

  // saddle cloth
  ctx.fillStyle = '#1e2f3d';
  ctx.beginPath();
  ctx.moveTo(-58, -202);
  ctx.quadraticCurveTo(-14, -216, 28, -204);
  ctx.lineTo(36, -144);
  ctx.quadraticCurveTo(-6, -128, -50, -146);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = rgba(C.goldBright, 0.65);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-46, -146);
  ctx.quadraticCurveTo(-6, -130, 32, -144);
  ctx.stroke();

  // rider
  if (rider) {
    ctx.save();
    ctx.translate(-18, -206);
    ctx.rotate(0.06 + Math.sin(gallop * 0.5) * 0.02);
    // cloak streaming right
    const fl = Math.sin(gallop * 0.8) * 14;
    ctx.fillStyle = '#1b2a38';
    ctx.beginPath();
    ctx.moveTo(6, -92);
    ctx.bezierCurveTo(42, -102, 92, -94 + fl * 0.4, 138, -68 + fl);
    ctx.bezierCurveTo(106, -52 + fl * 0.7, 92, -28 + fl * 0.5, 86, -4 + fl * 0.4);
    ctx.bezierCurveTo(60, -34, 36, -44, 12, -42);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = rgba(rim, 0.45);
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(12, -94);
    ctx.bezierCurveTo(50, -102, 94, -92 + fl * 0.4, 136, -68 + fl);
    ctx.stroke();
    // torso / robe
    ctx.fillStyle = '#223344';
    ctx.beginPath();
    ctx.moveTo(-18, -4);
    ctx.quadraticCurveTo(-26, -58, -12, -92);
    ctx.quadraticCurveTo(4, -100, 20, -86);
    ctx.quadraticCurveTo(24, -48, 30, -10);
    ctx.closePath();
    ctx.fill();
    // leg
    ctx.strokeStyle = '#121a24';
    ctx.lineWidth = 20;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(6, -10);
    ctx.quadraticCurveTo(28, 4, 22, 32);
    ctx.stroke();
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(22, 32);
    ctx.lineTo(22, 62);
    ctx.stroke();
    // arm holding reins / bow
    ctx.strokeStyle = '#223344';
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.moveTo(-6, -72);
    ctx.quadraticCurveTo(-32, -58, -48, -42);
    ctx.stroke();
    // bundle
    if (bundle) {
      ctx.fillStyle = '#6f533a';
      ctx.beginPath();
      ctx.roundRect(-36, -86, 34, 46, 10);
      ctx.fill();
      ctx.strokeStyle = 'rgba(25,16,10,0.5)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-32, -68);
      ctx.lineTo(-4, -62);
      ctx.stroke();
    }
    // head
    ctx.fillStyle = '#bf9068';
    ctx.beginPath();
    ctx.ellipse(-10, -112, 16, 18, -0.08, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#101012';
    ctx.beginPath();
    ctx.arc(-6, -118, 17, Math.PI * 0.95, Math.PI * 2.05);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-2, -132, 8, 7, 0, 0, TAU);
    ctx.fill();
    // face lines
    ctx.strokeStyle = '#2a1b14';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-22, -111);
    ctx.lineTo(-15, -110);
    ctx.stroke();
    // rim
    ctx.strokeStyle = rgba(rim, 0.6);
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(-10, -112, 16, Math.PI, Math.PI * 1.35);
    ctx.stroke();
    ctx.restore();
  }

  // rim light along horse back
  ctx.strokeStyle = rgba(rim, 0.42);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-118, -174);
  ctx.bezierCurveTo(-72, -210, 42, -212, 94, -174);
  ctx.moveTo(-164, -252);
  ctx.bezierCurveTo(-130, -250, -102, -222, -76, -182);
  ctx.stroke();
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
