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
  roof,
  windLines,
  snow,
  flame as drawFlame,
} from '../art/common';
import { guoJing, farBirds } from '../art/figures';

function enemyHorizon(ctx: CanvasRenderingContext2D, t: number, x0: number, x1: number, horizonY: number, scale = 1, alpha = 1): void {
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  // distant black line
  ctx.fillStyle = 'rgba(6,11,18,0.9)';
  ctx.beginPath();
  ctx.moveTo(x0, horizonY + 40);
  for (let x = x0; x <= x1; x += 22) {
    ctx.lineTo(x, horizonY - 14 * Math.sin(x * 0.006 + 0.5) - 8 * Math.sin(x * 0.019));
  }
  ctx.lineTo(x1, horizonY + 80);
  ctx.lineTo(x0, horizonY + 80);
  ctx.closePath();
  ctx.fill();
  // forest of spears
  ctx.strokeStyle = 'rgba(5,9,15,0.88)';
  ctx.lineCap = 'round';
  for (let i = 0; i < 42; i++) {
    const sx = lerp(x0, x1, (i + rand(3, i) * 0.6) / 42);
    const base = horizonY + 18 + rand(4, i) * 20 * scale;
    const h = (48 + rand(5, i) * 68) * scale;
    const lean = (rand(6, i) - 0.5) * 16;
    ctx.lineWidth = 2.6 * scale;
    ctx.beginPath();
    ctx.moveTo(sx, base);
    ctx.lineTo(sx + lean, base - h);
    ctx.stroke();
    ctx.fillStyle = 'rgba(5,9,15,0.88)';
    ctx.beginPath();
    ctx.moveTo(sx + lean, base - h - 11 * scale);
    ctx.lineTo(sx + lean - 4 * scale, base - h + 2 * scale);
    ctx.lineTo(sx + lean + 4 * scale, base - h + 2 * scale);
    ctx.closePath();
    ctx.fill();
  }
  // war banners
  for (let i = 0; i < 7; i++) {
    const bx = lerp(x0 + 80, x1 - 80, (i + 0.3) / 7);
    const by = horizonY - 12 - rand(7, i) * 16 * scale;
    const bh = (90 + rand(8, i) * 52) * scale;
    const sway = Math.sin(t * 2 + i) * 0.08;
    ctx.strokeStyle = '#070b12';
    ctx.lineWidth = 5 * scale;
    ctx.beginPath();
    ctx.moveTo(bx, by + 30);
    ctx.lineTo(bx, by - bh);
    ctx.stroke();
    ctx.save();
    ctx.translate(bx, by - bh);
    ctx.rotate(sway);
    ctx.fillStyle = i % 3 === 0 ? 'rgba(74,20,18,0.92)' : 'rgba(10,16,24,0.94)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(62 * scale, 10 * scale);
    ctx.lineTo(42 * scale, 30 * scale);
    ctx.lineTo(2 * scale, 54 * scale);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(224,185,110,0.25)';
    ctx.lineWidth = 1.6 * scale;
    ctx.stroke();
    ctx.restore();
  }
  // torches & campfire dots
  for (let i = 0; i < 18; i++) {
    const fx = lerp(x0 + 30, x1 - 30, rand(9, i));
    const fy = horizonY + 12 + rand(10, i) * 24 * scale;
    const fl = 0.6 + 0.4 * Math.sin(t * (5 + rand(11, i) * 5) + i);
    glow(ctx, fx, fy, (28 + rand(12, i) * 26) * scale * (0.8 + fl * 0.3), '#ff9842', 0.42 * fl);
    ctx.fillStyle = 'rgba(255,186,98,0.85)';
    ctx.beginPath();
    ctx.ellipse(fx, fy, 2.6 * scale, 4.2 * scale, 0, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function officialSil(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, idx: number, t: number, flip = false): void {
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  ctx.scale(s, s);
  const dismiss = Math.sin(t * (1.7 + (idx % 2) * 0.5) + idx * 1.6) * 0.5 + 0.5;
  const g = ctx.createLinearGradient(-80, -300, 80, 20);
  g.addColorStop(0, '#2a3039');
  g.addColorStop(0.6, '#161a20');
  g.addColorStop(1, '#090b0f');
  // long official robe
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-84, 4);
  ctx.quadraticCurveTo(-94, -120, -60, -206);
  ctx.quadraticCurveTo(-26, -252, 22, -244);
  ctx.quadraticCurveTo(68, -226, 86, -146);
  ctx.quadraticCurveTo(106, -56, 112, 4);
  ctx.closePath();
  ctx.fill();
  // official hat with wings
  ctx.fillStyle = '#0e1014';
  ctx.beginPath();
  ctx.roundRect(-36, -330, 72, 56, 8);
  ctx.fill();
  ctx.fillRect(-106, -306, 58, 10);
  ctx.fillRect(48, -306, 58, 10);
  ctx.beginPath();
  ctx.ellipse(0, -282, 34, 38, 0, 0, TAU);
  ctx.fill();
  // face/skin hint
  ctx.fillStyle = '#a77d5e';
  ctx.beginPath();
  ctx.ellipse(0, -282, 25, 29, 0, 0, TAU);
  ctx.fill();
  // mouth open / laughing
  ctx.fillStyle = '#2a1712';
  ctx.beginPath();
  ctx.ellipse(-4, -268, 7, 4 + dismiss * 3, 0, 0, TAU);
  ctx.fill();
  // dismissive sleeve/arm raised
  const dir = idx % 2 === 0 ? 1 : -1;
  const handX = dir * (88 + dismiss * 22);
  const handY = -196 - dismiss * 64;
  ctx.strokeStyle = '#20252d';
  ctx.lineWidth = 34;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(dir * 44, -196);
  ctx.quadraticCurveTo(dir * (72 + dismiss * 20), -180, handX, handY);
  ctx.stroke();
  ctx.fillStyle = '#a77d5e';
  ctx.beginPath();
  ctx.ellipse(handX + dir * 8, handY - 4, 14, 12, 0, 0, TAU);
  ctx.fill();
  // sleeve edge
  ctx.strokeStyle = 'rgba(232,192,122,0.4)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(handX - 12, handY + 14);
  ctx.lineTo(handX + 12, handY - 2);
  ctx.stroke();
  // warm rim
  ctx.strokeStyle = 'rgba(255,186,106,0.46)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(22, -244);
  ctx.quadraticCurveTo(68, -226, 86, -146);
  ctx.stroke();
  ctx.restore();
}

function warningScene(ctx: CanvasRenderingContext2D, t: number, alpha: number): void {
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  fullGradient(ctx, [
    [0, '#040914'],
    [0.3, '#0b1c33'],
    [0.58, '#17344f'],
    [0.75, '#394b58'],
    [0.82, '#1c2630'],
    [1, '#080c12'],
  ]);
  stars(ctx, t, 21, 110, 420, 0.46);
  // fading dusk / snow clouds
  cloudBand(ctx, 160, 260, 700, 96, '#9bb7cd', 0.18, 4);
  cloudBand(ctx, 980, 190, 700, 100, '#9bb7cd', 0.14, 9);
  // distant mountains
  ctx.fillStyle = 'rgba(13,27,42,0.76)';
  ctx.beginPath();
  ctx.moveTo(0, 650);
  for (let x = 0; x <= 1920; x += 26) {
    ctx.lineTo(x, 646 - 90 * Math.abs(Math.sin(x * 0.0021 + 0.8)) ** 1.3 - 20 * Math.sin(x * 0.008));
  }
  ctx.lineTo(1920, 760);
  ctx.lineTo(0, 760);
  ctx.closePath();
  ctx.fill();

  // horizon glow of fires
  const fg = ctx.createLinearGradient(0, 520, 0, 760);
  fg.addColorStop(0, 'rgba(255,130,54,0)');
  fg.addColorStop(0.72, 'rgba(255,130,54,0.2)');
  fg.addColorStop(1, 'rgba(255,130,54,0)');
  ctx.fillStyle = fg;
  ctx.fillRect(0, 520, 1920, 260);
  enemyHorizon(ctx, t, 380, 1920, 692, 1, 1);

  // snowy ground
  ctx.fillStyle = linear(ctx, 0, 744, 0, 1080, [
    [0, '#273746'],
    [0.28, '#1c2a37'],
    [1, '#070c12'],
  ]);
  ctx.beginPath();
  ctx.moveTo(0, 820);
  ctx.quadraticCurveTo(460, 770, 960, 810);
  ctx.quadraticCurveTo(1460, 850, 1920, 792);
  ctx.lineTo(1920, 1080);
  ctx.lineTo(0, 1080);
  ctx.closePath();
  ctx.fill();
  // snow highlights
  ctx.strokeStyle = 'rgba(200,220,236,0.2)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.ellipse(360 + i * 390, 876 + (i % 2) * 42, 240, 22, -0.03, 0.06, Math.PI - 0.1);
    ctx.stroke();
  }

  // city gate tower silhouette on the left
  ctx.save();
  ctx.translate(300, 742);
  // wall
  ctx.fillStyle = '#111d2a';
  ctx.fillRect(-330, -130, 660, 210);
  // brick lines
  ctx.strokeStyle = 'rgba(152,177,198,0.12)';
  ctx.lineWidth = 2.5;
  for (let r = 0; r < 4; r++) {
    ctx.beginPath();
    ctx.moveTo(-330, -100 + r * 40);
    ctx.lineTo(330, -100 + r * 40);
    ctx.stroke();
  }
  roof(ctx, 0, -126, 740, 134, '#0c1824', { ridge: '#7e91a2', tiles: true, curve: 0.34 });
  roof(ctx, 0, -238, 470, 108, '#0f1d2b', { ridge: '#8b9fb0', tiles: true, curve: 0.32 });
  // gate tower windows warm
  for (const wx of [-64, 0, 64]) {
    glow(ctx, wx, -176, 48, '#ffb45b', 0.36);
    ctx.fillStyle = 'rgba(243,169,86,0.86)';
    ctx.fillRect(wx - 14, -194, 28, 36);
  }
  // beacon fire on tower
  glow(ctx, 226, -310, 170, '#ff9643', 0.5);
  flame(ctx, 226, -258, 42, t, 3, ['#ffe1a6', '#ff8238']);
  flame(ctx, 196, -256, 26, t + 0.8, 5, ['#ffe1a6', '#ff7c32']);
  ctx.restore();

  // Guo Jing, in the foreground, hat and cloak, facing right toward the officials
  const gx = 640;
  const gy = 954;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.beginPath();
  ctx.ellipse(gx + 20, gy - 4, 130, 22, 0, 0, TAU);
  ctx.fill();
  guoJing(ctx, gx, gy, 1.5, {
    color: '#2e4155',
    color2: '#0d1620',
    rim: '#cbe4fb',
    rimAlpha: 0.72,
    hat: true,
    cloak: true,
    flip: true,
    t,
    phase: 0.5,
  });
  // pointing / warning arm (to the right)
  const pointY = gy - 310 + Math.sin(t * 2.4) * 10;
  ctx.strokeStyle = '#2b3c4e';
  ctx.lineWidth = 34;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(gx + 44, gy - 258);
  ctx.quadraticCurveTo(gx + 104, gy - 268, gx + 152, pointY);
  ctx.stroke();
  ctx.fillStyle = '#c59770';
  ctx.beginPath();
  ctx.ellipse(gx + 162, pointY - 2, 17, 14, -0.3, 0, TAU);
  ctx.fill();
  // index finger pointing at the enemy
  ctx.strokeStyle = '#c59770';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(gx + 170, pointY - 6);
  ctx.lineTo(gx + 202, pointY - 18);
  ctx.stroke();
  // cold rim on him + small chest warmth
  glow(ctx, gx - 20, gy - 222, 42, '#ffb55a', 0.46 + 0.12 * Math.sin(t * 3));
  ctx.restore();

  // warning ink words blowing away and turning into scraps
  for (let i = 0; i < 20; i++) {
    const ph = (t * (0.42 + rand(21, i) * 0.26) + rand(22, i)) % 1;
    const sx = gx + 62;
    const sy = gy - 404;
    const px = sx + ph * (300 + rand(23, i) * 260) + Math.sin(ph * 8 + i) * 34;
    const py = sy - ph * 150 + ph * ph * 190 + Math.sin(i * 2.4) * 40;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(ph * 5 + i);
    ctx.globalAlpha = (1 - ph) * 0.82;
    if (ph < 0.42) {
      ctx.font = font(30 + (i % 3) * 8, 700, FONT.serif);
      ctx.fillStyle = i % 4 === 0 ? '#d9e8f4' : '#e8dcc6';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const chars = ['危', '敵', '襄', '陽', '急', '報', '！'];
      ctx.fillText(chars[i % chars.length], 0, 0);
    } else {
      ctx.fillStyle = 'rgba(210,224,236,0.72)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 11, 4.5, 0, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  // skeptical officials on the right, turning away, waving sleeves
  officialSil(ctx, 1160, 946, 1.34, 0, t, true);
  officialSil(ctx, 1400, 962, 1.44, 1, t, true);
  officialSil(ctx, 1656, 944, 1.3, 2, t, true);
  // warm lantern glow near them
  glow(ctx, 1280, 720, 240, '#ffad58', 0.2);
  // one of them holds a wine cup
  ctx.fillStyle = '#d5ad73';
  ctx.beginPath();
  ctx.moveTo(1272, 700);
  ctx.lineTo(1308, 700);
  ctx.lineTo(1300, 738);
  ctx.lineTo(1280, 738);
  ctx.closePath();
  ctx.fill();

  // wind & snow
  windLines(ctx, t, 31, 9, { color: '#d7e7f2', alpha: 0.26, speed: 680, width: 3, y0: 470, y1: 860, dir: 1 });
  snow(ctx, t, 17, 110, { alpha: 0.78, speed: 82, wind: 40, size: 2.1 });
  // dark blue vignette
  ctx.fillStyle = radial(ctx, 960, 540, 360, 960, 540, 1260, [
    [0, 'rgba(0,0,0,0)'],
    [0.7, 'rgba(2,5,10,0.2)'],
    [1, 'rgba(2,5,10,0.8)'],
  ]);
  ctx.fillRect(0, 0, 1920, 1080);
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Part B: the martial world gossips; nobody believes half a sentence
// ---------------------------------------------------------------------------
function speechCloud(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, t: number, seed: number, alpha = 1): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  // cloud body
  const g = ctx.createLinearGradient(x, y - h / 2, x, y + h / 2);
  g.addColorStop(0, 'rgba(236,220,192,0.22)');
  g.addColorStop(1, 'rgba(190,160,122,0.06)');
  ctx.fillStyle = g;
  ctx.strokeStyle = 'rgba(240,220,186,0.22)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - h / 2, w, h, h / 2);
  ctx.fill();
  ctx.stroke();
  // small tail
  ctx.beginPath();
  ctx.moveTo(x - w * 0.16, y + h / 2 - 2);
  ctx.lineTo(x - w * 0.24, y + h / 2 + 26);
  ctx.lineTo(x - w * 0.04, y + h / 2 - 2);
  ctx.closePath();
  ctx.fillStyle = 'rgba(214,191,158,0.18)';
  ctx.fill();
  // scribble lines inside, animated like chatter
  ctx.strokeStyle = 'rgba(245,228,200,0.6)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (let r = 0; r < 3; r++) {
    const yy = y - h * 0.2 + r * h * 0.2;
    ctx.beginPath();
    let first = true;
    const wob = Math.sin(t * 3.2 + seed + r * 1.7) * 4;
    for (let k = 0; k < 5; k++) {
      const px = x - w * 0.34 + (k / 4) * w * 0.68;
      const py = yy + wob + (k % 2 ? 5 : -5) + Math.sin(k * 2.3 + seed) * 4;
      if (first) {
        ctx.moveTo(px, py);
        first = false;
      } else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function gossipWindow(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, t: number, alpha: number): void {
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, TAU);
  ctx.clip();
  // night sky through the round window
  const g = ctx.createLinearGradient(0, cy - r, 0, cy + r);
  g.addColorStop(0, '#07152a');
  g.addColorStop(0.55, '#123657');
  g.addColorStop(1, '#264452');
  ctx.fillStyle = g;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  stars(ctx, t, 51, 50, cy + r * 0.3, 0.74);
  // far enemy fires
  glow(ctx, cx + r * 0.25, cy + r * 0.28, r * 0.8, '#ff9745', 0.46);
  enemyHorizon(ctx, t, cx - r * 0.92, cx + r * 0.95, cy + r * 0.34, 0.78, 0.92);
  snow(ctx, t, 53, 34, { alpha: 0.6, speed: 42, wind: 16, size: 1.8 });
  // vignette inside
  ctx.fillStyle = radial(ctx, cx, cy, r * 0.4, cx, cy, r, [
    [0, 'rgba(0,0,0,0)'],
    [1, 'rgba(2,5,10,0.66)'],
  ]);
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  ctx.restore();
  // frame
  ctx.save();
  ctx.strokeStyle = '#1d100a';
  ctx.lineWidth = 34;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 8, 0, TAU);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(226,186,114,0.48)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 4, 0, TAU);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(28,16,10,0.9)';
  ctx.lineWidth = 10;
  // simple lattice cross
  ctx.beginPath();
  ctx.moveTo(cx - r, cy);
  ctx.lineTo(cx + r, cy);
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx, cy + r);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(228,190,124,0.28)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - r, cy);
  ctx.lineTo(cx + r, cy);
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx, cy + r);
  ctx.stroke();
  ctx.restore();
}

function gossipHall(ctx: CanvasRenderingContext2D, t: number, alpha: number): void {
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  fullGradient(ctx, [
    [0, '#120b08'],
    [0.34, '#2c190f'],
    [0.62, '#4a2a16'],
    [0.84, '#26130c'],
    [1, '#0d0807'],
  ]);
  glow(ctx, 880, 390, 700, '#ffb35c', 0.2);

  // wall lattice / beams
  ctx.fillStyle = 'rgba(10,6,4,0.42)';
  for (let i = 0; i < 4; i++) ctx.fillRect(0, 180 + i * 190, 1920, 18);
  for (const px of [90, 1630, 1860]) {
    ctx.fillStyle = '#1b0e09';
    ctx.fillRect(px - 18, 0, 36, 1080);
  }
  // ceiling
  ctx.fillStyle = '#0f0806';
  ctx.fillRect(0, 0, 1920, 84);
  ctx.fillStyle = '#28150d';
  for (let i = 0; i < 3; i++) ctx.fillRect(0, 20 + i * 22, 1920, 8);

  // round window on the right, overlooking the unheeded war
  gossipWindow(ctx, 1330, 378, 224, t, 1);
  // warm lantern near window
  for (const [lx, ly, sd] of [[1030, 240, 2], [1670, 300, 5], [250, 250, 7]] as Array<[number, number, number]>) {
    ctx.strokeStyle = '#180c08';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(lx, 84);
    ctx.lineTo(lx, ly - 34);
    ctx.stroke();
    glow(ctx, lx, ly, 140, '#ffad55', 0.4 + 0.04 * Math.sin(t * 2 + sd));
    ctx.fillStyle = '#df9340';
    ctx.beginPath();
    ctx.ellipse(lx, ly, 24, 34, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,240,198,0.7)';
    ctx.beginPath();
    ctx.ellipse(lx - 4, ly, 8, 17, 0, 0, TAU);
    ctx.fill();
  }
  // shadow of a world ignoring the window: big foreground crowd of gossipers
  // two clusters of silhouettes, animated bobbing/leaning
  const clusters: Array<[number, number, number, number]> = [
    [520, 838, 1.18, 0],
    [640, 862, 1.08, 1],
    [790, 834, 1.22, 2],
    [930, 862, 1.05, 3],
    [1080, 840, 1.15, 4],
    [1600, 860, 1.16, 5],
    [1740, 848, 1.06, 6],
  ];
  for (const [px, py, ps, idx] of clusters) {
    ctx.save();
    ctx.translate(px, py);
    ctx.scale(ps, ps);
    const lean = Math.sin(t * (2 + (idx % 3) * 0.4) + idx * 1.7) * 0.045;
    ctx.rotate(lean);
    // robe mound
    const rg = ctx.createLinearGradient(-80, -240, 70, 20);
    rg.addColorStop(0, '#24160f');
    rg.addColorStop(0.6, '#140c09');
    rg.addColorStop(1, '#090605');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(-96, 14);
    ctx.quadraticCurveTo(-104, -82, -66, -166);
    ctx.quadraticCurveTo(-34, -218, 8, -214);
    ctx.quadraticCurveTo(58, -202, 82, -132);
    ctx.quadraticCurveTo(104, -58, 108, 14);
    ctx.closePath();
    ctx.fill();
    // head + hat / topknot
    ctx.fillStyle = '#1f140f';
    ctx.beginPath();
    ctx.ellipse(0, -246, 34, 38, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#0d0908';
    if (idx % 3 === 0) {
      ctx.beginPath();
      ctx.moveTo(-70, -274);
      ctx.quadraticCurveTo(0, -330, 70, -274);
      ctx.quadraticCurveTo(0, -254, -70, -274);
      ctx.closePath();
      ctx.fill();
    } else if (idx % 3 === 1) {
      ctx.beginPath();
      ctx.arc(0, -290, 18, 0, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(0, -272, 36, 16, 0, 0, TAU);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.roundRect(-32, -300, 64, 40, 8);
      ctx.fill();
      ctx.fillRect(-90, -278, 48, 8);
      ctx.fillRect(42, -278, 48, 8);
    }
    // whispering arm raised toward the neighbor
    const hx = (idx % 2 ? 1 : -1) * (72 + 18 * Math.sin(t * 3.2 + idx));
    const hy = -170 - 30 * Math.sin(t * 2.2 + idx * 1.2);
    ctx.strokeStyle = '#1c120d';
    ctx.lineWidth = 30;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo((idx % 2 ? 1 : -1) * 36, -160);
    ctx.quadraticCurveTo((idx % 2 ? 1 : -1) * 78, -170, hx, hy);
    ctx.stroke();
    ctx.fillStyle = '#a97c5b';
    ctx.beginPath();
    ctx.ellipse(hx + (idx % 2 ? 6 : -6), hy - 4, 15, 12, 0, 0, TAU);
    ctx.fill();
    // warm rim
    ctx.strokeStyle = 'rgba(255,184,100,0.46)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(8, -214);
    ctx.quadraticCurveTo(58, -202, 82, -132);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -246, 34, -1.8, -0.4);
    ctx.stroke();
    ctx.restore();
  }

  // speech clouds full of babble
  const bubbles: Array<[number, number, number, number, number]> = [
    [520, 464, 170, 62, 0.2],
    [758, 430, 196, 70, 1.3],
    [960, 482, 176, 64, 2.1],
    [1094, 410, 160, 58, 3.0],
    [1600, 458, 180, 64, 1.7],
    [1712, 398, 150, 56, 2.6],
    [650, 560, 150, 54, 4.0],
  ];
  bubbles.forEach(([bx, by, bw, bh, ph], i) => {
    const bob = Math.sin(t * (1.4 + (i % 3) * 0.3) + ph) * 7;
    speechCloud(ctx, bx, by + bob, bw, bh, t, 10 + i, 0.92);
  });

  // low table with wine and scrolls in front-left
  ctx.fillStyle = '#180c08';
  ctx.beginPath();
  ctx.roundRect(250, 846, 520, 46, 10);
  ctx.fill();
  ctx.fillStyle = '#6a3c20';
  ctx.beginPath();
  ctx.roundRect(240, 834, 540, 18, 6);
  ctx.fill();
  for (let i = 0; i < 4; i++) {
    glow(ctx, 330 + i * 110, 814, 46, '#ffbf6e', 0.26);
    ctx.fillStyle = '#d9b579';
    ctx.beginPath();
    ctx.moveTo(310 + i * 110, 786);
    ctx.lineTo(350 + i * 110, 786);
    ctx.lineTo(342 + i * 110, 824);
    ctx.lineTo(318 + i * 110, 824);
    ctx.closePath();
    ctx.fill();
  }
  // ignored scroll / warning on the table
  ctx.save();
  ctx.translate(603, 836);
  ctx.rotate(-0.14);
  ctx.fillStyle = '#d9c8a8';
  ctx.fillRect(-70, -9, 140, 18);
  ctx.fillStyle = '#b5392a';
  ctx.fillRect(42, -11, 22, 22);
  ctx.restore();

  // real Guo Jing at left foreground, holding his warning, drowned out
  ctx.save();
  ctx.translate(222, 990);
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.beginPath();
  ctx.ellipse(16, 4, 140, 24, 0, 0, TAU);
  ctx.fill();
  guoJing(ctx, 0, 0, 1.36, {
    color: '#2c3e52',
    color2: '#0d151f',
    rim: '#bcdcf6',
    rimAlpha: 0.58,
    cloak: true,
    t,
    phase: 0.5,
  });
  // warning scroll in his hand
  ctx.save();
  ctx.translate(-52, -196);
  ctx.rotate(0.28 + Math.sin(t * 1.8) * 0.03);
  ctx.fillStyle = '#e4d4b4';
  ctx.fillRect(-22, -64, 44, 128);
  ctx.fillStyle = '#8f2a20';
  ctx.fillRect(-12, -54, 24, 24);
  ctx.fillStyle = 'rgba(40,24,16,0.6)';
  for (let k = 0; k < 3; k++) ctx.fillRect(-12, -12 + k * 20, 24, 5);
  ctx.restore();
  // cold blue rim from window side
  ctx.globalCompositeOperation = 'screen';
  glow(ctx, 80, 640, 130, '#7fb3e1', 0.12);
  ctx.restore();

  // dark scrims/vignette
  ctx.fillStyle = linear(ctx, 0, 780, 0, 1080, [
    [0, 'rgba(6,4,3,0)'],
    [0.5, 'rgba(6,4,3,0.46)'],
    [1, 'rgba(6,4,3,0.9)'],
  ]);
  ctx.fillRect(0, 760, 1920, 320);
  ctx.fillStyle = linear(ctx, 0, 0, 760, 0, [
    [0, 'rgba(5,4,4,0.5)'],
    [1, 'rgba(5,4,4,0)'],
  ]);
  ctx.fillRect(0, 0, 780, 1080);
  ctx.fillStyle = radial(ctx, 930, 520, 360, 930, 520, 1260, [
    [0, 'rgba(0,0,0,0)'],
    [0.7, 'rgba(3,3,4,0.2)'],
    [1, 'rgba(3,3,4,0.8)'],
  ]);
  ctx.fillRect(0, 0, 1920, 1080);
  ctx.restore();
}

export function drawWarning(f: Frame, t: number): void {
  const ctx = f.ctx;
  fillAll(ctx, '#05080d');
  // Part A: 116.316 → 120.087
  if (t < 120.32) {
    const outA = 1 - smoothstep(119.86, 120.25, t);
    warningScene(ctx, t, outA);
  }
  // Part B: 120.087 → 124.057
  if (t > 119.8) {
    const a = smoothstep(119.86, 120.25, t);
    gossipHall(ctx, t, a);
  }
}
