import type { Frame } from '../engine/frame';
import { clamp, ease, lerp, rand, rgba, smoothstep, TAU, envelope, prog } from '../engine/util';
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
  dunes,
  eagle,
  inkBlob,
  inkSplatter,
  brushStroke,
  flame,
  ripples,
  cloudBand,
  fillAll,
  feather,
  rays,
  inkMountains,
  windLines,
  tracked,
} from '../art/common';
import { guoJing, motherAndChild, horseAndRider, farBirds } from '../art/figures';

// ---------------------------------------------------------------------------
// P1: daylight desert, child on the dune
// ---------------------------------------------------------------------------
function desertDay(ctx: CanvasRenderingContext2D, t: number, alpha: number): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  fullGradient(ctx, [
    [0, '#173f68'],
    [0.3, '#3f7ca7'],
    [0.55, '#9bc1d2'],
    [0.7, '#f1cf9e'],
    [0.76, '#d9aa70'],
    [1, '#9b6e43'],
  ]);
  // sun
  const sunX = 520;
  const sunY = 330;
  glow(ctx, sunX, sunY, 420, '#ffe2a6', 0.55);
  ctx.fillStyle = 'rgba(255,244,214,0.94)';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 72, 0, TAU);
  ctx.fill();
  rays(ctx, sunX, sunY, 620, 16, '#ffe8b8', 0.22, t, 0.015, 3, 0.34);
  // halo rings (旷野之晕)
  const haloP = smoothstep(26.0, 27.0, t) * (1 - smoothstep(28.0, 28.3, t));
  if (haloP > 0.01) {
    ctx.save();
    ctx.globalAlpha *= haloP;
    for (let k = 0; k < 4; k++) {
      const rr = 140 + k * 72 + Math.sin(t * 1.1 + k) * 10;
      ctx.strokeStyle = rgba('#fff1ce', 0.32 - k * 0.065);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(sunX, sunY, rr * 1.26, rr, -0.18, 0, TAU);
      ctx.stroke();
    }
    ctx.restore();
  }
  // high clouds
  cloudBand(ctx, 780, 250, 620, 100, '#f4ead6', 0.24, 3);
  cloudBand(ctx, 1280, 370, 520, 86, '#f4ead6', 0.18, 9);
  cloudBand(ctx, 130, 480, 410, 72, '#f4ead6', 0.16, 13);
  // far mountains
  inkMountains(ctx, {
    baseY: 660,
    x0: -40,
    x1: 1960,
    layers: [
      { height: 190, color: 'rgba(104,125,134,0.52)', roughness: 0.8, peaks: 5, seed: 31 },
      { height: 105, color: 'rgba(131,114,92,0.5)', roughness: 0.7, peaks: 4, seed: 43 },
    ],
  });
  // far birds
  farBirds(ctx, t, 1380, 330, 1.1, 5, 'rgba(40,60,78,0.42)');
  // dunes
  dunes(ctx, [
    {
      y: 706,
      amp: 36,
      freq: 0.0023,
      phase: 0.8,
      color: linear(ctx, 0, 640, 0, 860, [
        [0, '#e2bc83'],
        [1, '#c4935d'],
      ]),
    },
    {
      y: 768,
      amp: 46,
      freq: 0.0029,
      phase: 2.3,
      color: linear(ctx, 0, 700, 0, 940, [
        [0, '#d1a26a'],
        [1, '#af7d4c'],
      ]),
    },
    {
      y: 856,
      amp: 58,
      freq: 0.002,
      phase: 0.2,
      color: linear(ctx, 0, 800, 0, 1080, [
        [0, '#b78453'],
        [0.5, '#8f623e'],
        [1, '#553922'],
      ]),
    },
    {
      y: 976,
      amp: 50,
      freq: 0.0026,
      phase: 1.5,
      color: linear(ctx, 0, 930, 0, 1080, [
        [0, '#765033'],
        [1, '#332217'],
      ]),
    },
  ]);
  // sunlit sand highlights
  ctx.save();
  ctx.strokeStyle = 'rgba(255,224,176,0.3)';
  ctx.lineWidth = 2.4;
  ctx.globalAlpha *= smoothstep(25.0, 26.0, t);
  for (let k = 0; k < 3; k++) {
    ctx.beginPath();
    for (let x = 0; x <= 1920; x += 26) {
      const y = 856 + Math.sin(x * 0.002 + 0.2) * 58 + Math.sin(x * 0.0054 + 0.36) * 16 + Math.sin(x * 0.0009 + 0.12) * 29 - 52 - k * 9;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();

  // wind-blown sand
  ctx.save();
  for (let i = 0; i < 16; i++) {
    const y = 780 + rand(3, i) * 250;
    const len = 120 + rand(4, i) * 280;
    const x = ((t * (120 + rand(5, i) * 190) + rand(6, i) * 2000) % 2300) - 250;
    ctx.strokeStyle = rgba('#ffe6bd', 0.12 + rand(7, i) * 0.16);
    ctx.lineWidth = 1.6 + rand(8, i) * 1.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + len * 0.5, y - 14, x + len, y - 4);
    ctx.stroke();
  }
  ctx.restore();

  // child silhouette on the dune, looking toward the horizon
  const zoom = lerp(1.07, 1.0, smoothstep(24.6, 28.2, t));
  ctx.save();
  ctx.translate(1108, 822);
  ctx.scale(zoom, zoom);
  ctx.translate(-1108, -822);
  // long shadow
  ctx.fillStyle = 'rgba(38,24,14,0.34)';
  ctx.beginPath();
  ctx.moveTo(1060, 828);
  ctx.lineTo(1180, 838);
  ctx.lineTo(900, 972);
  ctx.lineTo(790, 968);
  ctx.closePath();
  ctx.fill();
  guoJing(ctx, 1118, 842, 0.82, {
    color: '#4a3b31',
    color2: '#1c1512',
    rim: '#ffe2aa',
    rimAlpha: 0.8,
    cloak: false,
    t,
    phase: 1.3,
  });
  // small wooden staff planted in sand
  ctx.strokeStyle = '#3a2717';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(1236, 846);
  ctx.lineTo(1224, 694);
  ctx.stroke();
  ctx.restore();

  // soft warm grade
  ctx.fillStyle = radial(ctx, sunX, sunY, 60, sunX, sunY, 1300, [
    [0, 'rgba(255,226,168,0.26)'],
    [0.45, 'rgba(255,214,150,0.06)'],
    [1, 'rgba(0,0,0,0)'],
  ]);
  ctx.fillRect(0, 0, 1920, 1080);
  ctx.restore();
}

// ---------------------------------------------------------------------------
// P2: feast and blades — childhood impressions of the adult world
// ---------------------------------------------------------------------------
function campFeastHalf(ctx: CanvasRenderingContext2D, t: number, alpha: number): void {
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, 980, 1080);
  ctx.clip();
  ctx.globalAlpha = alpha;
  fullGradient(ctx, [
    [0, '#1c0c08'],
    [0.4, '#482012'],
    [0.72, '#8a441f'],
    [1, '#36170d'],
  ]);
  // warm haze
  glow(ctx, 690, 650, 600, '#ffb055', 0.44);
  // yurt
  ctx.save();
  ctx.translate(380, 760);
  ctx.fillStyle = '#1d100c';
  ctx.beginPath();
  ctx.moveTo(-260, 0);
  ctx.quadraticCurveTo(-262, -250, -40, -300);
  ctx.quadraticCurveTo(30, -318, 120, -290);
  ctx.quadraticCurveTo(252, -226, 264, 0);
  ctx.closePath();
  ctx.fill();
  // glowing door
  const door = ctx.createLinearGradient(0, -210, 0, 0);
  door.addColorStop(0, '#ffd485');
  door.addColorStop(0.45, '#e58b38');
  door.addColorStop(1, '#7d3415');
  ctx.fillStyle = door;
  ctx.beginPath();
  ctx.moveTo(-46, 0);
  ctx.lineTo(-34, -188);
  ctx.quadraticCurveTo(12, -222, 58, -184);
  ctx.lineTo(70, 0);
  ctx.closePath();
  ctx.fill();
  // lattice lines
  ctx.strokeStyle = 'rgba(20,10,6,0.7)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(6, -204);
  ctx.lineTo(2, -8);
  ctx.moveTo(-32, -112);
  ctx.lineTo(64, -108);
  ctx.stroke();
  // roof rim
  ctx.strokeStyle = 'rgba(244,194,110,0.34)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-238, -34);
  ctx.quadraticCurveTo(-224, -254, -22, -298);
  ctx.quadraticCurveTo(140, -300, 242, -44);
  ctx.stroke();
  // ribs
  ctx.strokeStyle = 'rgba(12,6,4,0.34)';
  ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(8 + i * 20, -300);
    ctx.quadraticCurveTo(i * 96, -170, i * 128, 0);
    ctx.stroke();
  }
  ctx.restore();

  // hanging lanterns
  for (let i = 0; i < 4; i++) {
    const lx = 110 + i * 230;
    const ly = 160 + (i % 2) * 46 + Math.sin(t * 1.4 + i) * 5;
    ctx.strokeStyle = '#1a0c07';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(lx, -10);
    ctx.lineTo(lx, ly - 24);
    ctx.stroke();
    glow(ctx, lx, ly, 110, '#ffae54', 0.4);
    ctx.fillStyle = '#f0a54d';
    ctx.beginPath();
    ctx.ellipse(lx, ly, 23, 32, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,239,194,0.72)';
    ctx.beginPath();
    ctx.ellipse(lx - 4, ly - 3, 9, 17, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#7d2f1d';
    ctx.fillRect(lx - 13, ly - 34, 26, 6);
    ctx.fillRect(lx - 13, ly + 28, 26, 6);
  }

  // low table with bowls and cups
  ctx.fillStyle = '#2a120a';
  ctx.beginPath();
  ctx.roundRect(388, 760, 540, 36, 12);
  ctx.fill();
  ctx.fillStyle = '#5e2a14';
  ctx.fillRect(430, 796, 22, 84);
  ctx.fillRect(850, 796, 22, 84);
  for (let i = 0; i < 5; i++) {
    const px = 448 + i * 98;
    const py = 756;
    glow(ctx, px, py, 52, '#ffbf6e', 0.2);
    ctx.fillStyle = i % 2 ? '#e7c58e' : '#b64c2f';
    ctx.beginPath();
    ctx.ellipse(px, py, 34, 13, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#f5e3c0';
    ctx.beginPath();
    ctx.ellipse(px, py - 4, 26, 7, 0, 0, TAU);
    ctx.fill();
  }
  // steam
  ctx.strokeStyle = 'rgba(255,229,194,0.18)';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const sx = 520 + i * 130;
    ctx.beginPath();
    ctx.moveTo(sx, 742);
    ctx.bezierCurveTo(sx - 30, 690 + Math.sin(t * 1.5 + i) * 14, sx + 34, 650, sx + Math.sin(t + i) * 12, 600);
    ctx.stroke();
  }

  // feasters (seated, legs folded): dark robes with fur-trimmed collars, faces warmed by the yurt light
  const feasters: Array<[number, number, number, number]> = [
    [150, 860, 1.18, 0],
    [330, 886, 1.08, 1],
    [590, 908, 1.0, 2],
    [780, 902, 1.1, 3],
    [918, 878, 1.0, 4],
  ];
  feasters.forEach(([fx, fy, fs, idx], k) => {
    ctx.save();
    ctx.translate(fx, fy + Math.sin(t * 1.8 + idx) * 1.8);
    ctx.scale(fs, fs);
    const faceDir = k % 2 === 0 ? 1 : -1;
    // robe mound
    const robeG = linear(ctx, -100, -160, 112, 4, [
      [0, '#3d2014'],
      [0.42, '#24120b'],
      [1, '#0d0705'],
    ]);
    ctx.fillStyle = robeG;
    ctx.beginPath();
    ctx.moveTo(-112, 2);
    ctx.bezierCurveTo(-104, -62, -66, -128, -24, -146);
    ctx.bezierCurveTo(14, -158, 50, -130, 66, -88);
    ctx.bezierCurveTo(86, -48, 112, -20, 120, 2);
    ctx.closePath();
    ctx.fill();
    // warm rim on the right (facing the yurt light) and a faint cool edge on the left
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(255,176,92,0.55)';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(26, -146);
    ctx.bezierCurveTo(56, -124, 74, -86, 90, -48);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(120,152,182,0.2)';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(-82, -72);
    ctx.quadraticCurveTo(-100, -36, -108, -4);
    ctx.stroke();
    // robe folds
    ctx.strokeStyle = 'rgba(6,3,2,0.45)';
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(-26, -112);
    ctx.quadraticCurveTo(-34, -58, -42, -6);
    ctx.moveTo(26, -108);
    ctx.quadraticCurveTo(34, -56, 46, -4);
    ctx.stroke();
    // deel collar: diagonal fur-trimmed lapel + gold edge
    ctx.strokeStyle = 'rgba(38,20,12,0.9)';
    ctx.lineWidth = 17;
    ctx.beginPath();
    ctx.moveTo(-30, -144);
    ctx.quadraticCurveTo(4, -118, 44, -92);
    ctx.stroke();
    ctx.strokeStyle = '#c59a62';
    ctx.lineWidth = 9.5;
    ctx.beginPath();
    ctx.moveTo(-30, -144);
    ctx.quadraticCurveTo(4, -118, 44, -92);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,226,178,0.4)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-27, -149);
    ctx.quadraticCurveTo(6, -123, 45, -97);
    ctx.stroke();
    // crimson sash around the waist
    ctx.strokeStyle = '#8d3423';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(-76, -48);
    ctx.quadraticCurveTo(-20, -36, 34, -46);
    ctx.stroke();
    ctx.strokeStyle = rgba(C.goldBright, 0.62);
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-74, -52);
    ctx.quadraticCurveTo(-20, -40, 33, -50);
    ctx.stroke();
    // sash knot + hanging end
    ctx.fillStyle = '#a03c27';
    ctx.beginPath();
    ctx.ellipse(-38, -42, 11, 9, -0.2, 0, TAU);
    ctx.fill();

    // raised arm with cup (clinking rhythm)
    const raise = 0.5 + 0.5 * Math.sin(t * 4.2 + idx * 1.7);
    const dir = k % 2 === 0 ? 1 : -1;
    const shoulderX = dir * 34;
    const shoulderY = -112;
    const elbowX = shoulderX + dir * (52 + raise * 6);
    const elbowY = -106 - raise * 14;
    const handX = shoulderX + dir * (74 + raise * 22);
    const handY = -152 - raise * 64;
    const midX = (elbowX + handX) / 2;
    const midY = (elbowY + handY) / 2;
    ctx.strokeStyle = '#2a160e';
    ctx.lineWidth = 30;
    ctx.beginPath();
    ctx.moveTo(shoulderX, shoulderY);
    ctx.quadraticCurveTo(elbowX, elbowY + 12, midX, midY);
    ctx.stroke();
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(midX, midY);
    ctx.lineTo(handX, handY);
    ctx.stroke();
    // warm rim on arm
    ctx.strokeStyle = 'rgba(255,176,92,0.42)';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(shoulderX + dir * 8, shoulderY - 14);
    ctx.quadraticCurveTo(elbowX + dir * 4, elbowY - 2, midX + dir * 2, midY - 10);
    ctx.stroke();
    // fur cuff
    ctx.strokeStyle = '#c59a62';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(handX - dir * 12 - 6, handY + 14);
    ctx.lineTo(handX - dir * 12 + 8, handY + 6);
    ctx.stroke();
    // hand
    ctx.fillStyle = '#c2926b';
    ctx.beginPath();
    ctx.ellipse(handX, handY, 12.5, 11.5, 0.2, 0, TAU);
    ctx.fill();
    // cup (golden bowl with wine glint)
    glow(ctx, handX, handY - 20, 54, '#ffd07f', 0.44);
    ctx.fillStyle = linear(ctx, handX - 18, 0, handX + 18, 0, [
      [0, '#f5d391'],
      [0.5, '#d9a559'],
      [1, '#9a6a33'],
    ]);
    ctx.beginPath();
    ctx.moveTo(handX - 18, handY - 38);
    ctx.lineTo(handX + 18, handY - 38);
    ctx.quadraticCurveTo(handX + 15, handY - 14, handX + 9, handY - 8);
    ctx.lineTo(handX - 9, handY - 8);
    ctx.quadraticCurveTo(handX - 15, handY - 14, handX - 18, handY - 38);
    ctx.closePath();
    ctx.fill();
    // cup band + rim + wine surface
    ctx.strokeStyle = 'rgba(120,60,24,0.6)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(handX - 16, handY - 26);
    ctx.quadraticCurveTo(handX, handY - 22, handX + 16, handY - 26);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,244,212,0.85)';
    ctx.beginPath();
    ctx.ellipse(handX, handY - 38, 18, 5.4, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,214,150,0.7)';
    ctx.beginPath();
    ctx.ellipse(handX, handY - 38, 12, 3.2, 0, 0, TAU);
    ctx.fill();
    // splashing drops when the cups swing high
    if (raise > 0.8) {
      ctx.fillStyle = `rgba(255,224,170,${(raise - 0.8) * 3})`;
      ctx.beginPath();
      ctx.arc(handX + dir * 14, handY - 52, 3, 0, TAU);
      ctx.arc(handX - dir * 10, handY - 58, 2.2, 0, TAU);
      ctx.fill();
    }

    // ---- head with fur hat, face warmed by the firelight ----
    const hx = faceDir * 4;
    const hy = -180;
    // neck
    ctx.fillStyle = '#8f6344';
    ctx.fillRect(hx - 13, hy + 22, 26, 18);
    // fur hat crown
    ctx.fillStyle = '#170d09';
    ctx.beginPath();
    ctx.ellipse(hx, hy - 6, 33, 35, 0.02, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(hx - 36, hy - 22);
    ctx.quadraticCurveTo(hx - 30, hy - 62, hx, hy - 66);
    ctx.quadraticCurveTo(hx + 30, hy - 62, hx + 36, hy - 22);
    ctx.closePath();
    ctx.fill();
    // fur band highlight
    ctx.strokeStyle = 'rgba(255,190,110,0.34)';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(hx, hy - 24, 35, -2.3, -0.7);
    ctx.stroke();
    // face: lit warm from the right
    const faceG = linear(ctx, hx - 24, 0, hx + 26, 0, [
      [0, '#8f5f3f'],
      [0.55, '#b98058'],
      [1, '#e0a46c'],
    ]);
    ctx.fillStyle = faceG;
    ctx.beginPath();
    ctx.ellipse(hx, hy + 2, 29, 32, 0.02, 0, TAU);
    ctx.fill();
    // ruddy cheeks
    ctx.fillStyle = 'rgba(196,78,52,0.26)';
    ctx.beginPath();
    ctx.ellipse(hx - 10, hy + 10, 11, 7, 0, 0, TAU);
    ctx.ellipse(hx + 13, hy + 10, 10, 7, 0, 0, TAU);
    ctx.fill();
    // brows + laughing eyes (arcs) + open smile
    ctx.strokeStyle = '#2a1810';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(hx - 20, hy - 6);
    ctx.quadraticCurveTo(hx - 12, hy - 11, hx - 4, hy - 7);
    ctx.moveTo(hx + 4, hy - 7);
    ctx.quadraticCurveTo(hx + 12, hy - 11, hx + 20, hy - 6);
    ctx.stroke();
    ctx.lineWidth = 2.6;
    const blink = Math.sin(t * 2.2 + idx * 1.3) > 0.86;
    ctx.beginPath();
    if (blink) {
      ctx.moveTo(hx - 18, hy + 2);
      ctx.lineTo(hx - 5, hy + 2);
      ctx.moveTo(hx + 5, hy + 2);
      ctx.lineTo(hx + 18, hy + 2);
    } else {
      ctx.arc(hx - 11, hy + 2, 7, Math.PI * 1.12, Math.PI * 1.88);
      ctx.arc(hx + 11, hy + 2, 7, Math.PI * 1.12, Math.PI * 1.88);
    }
    ctx.stroke();
    // nose
    ctx.strokeStyle = 'rgba(70,36,22,0.6)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.quadraticCurveTo(hx + 4, hy + 9, hx - 2, hy + 11);
    ctx.stroke();
    // moustache + mouth for the older feasters
    if (k === 0 || k === 2 || k === 4) {
      ctx.strokeStyle = '#1f120c';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(hx - 14, hy + 18);
      ctx.quadraticCurveTo(hx - 4, hy + 14, hx, hy + 17);
      ctx.quadraticCurveTo(hx + 5, hy + 14, hx + 14, hy + 18);
      ctx.stroke();
    }
    // open laughing mouth
    const laugh = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * 4.2 + idx * 1.7 + 0.6));
    ctx.fillStyle = '#3a1410';
    ctx.beginPath();
    ctx.ellipse(hx, hy + 20, 9, 4 + laugh * 3.6, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(240,230,214,0.85)';
    ctx.beginPath();
    ctx.ellipse(hx, hy + 17.6, 7, 2, 0, 0, TAU);
    ctx.fill();
    // strong warm rim light on the right side of face and hat
    ctx.strokeStyle = 'rgba(255,188,104,0.78)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(hx, hy + 2, 30, -0.95, 0.7);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,188,104,0.5)';
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.arc(hx, hy + 2, 36, -2.2, -0.8);
    ctx.stroke();
    ctx.restore();
  });

  // extra table details: roast, fruit, wine jug, stacked bowls
  // roast platter
  ctx.save();
  ctx.translate(640, 742);
  ctx.fillStyle = 'rgba(255,204,128,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 12, 96, 22, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#e9d5b0';
  ctx.beginPath();
  ctx.ellipse(0, 8, 82, 17, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#9a4a22';
  ctx.beginPath();
  ctx.ellipse(0, 2, 58, 20, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,196,120,0.5)';
  ctx.beginPath();
  ctx.ellipse(-10, -4, 34, 9, -0.1, 0, TAU);
  ctx.fill();
  // drumstick
  ctx.strokeStyle = '#7c3a1b';
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(34, 0);
  ctx.lineTo(74, -16);
  ctx.stroke();
  ctx.fillStyle = '#f0e0c2';
  ctx.beginPath();
  ctx.arc(80, -19, 8, 0, TAU);
  ctx.arc(86, -13, 6, 0, TAU);
  ctx.fill();
  ctx.restore();
  // wine jug
  ctx.save();
  ctx.translate(512, 716);
  ctx.fillStyle = '#5c2a15';
  ctx.beginPath();
  ctx.ellipse(0, 16, 30, 26, 0, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(-9, -34, 18, 40, 5);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, -36, 15, 6, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#5c2a15';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(28, 8, 16, -1.2, 1.2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,188,110,0.4)';
  ctx.beginPath();
  ctx.ellipse(-10, 8, 8, 14, 0.2, 0, TAU);
  ctx.fill();
  ctx.restore();
  // fruit pile
  for (const [fx2, fy2, fr, fc] of [
    [836, 738, 11, '#c9502c'],
    [858, 742, 10, '#d9a03c'],
    [880, 736, 11, '#c9502c'],
    [848, 726, 9, '#e0b14c'],
    [868, 728, 9, '#b8452a'],
  ] as Array<[number, number, number, string]>) {
    ctx.fillStyle = fc;
    ctx.beginPath();
    ctx.arc(fx2, fy2, fr, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,236,196,0.5)';
    ctx.beginPath();
    ctx.arc(fx2 - fr * 0.3, fy2 - fr * 0.35, fr * 0.28, 0, TAU);
    ctx.fill();
  }

  // campfire sparks
  for (let i = 0; i < 30; i++) {
    const ph = (t * (0.25 + rand(21, i) * 0.3) + rand(22, i)) % 1;
    const px = 700 + Math.sin(i * 3.1 + t) * 70 * ph + (rand(23, i) - 0.5) * 150 * ph;
    const py = 760 - ph * 360;
    ctx.fillStyle = rgba(i % 3 ? '#ffc05e' : '#ff7b3a', (1 - ph) * 0.7);
    ctx.beginPath();
    ctx.arc(px, py, 2 + rand(24, i) * 3.4, 0, TAU);
    ctx.fill();
  }

  // warm vignette within half
  ctx.fillStyle = linear(ctx, 900, 0, 1000, 0, [
    [0, 'rgba(10,5,3,0)'],
    [1, 'rgba(10,5,3,0.55)'],
  ]);
  ctx.fillRect(880, 0, 100, 1080);
  ctx.restore();
}

function bladeNightHalf(ctx: CanvasRenderingContext2D, t: number, alpha: number): void {
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(950, 0, 970, 1080);
  ctx.clip();
  ctx.globalAlpha = alpha;
  fullGradient(ctx, [
    [0, '#040914'],
    [0.45, '#0c2037'],
    [0.78, '#25415a'],
    [1, '#0a121c'],
  ]);
  // stars + moon (gradient disc, halo, maria)
  stars(ctx, t, 51, 110, 460, 0.6);
  glow(ctx, 1600, 210, 320, '#a9cdee', 0.3);
  glow(ctx, 1600, 210, 150, '#d3e7f8', 0.36);
  const moonG = ctx.createRadialGradient(1586, 196, 5, 1600, 210, 48);
  moonG.addColorStop(0, '#ffffff');
  moonG.addColorStop(0.6, '#e6eff7');
  moonG.addColorStop(1, '#b6cde0');
  ctx.fillStyle = moonG;
  ctx.beginPath();
  ctx.arc(1600, 210, 44, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(130,160,190,0.34)';
  for (const [cx, cy, r] of [[1588, 198, 9], [1614, 220, 11], [1592, 224, 6], [1618, 194, 5]] as Array<[number, number, number]>) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, r, r * 0.82, 0.3, 0, TAU);
    ctx.fill();
  }
  cloudBand(ctx, 1180, 250, 480, 76, '#8eafca', 0.18, 5);
  cloudBand(ctx, 1460, 340, 420, 64, '#8eafca', 0.12, 9);
  // far mountains / watchtower
  inkMountains(ctx, {
    baseY: 720,
    x0: 940,
    x1: 1960,
    layers: [
      { height: 270, color: '#0c1b2c', alpha: 0.8, roughness: 0.75, peaks: 4, seed: 51 },
      { height: 165, color: '#102538', roughness: 0.65, peaks: 3, seed: 67 },
    ],
  });
  // ground
  ctx.fillStyle = linear(ctx, 0, 760, 0, 1080, [
    [0, '#162938'],
    [0.5, '#0b1724'],
    [1, '#05090f'],
  ]);
  ctx.beginPath();
  ctx.moveTo(940, 790);
  ctx.quadraticCurveTo(1260, 742, 1540, 792);
  ctx.quadraticCurveTo(1750, 760, 1940, 800);
  ctx.lineTo(1940, 1080);
  ctx.lineTo(940, 1080);
  ctx.closePath();
  ctx.fill();
  // riders in silhouette, galloping
  ctx.save();
  ctx.globalAlpha *= 0.92;
  horseAndRider(ctx, 1360, 880, 1.06, t + 0.4, {
    color: '#0d1d2e',
    rim: '#bfe4ff',
    bundle: false,
    phase: 0.6,
  });
  ctx.globalAlpha = alpha * 0.7;
  horseAndRider(ctx, 1740, 812, 0.66, t + 1.3, {
    color: '#102337',
    rim: '#c6e7ff',
    bundle: false,
    phase: 2.2,
    flip: true,
  });
  ctx.restore();
  // distant watch-fires along the horizon, with thin smoke columns
  for (const [fx, fy, fs] of [[1090, 796, 1], [1470, 806, 0.8], [1860, 800, 1.1]] as Array<[number, number, number]>) {
    glow(ctx, fx, fy, 150 * fs, '#ff9e4e', 0.34);
    glow(ctx, fx, fy, 46 * fs, '#ffd489', 0.5);
    ctx.strokeStyle = 'rgba(160,186,206,0.16)';
    ctx.lineWidth = 16 * fs;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(fx + 6, fy - 30);
    ctx.quadraticCurveTo(fx + 30 + Math.sin(t * 0.6 + fx) * 16, fy - 110, fx + 74, fy - 190);
    ctx.stroke();
  }
  // dust kicked up behind the horses
  for (let i = 0; i < 16; i++) {
    const px = 1180 + rand(31, i) * 660 - ((t * 44 + rand(32, i) * 100) % 100) * 0.9;
    const py = 892 + rand(33, i) * 74;
    glow(ctx, px, py, 70 + rand(34, i) * 40, '#a9c1d4', 0.1);
  }
  // wind streaks across the night
  windLines(ctx, t, 57, 7, { color: '#bfe0ff', alpha: 0.16, speed: 620, width: 2.2, y0: 360, y1: 760 });

  // flying blade slashes
  const slashTimes = [28.15, 28.62, 29.12, 29.48, 29.86];
  slashTimes.forEach((st, k) => {
    const age = t - st;
    if (age < 0 || age > 0.72) return;
    const p = ease.outCubic(clamp(age / 0.42));
    const fade = 1 - smoothstep(0.42, 0.72, age);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = fade;
    const sx = 1420 + (k % 2 ? 200 : -40);
    const sy = 410 + (k % 3) * 68;
    const ex = sx + (k % 2 ? -260 : 330) + k * 40;
    const ey = sy + 280 - (k % 2) * 90;
    const cx = sx + (ex - sx) * p;
    const cy = sy + (ey - sy) * p;
    // glow
    const g = ctx.createLinearGradient(sx, sy, ex, ey);
    g.addColorStop(0, 'rgba(214,240,255,0)');
    g.addColorStop(0.4, 'rgba(226,245,255,0.9)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.strokeStyle = g;
    ctx.lineCap = 'round';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(lerp(sx, cx, 0.45), lerp(sy, cy, 0.45));
    ctx.quadraticCurveTo(cx + 60, cy - 50, cx, cy);
    ctx.stroke();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
    ctx.restore();
  });
  // cold rim vignette on seam
  ctx.fillStyle = linear(ctx, 960, 0, 1080, 0, [
    [0, 'rgba(3,6,12,0.65)'],
    [1, 'rgba(3,6,12,0)'],
  ]);
  ctx.fillRect(950, 0, 140, 1080);
  ctx.restore();
}

function feastAndBlades(ctx: CanvasRenderingContext2D, t: number, alpha: number): void {
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  fillAll(ctx, '#08090d');
  campFeastHalf(ctx, t, 1);
  bladeNightHalf(ctx, t, 1);
  // calligraphic seam between the two worlds
  const seam = 955;
  brushStroke(ctx, seam, -20, seam + 8, 1100, 30, '#07090d', 0.92, 11, 12);
  // thin warm/cold edge lights
  const gl = ctx.createLinearGradient(seam - 28, 0, seam + 8, 0);
  gl.addColorStop(0, 'rgba(255,170,80,0)');
  gl.addColorStop(1, 'rgba(255,196,110,0.5)');
  ctx.fillStyle = gl;
  ctx.fillRect(seam - 28, 0, 36, 1080);
  const gr = ctx.createLinearGradient(seam + 8, 0, seam + 42, 0);
  gr.addColorStop(0, 'rgba(170,215,255,0.45)');
  gr.addColorStop(1, 'rgba(170,215,255,0)');
  ctx.fillStyle = gr;
  ctx.fillRect(seam + 8, 0, 34, 1080);
  // drifting sparks across the seam
  dots(ctx, t, 71, 36, { x0: 650, x1: 1300, y0: 360, y1: 900, color: '#f0c17a', alpha: 0.4, minR: 0.8, maxR: 3, driftX: 14, driftY: -18, twinkle: 0.8 });
  ctx.restore();
}

// ---------------------------------------------------------------------------
// P3: pool of reflections — dusk oasis, a child and the sky in the water
// ---------------------------------------------------------------------------
function grassTuft(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, t: number, color: string, seed = 1, alpha = 0.85): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha *= alpha;
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  const n = 7;
  for (let i = 0; i < n; i++) {
    const p = i / (n - 1) - 0.5;
    const len = s * (0.65 + rand(seed + 1, i) * 0.55);
    const sway = Math.sin(t * 1.3 + seed + i * 0.8) * s * 0.12 + p * s * 0.4;
    ctx.lineWidth = Math.max(1.6, s * 0.055);
    ctx.beginPath();
    ctx.moveTo(p * s * 0.3, 0);
    ctx.quadraticCurveTo(p * s * 0.5 + sway * 1.4, -len * 0.55, p * s * 0.9 + sway * 2.2, -len);
    ctx.stroke();
  }
  ctx.restore();
}

function reed(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, t: number, seed = 1, alpha = 0.9): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha *= alpha;
  const sway = Math.sin(t * 1.1 + seed) * s * 0.12;
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#1f2a24';
  ctx.lineWidth = Math.max(1.4, s * 0.03);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(sway * 0.6 - s * 0.06, -s * 0.55, sway, -s);
  ctx.stroke();
  // cattail head
  ctx.fillStyle = '#3a2a1c';
  ctx.beginPath();
  ctx.ellipse(sway * 0.86 - s * 0.02, -s * 0.86, s * 0.035, s * 0.12, 0.08, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(236,190,120,0.4)';
  ctx.beginPath();
  ctx.ellipse(sway * 0.86 - s * 0.04, -s * 0.9, s * 0.014, s * 0.07, 0.08, 0, TAU);
  ctx.fill();
  // a leaf blade
  ctx.strokeStyle = '#2a3a2e';
  ctx.lineWidth = Math.max(1.6, s * 0.04);
  ctx.beginPath();
  ctx.moveTo(0, -s * 0.1);
  ctx.quadraticCurveTo(sway - s * 0.22, -s * 0.5, sway - s * 0.34, -s * 0.72);
  ctx.stroke();
  ctx.restore();
}

function crouchingChild(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, t: number, touch: number): void {
  // touch: 0..1 how far the hand reaches the water (drives ripple ring alpha)
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);

  // soft contact shadow
  ctx.fillStyle = 'rgba(18,10,6,0.36)';
  ctx.beginPath();
  ctx.ellipse(6, 2, 78, 16, 0, 0, TAU);
  ctx.fill();

  // folded legs / heels
  ctx.fillStyle = '#1a1410';
  ctx.beginPath();
  ctx.moveTo(-56, 0);
  ctx.quadraticCurveTo(-40, -36, 2, -40);
  ctx.quadraticCurveTo(44, -40, 62, -10);
  ctx.quadraticCurveTo(40, 4, -10, 4);
  ctx.quadraticCurveTo(-38, 4, -56, 0);
  ctx.closePath();
  ctx.fill();
  // boot toe peeking
  ctx.fillStyle = '#0e0b09';
  ctx.beginPath();
  ctx.ellipse(46, -6, 17, 8, 0.1, 0, TAU);
  ctx.fill();

  // torso leaning toward the water (drawn rotated around the hips)
  ctx.save();
  ctx.translate(-10, -34);
  ctx.rotate(0.34 + touch * 0.04);
  const robeG = ctx.createLinearGradient(-40, -96, 42, 0);
  robeG.addColorStop(0, '#6a5644');
  robeG.addColorStop(0.45, '#443629');
  robeG.addColorStop(1, '#1d1611');
  ctx.fillStyle = robeG;
  ctx.beginPath();
  ctx.moveTo(-34, 4);
  ctx.quadraticCurveTo(-42, -44, -26, -82);
  ctx.quadraticCurveTo(-4, -96, 22, -84);
  ctx.quadraticCurveTo(36, -46, 40, 2);
  ctx.closePath();
  ctx.fill();
  // robe folds and warm rim
  ctx.strokeStyle = 'rgba(8,5,3,0.42)';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-14, -76);
  ctx.quadraticCurveTo(-18, -36, -20, 0);
  ctx.moveTo(8, -78);
  ctx.quadraticCurveTo(14, -38, 18, -2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,202,130,0.42)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-28, -80);
  ctx.quadraticCurveTo(-38, -42, -34, 0);
  ctx.stroke();
  // crossed collar
  ctx.strokeStyle = 'rgba(232,216,188,0.5)';
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.moveTo(-16, -86);
  ctx.quadraticCurveTo(-4, -68, 10, -56);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(16,12,10,0.7)';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-32, -16);
  ctx.quadraticCurveTo(-4, -10, 36, -20);
  ctx.stroke();
  ctx.fillStyle = rgba(C.goldBright, 0.7);
  ctx.fillRect(-8, -17, 9, 7);
  // far arm resting on the knee
  ctx.strokeStyle = '#2b2119';
  ctx.lineWidth = 19;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(18, -72);
  ctx.quadraticCurveTo(36, -44, 30, -12);
  ctx.stroke();
  ctx.fillStyle = '#b58a65';
  ctx.beginPath();
  ctx.ellipse(31, -8, 9, 10, 0.3, 0, TAU);
  ctx.fill();
  ctx.restore();

  // near arm reaching down to touch the water
  const shX = 6;
  const shY = -118;
  const handX = 92 + touch * 12;
  const handY = -22 + touch * 6;
  ctx.strokeStyle = '#46382b';
  ctx.lineWidth = 23;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(shX, shY);
  ctx.quadraticCurveTo(40, -94, 66, -54);
  ctx.stroke();
  ctx.strokeStyle = '#3a2e23';
  ctx.lineWidth = 17;
  ctx.beginPath();
  ctx.moveTo(62, -58);
  ctx.quadraticCurveTo(80, -40, handX - 6, handY - 4);
  ctx.stroke();
  // sleeve cuff
  ctx.strokeStyle = 'rgba(232,216,188,0.45)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(58, -68);
  ctx.lineTo(72, -52);
  ctx.stroke();
  // hand + pointing finger
  ctx.fillStyle = '#c99d76';
  ctx.beginPath();
  ctx.ellipse(handX, handY, 11, 8, 0.35, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#c99d76';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(handX + 5, handY + 2);
  ctx.lineTo(handX + 17, handY + 8);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,226,184,0.5)';
  ctx.beginPath();
  ctx.ellipse(handX - 2, handY - 2, 5, 3, 0.3, 0, TAU);
  ctx.fill();

  // head: tilted down toward the water
  ctx.save();
  ctx.translate(2, -150 + touch * 3);
  ctx.rotate(0.12 + touch * 0.05);
  // topknot
  ctx.fillStyle = '#0f0d0c';
  ctx.beginPath();
  ctx.ellipse(8, -26, 13, 11, 0.1, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#8a3a2a';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(-2, -22);
  ctx.lineTo(18, -23);
  ctx.stroke();
  // hair mass
  ctx.fillStyle = '#12100e';
  ctx.beginPath();
  ctx.ellipse(2, -2, 27, 29, 0.05, 0, TAU);
  ctx.fill();
  // face (3/4, looking down-right)
  const skinG = ctx.createLinearGradient(-20, -14, 26, 22);
  skinG.addColorStop(0, '#dbb086');
  skinG.addColorStop(1, '#a47652');
  ctx.fillStyle = skinG;
  ctx.beginPath();
  ctx.moveTo(-16, -10);
  ctx.bezierCurveTo(-6, -24, 16, -22, 25, -6);
  ctx.bezierCurveTo(30, 6, 26, 20, 14, 26);
  ctx.bezierCurveTo(0, 30, -14, 24, -19, 12);
  ctx.closePath();
  ctx.fill();
  // hairline fringe
  ctx.fillStyle = '#12100e';
  ctx.beginPath();
  ctx.moveTo(-18, -8);
  ctx.bezierCurveTo(-10, -26, 14, -28, 27, -10);
  ctx.quadraticCurveTo(12, -16, 0, -12);
  ctx.quadraticCurveTo(-10, -11, -18, -8);
  ctx.fill();
  // eyes looking down at the water, brow, small mouth
  ctx.strokeStyle = '#231712';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-7, -2);
  ctx.quadraticCurveTo(-1, 1, 6, -1);
  ctx.moveTo(12, -1);
  ctx.quadraticCurveTo(17, 1, 22, -2);
  ctx.stroke();
  ctx.fillStyle = '#1a120f';
  ctx.beginPath();
  ctx.arc(0, 3, 2.1, 0, TAU);
  ctx.arc(16, 3, 1.8, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#201511';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-9, -7);
  ctx.lineTo(5, -8);
  ctx.moveTo(11, -8);
  ctx.lineTo(23, -6);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(110,58,44,0.75)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 15);
  ctx.quadraticCurveTo(6, 17.4, 12, 14.4);
  ctx.stroke();
  // warm rim from the low sun
  ctx.strokeStyle = 'rgba(255,196,120,0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(2, -2, 28, -2.0, -0.6);
  ctx.stroke();
  ctx.restore();

  // rim light on the back
  ctx.strokeStyle = 'rgba(255,196,120,0.42)';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-34, -104);
  ctx.quadraticCurveTo(-52, -70, -56, -32);
  ctx.stroke();
  ctx.restore();
}

function ripplePool(ctx: CanvasRenderingContext2D, t: number, alpha: number): void {
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha = alpha;

  // ===== dusk sky =====
  fullGradient(ctx, [
    [0, '#0a1a38'],
    [0.2, '#173b62'],
    [0.4, '#3f6e8e'],
    [0.52, '#b58f6a'],
    [0.6, '#e8b77a'],
    [0.66, '#8f6540'],
    [1, '#3f2c1b'],
  ]);
  stars(ctx, t, 71, 70, 260, 0.5);
  // low sun behind the far dune, right of centre
  const sunX = 1200;
  const sunY = 556;
  glow(ctx, sunX, sunY, 520, '#ffd08a', 0.42);
  glow(ctx, sunX, sunY, 190, '#ffe6b8', 0.5);
  ctx.fillStyle = linear(ctx, 0, sunY - 66, 0, sunY + 30, [
    [0, '#fff3d6'],
    [0.6, '#ffd898'],
    [1, '#f2a65c'],
  ]);
  ctx.beginPath();
  ctx.arc(sunX, sunY, 62, 0, TAU);
  ctx.fill();
  // dusk clouds
  cloudBand(ctx, 120, 250, 620, 88, '#f2c79a', 0.2, 3);
  cloudBand(ctx, 1280, 300, 540, 80, '#f2c79a', 0.2, 9);
  cloudBand(ctx, 620, 420, 760, 90, '#f7d6aa', 0.22, 13);
  cloudBand(ctx, 1560, 170, 420, 64, '#a9c1d8', 0.14, 17);
  // far birds
  farBirds(ctx, t, 520, 340, 0.85, 5, 'rgba(30,38,46,0.5)');

  // far dune line
  dunes(ctx, [
    { y: 570, amp: 26, freq: 0.0024, phase: 1.1, color: linear(ctx, 0, 540, 0, 660, [[0, '#8f6a45'], [1, '#6a4c31']]), bottom: 760 },
    { y: 618, amp: 34, freq: 0.0021, phase: 2.8, color: linear(ctx, 0, 590, 0, 800, [[0, '#63462d'], [1, '#3f2c1b']]), bottom: 900 },
  ], -40, 1960);
  // warm rim along the far dune
  ctx.strokeStyle = 'rgba(255,206,140,0.34)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = -40; x <= 1960; x += 28) {
    const y = 570 + Math.sin(x * 0.0024 + 1.1) * 26 + Math.sin(x * 0.0024 * 2.7 + 1.1 * 1.8) * 26 * 0.28 + Math.sin(x * 0.0024 * 0.45 + 1.1 * 0.6) * 26 * 0.5;
    if (x === -40) ctx.moveTo(x, y + 2);
    else ctx.lineTo(x, y + 2);
  }
  ctx.stroke();

  // ===== ground / banks =====
  ctx.fillStyle = linear(ctx, 0, 640, 0, 1080, [
    [0, '#7a5a3a'],
    [0.25, '#5c4129'],
    [0.6, '#3e2d1d'],
    [1, '#1f1711'],
  ]);
  ctx.beginPath();
  ctx.moveTo(0, 720);
  ctx.quadraticCurveTo(300, 640, 620, 660);
  ctx.quadraticCurveTo(980, 620, 1320, 664);
  ctx.quadraticCurveTo(1660, 650, 1920, 716);
  ctx.lineTo(1920, 1080);
  ctx.lineTo(0, 1080);
  ctx.closePath();
  ctx.fill();
  // sun-warmed sand texture strokes
  ctx.strokeStyle = 'rgba(255,206,140,0.1)';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  for (let k = 0; k < 8; k++) {
    const yy = 860 + k * 26;
    ctx.beginPath();
    const x0 = 90 + (k % 3) * 190;
    const x1 = 1640 - (k % 4) * 150;
    ctx.moveTo(x0, yy);
    ctx.quadraticCurveTo((x0 + x1) / 2, yy - 18 - (k % 3) * 6, x1, yy - 2);
    ctx.stroke();
  }

  // ===== pool =====
  const poolPath = () => {
    ctx.beginPath();
    ctx.moveTo(430, 716);
    ctx.bezierCurveTo(470, 640, 700, 612, 980, 616);
    ctx.bezierCurveTo(1250, 612, 1470, 640, 1528, 706);
    ctx.bezierCurveTo(1572, 756, 1460, 816, 1190, 838);
    ctx.bezierCurveTo(990, 854, 720, 848, 560, 826);
    ctx.bezierCurveTo(440, 808, 402, 760, 430, 716);
    ctx.closePath();
  };
  // outer wet-sand halo
  ctx.save();
  ctx.strokeStyle = 'rgba(28,18,11,0.5)';
  ctx.lineWidth = 34;
  poolPath();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,208,146,0.28)';
  ctx.lineWidth = 6;
  poolPath();
  ctx.stroke();
  ctx.restore();

  ctx.save();
  poolPath();
  ctx.clip();
  const poolCx = 980;
  const poolCy = 730;
  // reflected sky gradient (deep at top, warm at bottom)
  ctx.fillStyle = linear(ctx, 0, 612, 0, 850, [
    [0, '#16385e'],
    [0.28, '#2a5f8c'],
    [0.55, '#5f8fa9'],
    [0.76, '#d0a878'],
    [1, '#edc084'],
  ]);
  ctx.fillRect(380, 600, 1240, 270);
  // darker depth at the far & left edges
  ctx.fillStyle = radial(ctx, poolCx, poolCy + 30, 120, poolCx, poolCy + 20, 640, [
    [0, 'rgba(6,20,38,0)'],
    [0.7, 'rgba(6,20,38,0.16)'],
    [1, 'rgba(4,14,28,0.5)'],
  ]);
  ctx.fillRect(380, 590, 1240, 290);
  // reflected sun path (shimmering column)
  for (let i = 0; i < 16; i++) {
    const yy = 648 + i * 12;
    const ww = 44 + (i % 4) * 16 + Math.sin(t * 1.6 + i * 1.1) * 10;
    ctx.fillStyle = `rgba(255,226,176,${0.34 - i * 0.017})`;
    ctx.beginPath();
    ctx.ellipse(sunX + Math.sin(t * 1.1 + i * 0.7) * 14 - 14, yy, ww, 4.2, 0, 0, TAU);
    ctx.fill();
  }
  // reflected clouds (soft, flattened)
  ctx.fillStyle = 'rgba(255,240,214,0.2)';
  for (let i = 0; i < 5; i++) {
    const cxr = 560 + i * 200 + Math.sin(t * 0.5 + i) * 20;
    ctx.beginPath();
    ctx.ellipse(cxr, 672 + (i % 2) * 26, 128 - (i % 3) * 18, 16, -0.04, 0, TAU);
    ctx.fill();
  }
  // reflected eagle: inverted, wobbling gently with the water
  ctx.save();
  ctx.translate(1060 + Math.sin(t * 0.7) * 10, 664);
  ctx.scale(1, -0.42);
  ctx.rotate(Math.sin(t * 0.9) * 0.04);
  ctx.globalAlpha *= 0.62;
  eagle(ctx, 0, 0, 168, { flap: t * 1.9 + 1.2, rot: -0.05, glowAlpha: 0.4, alpha: 0.9 });
  ctx.restore();
  // soft reflection bands to break the image into water
  ctx.fillStyle = 'rgba(210,228,238,0.08)';
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.ellipse(poolCx + Math.sin(t * 0.6 + i) * 60, 634 + i * 34, 420 - i * 30, 6, 0, 0, TAU);
    ctx.fill();
  }
  // expanding ripples from the drop point
  const dropX = 1004;
  const dropY = 704;
  const hit = 30.0;
  const rippleBoost = t > hit ? 1 : 0.55;
  ctx.save();
  for (let i = 0; i < 6; i++) {
    const p = ((t - 29.7) * 0.26 * rippleBoost + i / 6) % 1;
    if (p < 0) continue;
    const rr = 24 + p * 380;
    const a = (1 - p) * Math.min(1, p * 7) * 0.62;
    ctx.strokeStyle = rgba('#f2f7fa', a);
    ctx.lineWidth = 2.6 - p * 1.4;
    ctx.beginPath();
    ctx.ellipse(dropX, dropY + Math.sin(i * 2) * 4, rr, rr * 0.27, 0, 0, TAU);
    ctx.stroke();
  }
  // ripples near the child's hand
  for (let i = 0; i < 4; i++) {
    const p = (t * 0.42 + i / 4) % 1;
    const rr = 14 + p * 150;
    ctx.strokeStyle = rgba('#eef6fa', (1 - p) * 0.5);
    ctx.lineWidth = 2.2 - p;
    ctx.beginPath();
    ctx.ellipse(704, 770, rr, rr * 0.26, 0, 0, TAU);
    ctx.stroke();
  }
  ctx.restore();
  // water glints
  for (let i = 0; i < 28; i++) {
    const gx = 470 + rand(91, i) * 1020;
    const gy = 640 + rand(93, i) * 190;
    const tw = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * (1.6 + rand(95, i) * 2) + i * 2));
    ctx.fillStyle = rgba('#fbf7ea', 0.5 * tw);
    ctx.beginPath();
    ctx.ellipse(gx, gy, 5 + rand(97, i) * 8, 1.5, 0, 0, TAU);
    ctx.fill();
  }
  // inner rim shadow
  ctx.strokeStyle = 'rgba(10,14,20,0.5)';
  ctx.lineWidth = 20;
  poolPath();
  ctx.stroke();
  ctx.restore();

  // falling droplet just before it hits
  if (t > hit - 0.24 && t < hit + 0.02) {
    const dropP = clamp((t - (hit - 0.24)) / 0.24);
    const dy = lerp(dropY - 250, dropY, dropP * dropP);
    ctx.fillStyle = 'rgba(226,242,250,0.92)';
    ctx.beginPath();
    ctx.ellipse(dropX, dy, 4.4, 8.6, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(226,242,250,0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(dropX, dy - 14);
    ctx.lineTo(dropX, dy - 44);
    ctx.stroke();
  } else if (t >= hit && t < hit + 0.3) {
    // splash crown
    const sp = (t - hit) / 0.3;
    ctx.strokeStyle = rgba('#eef7fb', (1 - sp) * 0.8);
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    for (let k = -2; k <= 2; k++) {
      ctx.beginPath();
      ctx.moveTo(dropX + k * 5, dropY);
      ctx.quadraticCurveTo(dropX + k * 14, dropY - 16 - (2 - Math.abs(k)) * 8, dropX + k * 24 * (0.5 + sp), dropY - 6 - (2 - Math.abs(k)) * 8 * sp - 10 * (1 - sp));
      ctx.stroke();
    }
  }

  // ===== reeds & grass around the banks =====
  for (let i = 0; i < 7; i++) {
    reed(ctx, 1500 + i * 26 + Math.sin(i * 2.1) * 12, 760 + (i % 3) * 16, 150 + (i % 4) * 34, t, 11 + i, 0.92);
  }
  for (let i = 0; i < 5; i++) {
    reed(ctx, 420 + i * 20, 744 + (i % 2) * 14, 118 + (i % 3) * 22, t, 21 + i, 0.8);
  }
  const tufts: Array<[number, number, number, string, number]> = [
    [90, 880, 74, '#241c12', 31],
    [250, 830, 54, '#2c2216', 33],
    [330, 900, 64, '#1f180f', 35],
    [1640, 892, 76, '#221a11', 37],
    [1780, 846, 58, '#2a2015', 39],
    [1840, 940, 66, '#1c150e', 41],
    [690, 878, 46, '#2d2317', 43],
    [1300, 904, 52, '#211910', 45],
    [1420, 862, 44, '#2c2216', 47],
    [1180, 962, 60, '#19130d', 49],
  ];
  for (const [gx, gy, gs, gc, gseed] of tufts) grassTuft(ctx, gx, gy, gs, t, gc, gseed, 0.92);
  // stones near the water edge
  const stones: Array<[number, number, number, number]> = [
    [600, 836, 26, 13],
    [642, 846, 16, 8],
    [1384, 840, 24, 12],
    [1330, 856, 15, 8],
    [470, 790, 18, 9],
  ];
  for (const [sx, sy, rx, ry] of stones) {
    ctx.fillStyle = '#3a2c20';
    ctx.beginPath();
    ctx.ellipse(sx, sy, rx, ry, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,206,140,0.28)';
    ctx.beginPath();
    ctx.ellipse(sx - rx * 0.2, sy - ry * 0.4, rx * 0.6, ry * 0.4, 0, 0, TAU);
    ctx.fill();
  }

  // ===== crouching child at the water's edge =====
  crouchingChild(ctx, 556, 822, 1.3, t, 0.6 + 0.4 * Math.sin(t * 0.8));

  // warm dust motes / fireflies
  dots(ctx, t, 77, 26, { x0: 200, x1: 1720, y0: 500, y1: 860, color: '#ffe0a8', alpha: 0.3, minR: 0.7, maxR: 2.4, driftX: 10, driftY: -8, twinkle: 0.8 });
  // vignette
  ctx.fillStyle = radial(ctx, 960, 660, 260, 960, 620, 1220, [
    [0, 'rgba(0,0,0,0)'],
    [0.68, 'rgba(18,10,5,0.2)'],
    [1, 'rgba(7,4,2,0.74)'],
  ]);
  ctx.fillRect(0, 0, 1920, 1080);
  ctx.restore();
}

// ---------------------------------------------------------------------------
// P4: mother's embrace, night camp
// ---------------------------------------------------------------------------
function motherNight(ctx: CanvasRenderingContext2D, t: number, alpha: number): void {
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  fullGradient(ctx, [
    [0, '#020711'],
    [0.34, '#071a32'],
    [0.64, '#12283c'],
    [0.82, '#38281d'],
    [1, '#140c08'],
  ]);
  stars(ctx, t, 17, 190, 500, 0.85);
  cloudBand(ctx, 1020, 240, 620, 86, '#6f93ba', 0.14, 7);
  cloudBand(ctx, 1380, 320, 480, 68, '#6f93ba', 0.1, 12);
  // crescent moon
  glow(ctx, 1620, 175, 240, '#a9c9e8', 0.28);
  glow(ctx, 1620, 175, 110, '#d0e4f6', 0.34);
  ctx.fillStyle = 'rgba(235,241,240,0.86)';
  ctx.beginPath();
  ctx.arc(1620, 175, 36, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(6,18,36,0.92)';
  ctx.beginPath();
  ctx.arc(1636, 164, 33, 0, TAU);
  ctx.fill();
  // distant yurts
  const yurts: Array<[number, number, number]> = [
    [1500, 750, 0.62],
    [1760, 720, 0.46],
  ];
  for (const [yx, yy, ys] of yurts) {
    ctx.save();
    ctx.translate(yx, yy);
    ctx.scale(ys, ys);
    ctx.fillStyle = '#091420';
    ctx.beginPath();
    ctx.moveTo(-230, 0);
    ctx.quadraticCurveTo(-220, -180, 0, -236);
    ctx.quadraticCurveTo(220, -180, 230, 0);
    ctx.closePath();
    ctx.fill();
    // roof rim + lattice band
    ctx.strokeStyle = 'rgba(130,160,190,0.2)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-212, -30);
    ctx.quadraticCurveTo(-196, -176, -4, -232);
    ctx.quadraticCurveTo(190, -190, 212, -34);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(110,140,170,0.14)';
    ctx.lineWidth = 2.4;
    for (let k = -4; k <= 4; k++) {
      ctx.beginPath();
      ctx.moveTo(k * 12, -232);
      ctx.quadraticCurveTo(k * 46, -130, k * 62, 0);
      ctx.stroke();
    }
    // crown ring at the top
    ctx.strokeStyle = 'rgba(150,178,204,0.24)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(0, -236, 34, 9, 0, 0, TAU);
    ctx.stroke();
    // inner warm light from the door
    glow(ctx, 0, -20, 170, '#ffb359', 0.34);
    ctx.fillStyle = linear(ctx, 0, -128, 0, 0, [
      [0, '#ffd489'],
      [0.5, '#ee9a45'],
      [1, '#8a3c18'],
    ]);
    ctx.beginPath();
    ctx.moveTo(-32, 0);
    ctx.lineTo(-22, -110);
    ctx.quadraticCurveTo(0, -128, 24, -108);
    ctx.lineTo(34, 0);
    ctx.closePath();
    ctx.fill();
    // door frame + lattice
    ctx.strokeStyle = 'rgba(26,13,8,0.7)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, -118);
    ctx.lineTo(0, 0);
    ctx.moveTo(-28, -58);
    ctx.lineTo(30, -56);
    ctx.stroke();
    ctx.strokeStyle = '#0d1722';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-32, 0);
    ctx.lineTo(-22, -110);
    ctx.quadraticCurveTo(0, -128, 24, -108);
    ctx.lineTo(34, 0);
    ctx.stroke();
    ctx.restore();
  }
  // dunes
  dunes(ctx, [
    { y: 808, amp: 28, freq: 0.0021, phase: 0.3, color: '#151a20' },
    { y: 894, amp: 44, freq: 0.0026, phase: 1.4, color: '#0d1014' },
  ]);
  // campfire (left)
  const fireX = 372;
  const fireY = 858;
  glow(ctx, fireX, fireY - 40, 660, '#ff9e42', 0.42);
  glow(ctx, fireX, fireY - 20, 300, '#ffd17d', 0.5);
  // fire logs
  ctx.strokeStyle = '#170d08';
  ctx.lineWidth = 16;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(fireX - 70, fireY + 16);
  ctx.lineTo(fireX + 62, fireY - 6);
  ctx.moveTo(fireX - 52, fireY - 10);
  ctx.lineTo(fireX + 64, fireY + 16);
  ctx.stroke();
  flame(ctx, fireX, fireY - 4, 58, t, 3, ['#ffe4a8', '#ff8c3a']);
  flame(ctx, fireX - 34, fireY - 2, 32, t + 1.1, 5, ['#ffe4a8', '#ff7a2d']);
  flame(ctx, fireX + 34, fireY - 1, 38, t + 2.2, 8, ['#ffe4a8', '#ff8a36']);

  // sparks
  for (let i = 0; i < 26; i++) {
    const ph = (t * (0.16 + rand(41, i) * 0.22) + rand(42, i)) % 1;
    const px = fireX + Math.sin(i * 4.2 + t * 0.8) * 90 * ph + (rand(43, i) - 0.5) * 180 * ph;
    const py = fireY - 40 - ph * 420;
    ctx.fillStyle = rgba(i % 3 ? '#ffc263' : '#ff7c35', (1 - ph) * 0.8);
    ctx.beginPath();
    ctx.arc(px, py, 1.6 + rand(44, i) * 2.6, 0, TAU);
    ctx.fill();
  }

  // mother and child, large
  const hug = lerp(0.26, 1.0, smoothstep(33.75, 34.95, t));
  const zoom = 1 + 0.055 * smoothstep(31.8, 35.7, t);
  ctx.save();
  ctx.translate(1010, 690);
  ctx.scale(zoom, zoom);
  ctx.translate(-1010, -690);
  // warm edge from fire
  motherAndChild(ctx, 1040, 934, 2.24, {
    hug,
    color: '#4b3528',
    color2: '#140d0b',
    rim: '#ffd08a',
    rimAlpha: 0.86,
    t,
  });
  ctx.restore();

  // sigh: a pale breath curling up and away from the mother's lips
  const sighA = smoothstep(32.0, 32.8, t) * (1 - smoothstep(34.1, 34.7, t));
  if (sighA > 0.01) {
    const p = clamp((t - 31.95) / 2.6);
    ctx.save();
    ctx.globalAlpha = sighA * 0.62;
    ctx.lineCap = 'round';
    for (let k = 0; k < 3; k++) {
      const x0 = 1002 - p * (108 + k * 24);
      const y0 = 486 - p * (138 + k * 24) - k * 14;
      ctx.strokeStyle = `rgba(236,222,198,${0.34 - k * 0.08})`;
      ctx.lineWidth = 7 - k * 1.6;
      ctx.beginPath();
      ctx.moveTo(1082, 548 + k * 4);
      ctx.bezierCurveTo(1058 - p * 22, 528 - k * 8, x0 + 46 + Math.sin(t * 1.6 + k) * 12, y0 + 30, x0, y0 + Math.sin(t * 2.2 + k) * 14);
      ctx.stroke();
    }
    ctx.restore();
  }
  // warm dust motes
  dots(ctx, t, 54, 34, { x0: 250, x1: 1250, y0: 300, y1: 860, color: '#ffd28c', alpha: 0.4, minR: 0.8, maxR: 2.8, driftX: 8, driftY: -12, twinkle: 0.8 });
  // vignette
  ctx.fillStyle = radial(ctx, 1020, 620, 300, 1020, 600, 1250, [
    [0, 'rgba(0,0,0,0)'],
    [0.7, 'rgba(2,4,8,0.3)'],
    [1, 'rgba(2,4,8,0.78)'],
  ]);
  ctx.fillRect(0, 0, 1920, 1080);
  ctx.restore();
}

// ---------------------------------------------------------------------------
// P5: looking up — deep blue sky, white eagle
// ---------------------------------------------------------------------------
function skyAndEagle(ctx: CanvasRenderingContext2D, t: number, alpha: number): void {
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  fullGradient(ctx, [
    [0, '#020c20'],
    [0.24, '#06234c'],
    [0.5, '#0c3d76'],
    [0.72, '#1d5e9a'],
    [0.88, '#6aa1c8'],
    [1, '#a9c5d2'],
  ]);
  // gentle bright aura — the sky feels huge
  glow(ctx, 1020, 420, 700, '#8fc4ee', 0.26);
  glow(ctx, 420, 220, 420, '#3f7cc0', 0.3);
  stars(ctx, t, 23, 110, 520, 0.6);
  // clouds sweeping slowly
  cloudBand(ctx, 260, 560, 660, 90, '#b9d9ee', 0.1, 4);
  cloudBand(ctx, 1100, 690, 720, 104, '#b9d9ee', 0.12, 8);
  cloudBand(ctx, 680, 250, 520, 70, '#b9d9ee', 0.06, 12);

  // eagle path: glides in from the right, arrives at center as the line is sung
  const ep = ease.inOutSine(clamp((t - 35.6) / 4.0));
  const ex = lerp(1580, 1010, ep) + Math.sin(t * 0.55) * 18;
  const ey = lerp(430, 338, ep) + Math.sin(t * 0.9 + 0.7) * 16;
  const rot = lerp(0.14, -0.05, ep) + Math.sin(t * 0.7) * 0.02;
  const span = lerp(250, 325, ep);

  // feather trail behind the eagle
  const trailA = smoothstep(36.1, 37.2, t);
  if (trailA > 0.01) {
    ctx.save();
    ctx.globalAlpha *= trailA * 0.55;
    for (let i = 0; i < 8; i++) {
      const p = i / 7;
      const fx = ex + 90 + p * 380 + Math.sin(t * 0.8 + i) * 18;
      const fy = ey + 46 + p * 96 + Math.sin(t * 1.1 + i * 1.5) * 24;
      feather(ctx, fx, fy, 24 + (i % 3) * 8, 0.5 + p * 0.7 + Math.sin(t + i) * 0.2, '#f8f2e6', 0.7 * (1 - p * 0.75));
    }
    ctx.restore();
  }
  // soft halo + god rays fanning out behind the eagle
  glow(ctx, ex + 24, ey + 8, 320, '#f3e7ca', 0.24);
  rays(ctx, ex + 20, ey + 6, 760, 18, '#cfe6fb', 0.2, t, 0.02, 5, 0.34);
  eagle(ctx, ex, ey, span, {
    flap: t * 1.9,
    rot,
    color: '#fbf7ee',
    glow: '#e8f4ff',
    glowAlpha: 0.55,
    alpha: clamp((t - 35.55) / 0.7, 0, 1) * lerp(0.86, 1, ep),
  });
  // sparkle feathers near the wing tip
  for (let i = 0; i < 6; i++) {
    const ph = (t * 0.32 + i * 0.17) % 1;
    const px = ex - 90 - ph * 190 + Math.sin(i * 3 + t) * 22;
    const py = ey + 44 + ph * 150 + Math.cos(i * 2 + t) * 18;
    ctx.fillStyle = rgba('#fff6e4', (1 - ph) * 0.7);
    ctx.beginPath();
    ctx.arc(px, py, 1.6 + (i % 3), 0, TAU);
    ctx.fill();
  }

  // small pair of far birds
  farBirds(ctx, t, 360, 430, 0.8, 4, 'rgba(230,241,250,0.5)');
  // drifting cloud sea near the horizon
  cloudBand(ctx, -60, 860, 760, 120, '#a9cbe6', 0.14, 17);
  cloudBand(ctx, 1120, 900, 900, 140, '#b9d6ec', 0.16, 23);
  cloudBand(ctx, 320, 760, 560, 84, '#a9cbe6', 0.08, 29);

  // dune horizon + mother and child looking up (small)
  ctx.fillStyle = '#071019';
  ctx.beginPath();
  ctx.moveTo(0, 1016);
  for (let x = 0; x <= 1920; x += 24) {
    ctx.lineTo(x, 1016 - 34 * Math.sin(x * 0.0018 + 0.7) - 12 * Math.sin(x * 0.005 + 2));
  }
  ctx.lineTo(1920, 1080);
  ctx.lineTo(0, 1080);
  ctx.closePath();
  ctx.fill();
  motherAndChild(ctx, 386, 1002, 0.78, {
    hug: 1,
    color: '#0a1119',
    color2: '#05080d',
    rim: '#a7c8e4',
    rimAlpha: 0.5,
    t,
  });
  // rim of horizon light
  ctx.strokeStyle = 'rgba(208,228,244,0.2)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let x = 0; x <= 1920; x += 24) {
    const y = 1016 - 34 * Math.sin(x * 0.0018 + 0.7) - 12 * Math.sin(x * 0.005 + 2);
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  // wind-combed grass along the dune ridge
  for (let i = 0; i < 16; i++) {
    const gx = 520 + i * 88 + Math.sin(i * 2.3) * 24;
    const gy = 1016 - 34 * Math.sin(gx * 0.0018 + 0.7) - 12 * Math.sin(gx * 0.005 + 2) + 4;
    grassTuft(ctx, gx, gy, 28 + (i % 4) * 9, t, '#0d1a26', 61 + i, 0.95);
  }

  // deep blue vignette
  ctx.fillStyle = radial(ctx, 980, 520, 320, 980, 520, 1250, [
    [0, 'rgba(0,0,0,0)'],
    [0.72, 'rgba(1,6,16,0.22)'],
    [1, 'rgba(1,4,10,0.7)'],
  ]);
  ctx.fillRect(0, 0, 1920, 1080);
  ctx.restore();
}

export function drawChildhood(f: Frame, t: number): void {
  const ctx = f.ctx;
  fillAll(ctx, '#04070d');

  // Crossfade windows
  const p1 = 1 - smoothstep(27.78, 28.16, t);
  const p2 = smoothstep(27.78, 28.16, t) * (1 - smoothstep(29.84, 30.18, t));
  const p3 = smoothstep(29.84, 30.18, t) * (1 - smoothstep(31.64, 32.0, t));
  const p4 = smoothstep(31.64, 32.0, t) * (1 - smoothstep(35.64, 36.02, t));
  const p5 = smoothstep(35.64, 36.02, t);

  if (p1 > 0.001) {
    ctx.save();
    ctx.globalAlpha = p1;
    // camera push during first phrase
    const z = lerp(1.0, 1.035, smoothstep(24.7, 27.9, t));
    ctx.translate(960, 520);
    ctx.scale(z, z);
    ctx.translate(-960, -520);
    desertDay(ctx, t, 1);
    ctx.restore();
  }
  if (p2 > 0.001) feastAndBlades(ctx, t, p2);
  if (p3 > 0.001) ripplePool(ctx, t, p3);
  if (p4 > 0.001) motherNight(ctx, t, p4);
  if (p5 > 0.001) skyAndEagle(ctx, t, p5);
}
