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
  steam,
  embers,
  pine,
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
  const dismiss = 0.5 + 0.5 * Math.sin(t * (1.9 + (idx % 2) * 0.45) + idx * 1.6);
  const talk = 0.5 + 0.5 * Math.sin(t * 8 + idx * 2.1);
  const sway = Math.sin(t * 1.3 + idx * 1.2) * 0.018;
  const robeTone = idx === 0 ? ['#3c3a52', '#232437', '#0d0f18'] : idx === 1 ? ['#3c3148', '#241c30', '#0e0a16'] : ['#2a3c4c', '#182532', '#0a0f16'];
  ctx.rotate(-0.02 + sway);

  // ===== long official robe (wide, leaning back a little) =====
  const robeG = ctx.createLinearGradient(-96, -320, 104, 12);
  robeG.addColorStop(0, robeTone[0]);
  robeG.addColorStop(0.42, robeTone[1]);
  robeG.addColorStop(1, robeTone[2]);
  const robePath = () => {
    ctx.beginPath();
    ctx.moveTo(-86, 8);
    ctx.quadraticCurveTo(-100, -92, -70, -196);
    ctx.quadraticCurveTo(-42, -256, 18, -252);
    ctx.quadraticCurveTo(78, -236, 94, -146);
    ctx.quadraticCurveTo(116, -56, 122, 8);
    ctx.quadraticCurveTo(20, 22, -86, 8);
    ctx.closePath();
  };
  ctx.fillStyle = robeG;
  robePath();
  ctx.fill();
  ctx.save();
  robePath();
  ctx.clip();
  // warm rim from the left (Guo Jing's side / city fires)
  ctx.fillStyle = linear(ctx, -96, 0, -20, 0, [
    [0, 'rgba(255,180,100,0.3)'],
    [1, 'rgba(255,180,100,0)'],
  ]);
  ctx.fillRect(-110, -270, 110, 300);
  // deep folds
  ctx.strokeStyle = 'rgba(4,6,10,0.45)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-36, -206);
  ctx.quadraticCurveTo(-52, -110, -62, 8);
  ctx.moveTo(26, -214);
  ctx.quadraticCurveTo(40, -110, 48, 10);
  ctx.moveTo(62, -190);
  ctx.quadraticCurveTo(84, -96, 92, 6);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(220,196,156,0.16)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-46, -200);
  ctx.quadraticCurveTo(-62, -108, -72, 2);
  ctx.stroke();
  // gold hem band
  ctx.strokeStyle = rgba(C.goldPale, 0.34);
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-88, -10);
  ctx.quadraticCurveTo(18, 4, 122, -8);
  ctx.stroke();
  ctx.restore();

  // round collar + rank badge (补子) on the chest
  ctx.strokeStyle = 'rgba(232,208,164,0.4)';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(2, -246, 30, 0.25, Math.PI - 0.25);
  ctx.stroke();
  ctx.fillStyle = 'rgba(30,40,58,0.9)';
  ctx.beginPath();
  ctx.roundRect(-44, -208, 54, 50, 4);
  ctx.fill();
  ctx.strokeStyle = rgba(C.goldBright, 0.65);
  ctx.lineWidth = 3;
  ctx.strokeRect(-41, -205, 48, 44);
  // stylized white crane on the badge
  ctx.fillStyle = 'rgba(236,232,216,0.82)';
  ctx.beginPath();
  ctx.ellipse(-18, -182, 11, 6, -0.3, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(236,232,216,0.82)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-26, -184);
  ctx.quadraticCurveTo(-30, -196, -24, -194);
  ctx.stroke();
  // belt with jade plaques
  ctx.fillStyle = '#0d1118';
  ctx.beginPath();
  ctx.roundRect(-70, -152, 150, 16, 3);
  ctx.fill();
  ctx.fillStyle = rgba(C.goldBright, 0.8);
  ctx.beginPath();
  ctx.roundRect(-24, -153, 26, 18, 3);
  ctx.fill();
  ctx.fillStyle = '#7fb9a8';
  ctx.beginPath();
  ctx.roundRect(-19, -149, 16, 10, 2);
  ctx.fill();
  // hanging pouch / sash end
  ctx.fillStyle = '#141822';
  ctx.beginPath();
  ctx.moveTo(34, -138);
  ctx.lineTo(50, -134);
  ctx.lineTo(56, -60);
  ctx.lineTo(40, -66);
  ctx.closePath();
  ctx.fill();

  // ===== far sleeve hanging behind =====
  ctx.fillStyle = robeTone[2];
  ctx.beginPath();
  ctx.moveTo(70, -218);
  ctx.quadraticCurveTo(120, -180, 116, -108);
  ctx.quadraticCurveTo(100, -72, 74, -88);
  ctx.quadraticCurveTo(82, -150, 58, -196);
  ctx.closePath();
  ctx.fill();

  // ===== raised arm with broad sleeve, waving the warning away =====
  const dir = idx % 2 === 0 ? 1 : -1;
  const handX = dir * (106 + dismiss * 26);
  const handY = -214 - dismiss * 58;
  const elbowX = dir * (74 + dismiss * 14);
  const elbowY = -182 - dismiss * 8;
  ctx.strokeStyle = robeTone[1];
  ctx.lineWidth = 40;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(dir * 42, -206);
  ctx.quadraticCurveTo(elbowX, elbowY + 10, (elbowX + handX) / 2, (elbowY + handY) / 2);
  ctx.stroke();
  ctx.lineWidth = 30;
  ctx.beginPath();
  ctx.moveTo((elbowX + handX) / 2, (elbowY + handY) / 2);
  ctx.lineTo(handX, handY);
  ctx.stroke();
  // broad hanging sleeve drape
  ctx.fillStyle = robeTone[0];
  ctx.beginPath();
  ctx.moveTo((elbowX + handX) / 2 - dir * 8, (elbowY + handY) / 2 - 12);
  ctx.quadraticCurveTo((elbowX + handX) / 2 - dir * 30, (elbowY + handY) / 2 + 40, (elbowX + handX) / 2 - dir * 10, (elbowY + handY) / 2 + 86);
  ctx.quadraticCurveTo((elbowX + handX) / 2 + dir * 12, (elbowY + handY) / 2 + 40, (elbowX + handX) / 2 + dir * 8, (elbowY + handY) / 2 - 8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = rgba(C.goldPale, 0.5);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo((elbowX + handX) / 2 - dir * 2, (elbowY + handY) / 2 + 10);
  ctx.lineTo(handX - dir * 10, handY + 12);
  ctx.stroke();
  // hand: open palm pushing away (or cup for the third official)
  if (idx === 2) {
    // wine cup held up
    ctx.fillStyle = '#c99a6a';
    ctx.beginPath();
    ctx.ellipse(handX, handY, 15, 13, 0.2, 0, TAU);
    ctx.fill();
    glow(ctx, handX, handY - 28, 54, '#ffd07e', 0.42);
    ctx.fillStyle = linear(ctx, handX - 18, 0, handX + 18, 0, [[0, '#f5d391'], [0.5, '#d9a559'], [1, '#9a6a33']]);
    ctx.beginPath();
    ctx.moveTo(handX - 18, handY - 44);
    ctx.lineTo(handX + 18, handY - 44);
    ctx.quadraticCurveTo(handX + 14, handY - 22, handX + 9, handY - 16);
    ctx.lineTo(handX - 9, handY - 16);
    ctx.quadraticCurveTo(handX - 14, handY - 22, handX - 18, handY - 44);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,244,212,0.86)';
    ctx.beginPath();
    ctx.ellipse(handX, handY - 44, 18, 5.4, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,214,150,0.7)';
    ctx.beginPath();
    ctx.ellipse(handX, handY - 44, 12, 3.2, 0, 0, TAU);
    ctx.fill();
  } else {
    // dismissive open palm
    ctx.fillStyle = '#b48764';
    ctx.beginPath();
    ctx.ellipse(handX + dir * 8, handY - 4, 15, 13, dir * 0.3, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#b48764';
    ctx.lineWidth = 7;
    for (let k = 0; k < 3; k++) {
      ctx.beginPath();
      ctx.moveTo(handX + dir * (12 + k * 2), handY - 10 + k * 5);
      ctx.lineTo(handX + dir * (27 + k * 3), handY - 14 + k * 8);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,214,170,0.34)';
    ctx.beginPath();
    ctx.ellipse(handX + dir * 10, handY - 7, 8, 5, dir * 0.4, 0, TAU);
    ctx.fill();
  }

  // ===== head: haughty official gazing back over his shoulder =====
  ctx.save();
  ctx.translate(-2, -292);
  // head-wrap / hat back
  ctx.fillStyle = '#0c0e13';
  ctx.beginPath();
  ctx.ellipse(4, -6, 34, 32, 0.02, 0, TAU);
  ctx.fill();
  // neck
  ctx.fillStyle = '#9b7152';
  ctx.beginPath();
  ctx.roundRect(-13, 20, 30, 26, 8);
  ctx.fill();
  // face (3/4 profile turned left, toward Guo Jing)
  const faceG = ctx.createLinearGradient(-36, -20, 22, 28);
  faceG.addColorStop(0, '#d0a47c');
  faceG.addColorStop(0.55, '#b08461');
  faceG.addColorStop(1, '#7e5b42');
  ctx.fillStyle = faceG;
  ctx.beginPath();
  ctx.moveTo(-26, -16);
  ctx.bezierCurveTo(-16, -34, 16, -34, 28, -14);
  ctx.bezierCurveTo(34, 2, 28, 22, 14, 30);
  ctx.bezierCurveTo(0, 36, -18, 30, -28, 16);
  ctx.lineTo(-38, 4);
  ctx.quadraticCurveTo(-42, -2, -34, -4);
  ctx.closePath();
  ctx.fill();
  // jowl / double chin (well-fed official)
  ctx.fillStyle = 'rgba(150,100,72,0.5)';
  ctx.beginPath();
  ctx.ellipse(-10, 24, 16, 8, 0.12, 0, TAU);
  ctx.fill();
  // sideburn + hair at temple
  ctx.fillStyle = '#0e1015';
  ctx.beginPath();
  ctx.moveTo(20, -24);
  ctx.quadraticCurveTo(34, -8, 30, 14);
  ctx.quadraticCurveTo(22, 0, 12, -14);
  ctx.closePath();
  ctx.fill();
  // ear
  ctx.fillStyle = '#a67a58';
  ctx.beginPath();
  ctx.ellipse(24, 4, 6.5, 10, 0.2, 0, TAU);
  ctx.fill();
  // ===== official hat (展角幞头): rounded crown + two long stiff wings =====
  ctx.fillStyle = '#0b0d12';
  ctx.beginPath();
  ctx.moveTo(-36, -22);
  ctx.quadraticCurveTo(-40, -54, -8, -64);
  ctx.quadraticCurveTo(26, -70, 40, -40);
  ctx.quadraticCurveTo(46, -24, 40, -16);
  ctx.quadraticCurveTo(4, -26, -36, -22);
  ctx.closePath();
  ctx.fill();
  // raised back of cap
  ctx.beginPath();
  ctx.moveTo(-6, -60);
  ctx.quadraticCurveTo(4, -82, 20, -78);
  ctx.quadraticCurveTo(30, -70, 26, -56);
  ctx.closePath();
  ctx.fill();
  // long horizontal wings (one toward Guo Jing, one behind)
  ctx.strokeStyle = '#0b0d12';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-28, -34);
  ctx.lineTo(-104 - dismiss * 8, -38 - dismiss * 5);
  ctx.moveTo(30, -34);
  ctx.lineTo(106, -30 + dismiss * 4);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(190,150,90,0.38)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-30, -38);
  ctx.lineTo(-100 - dismiss * 8, -42 - dismiss * 5);
  ctx.stroke();
  // hat band
  ctx.strokeStyle = rgba(C.goldBright, 0.72);
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.moveTo(-36, -23);
  ctx.quadraticCurveTo(2, -28, 40, -17);
  ctx.stroke();
  ctx.fillStyle = '#7fb9a8';
  ctx.beginPath();
  ctx.arc(-10, -28, 4.6, 0, TAU);
  ctx.fill();

  // ===== face features: raised brow, squinting eye, moustache, laughing mouth =====
  ctx.strokeStyle = '#221610';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-28, -10);
  ctx.quadraticCurveTo(-20, -18, -8, -12);
  ctx.stroke();
  // squinting eye (disdainful arc)
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(-26, -2);
  ctx.quadraticCurveTo(-18, 2.4, -10, -1);
  ctx.stroke();
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-12, -8);
  ctx.lineTo(-6, -7);
  ctx.stroke();
  // nose
  ctx.strokeStyle = 'rgba(110,72,48,0.62)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-32, -4);
  ctx.quadraticCurveTo(-40, 4, -34, 8);
  ctx.lineTo(-28, 7);
  ctx.stroke();
  // moustache (two drooping strokes)
  ctx.strokeStyle = '#1d1411';
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(-30, 14);
  ctx.quadraticCurveTo(-22, 12, -14, 15);
  ctx.quadraticCurveTo(-22, 18, -32, 22);
  ctx.moveTo(-14, 15);
  ctx.quadraticCurveTo(-8, 14, -2, 17);
  ctx.stroke();
  // open mouth (laughing/talking)
  ctx.fillStyle = '#33130f';
  ctx.beginPath();
  ctx.ellipse(-20, 21, 9, 3.6 + talk * 3.6, 0.1, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(242,232,214,0.85)';
  ctx.beginPath();
  ctx.ellipse(-20, 18.6, 6.6, 1.6, 0, 0, TAU);
  ctx.fill();
  // goatee
  ctx.fillStyle = '#1d1512';
  ctx.beginPath();
  ctx.moveTo(-24, 31);
  ctx.quadraticCurveTo(-16, 44, -12, 64);
  ctx.quadraticCurveTo(-4, 46, -6, 30);
  ctx.closePath();
  ctx.fill();
  // cheek fold
  ctx.strokeStyle = 'rgba(90,56,36,0.4)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-2, 8);
  ctx.quadraticCurveTo(4, 16, 0, 24);
  ctx.stroke();
  ctx.restore();

  // ===== warm rim light on the left silhouette =====
  ctx.strokeStyle = 'rgba(255,186,106,0.5)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(18, -252);
  ctx.quadraticCurveTo(-42, -256, -70, -196);
  ctx.moveTo(-80, -150);
  ctx.quadraticCurveTo(-98, -80, -86, 6);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,186,106,0.42)';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.arc(-2, -292, 38, -2.3, -0.9);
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

  // city gate tower on the left: battlements, snow-capped roofs, glowing windows, beacon
  ctx.save();
  ctx.translate(300, 742);
  // main wall
  const wallG = ctx.createLinearGradient(0, -140, 0, 86);
  wallG.addColorStop(0, '#1c2c3c');
  wallG.addColorStop(0.5, '#12202d');
  wallG.addColorStop(1, '#0a121b');
  ctx.fillStyle = wallG;
  ctx.fillRect(-360, -132, 720, 220);
  // battlements
  for (let i = 0; i < 13; i++) {
    ctx.fillStyle = '#1b2b3b';
    ctx.fillRect(-356 + i * 56, -156, 34, 26);
    ctx.fillStyle = 'rgba(212,228,240,0.4)';
    ctx.fillRect(-356 + i * 56, -156, 34, 5);
  }
  // brick lines
  ctx.strokeStyle = 'rgba(150,176,198,0.13)';
  ctx.lineWidth = 2.4;
  for (let r = 0; r < 7; r++) {
    const yy = -120 + r * 28;
    ctx.beginPath();
    ctx.moveTo(-360, yy);
    ctx.lineTo(360, yy);
    for (let c = 0; c < 12; c++) {
      const xx = -344 + c * 62 + (r % 2) * 30;
      ctx.moveTo(xx, yy);
      ctx.lineTo(xx, yy + 28);
    }
    ctx.stroke();
  }
  // arched gate with warm light inside
  glow(ctx, 0, 30, 110, '#ffb45b', 0.36);
  ctx.fillStyle = '#0a1017';
  ctx.beginPath();
  ctx.moveTo(-64, 86);
  ctx.lineTo(-60, 18);
  ctx.quadraticCurveTo(0, -22, 60, 18);
  ctx.lineTo(64, 86);
  ctx.closePath();
  ctx.fill();
  // snow piled on top of the wall
  ctx.fillStyle = 'rgba(220,234,246,0.55)';
  ctx.beginPath();
  ctx.moveTo(-360, -132);
  ctx.quadraticCurveTo(-180, -146, 0, -136);
  ctx.quadraticCurveTo(180, -148, 360, -132);
  ctx.lineTo(360, -124);
  ctx.quadraticCurveTo(180, -138, 0, -126);
  ctx.quadraticCurveTo(-180, -136, -360, -124);
  ctx.closePath();
  ctx.fill();
  // lower roof: muted ridge to avoid a floating gold bar
  roof(ctx, 0, -130, 680, 128, '#0c1824', { ridge: '#22394c', tiles: true, curve: 0.34 });
  // upper storey with lattice windows
  ctx.fillStyle = '#142331';
  ctx.fillRect(-200, -252, 400, 84);
  for (let i = 0; i < 7; i++) {
    const wx = -164 + i * 55;
    glow(ctx, wx, -208, 40, '#ffb45b', 0.34);
    ctx.fillStyle = 'rgba(243,169,86,0.88)';
    ctx.beginPath();
    ctx.roundRect(wx - 15, -230, 30, 44, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(24,14,10,0.72)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(wx, -228);
    ctx.lineTo(wx, -188);
    ctx.moveTo(wx - 15, -208);
    ctx.lineTo(wx + 15, -208);
    ctx.stroke();
  }
  // upper roof with silver-blue ridge
  roof(ctx, 0, -250, 470, 112, '#0f1d2b', { ridge: '#8ea3b4', tiles: true, curve: 0.32 });
  // snow on the upper roof
  ctx.strokeStyle = 'rgba(224,238,248,0.72)';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-150, -326);
  ctx.quadraticCurveTo(0, -352, 150, -326);
  ctx.stroke();
  // beacon tower on the right end of the wall + flame + rising smoke
  ctx.fillStyle = '#0e1a26';
  ctx.fillRect(196, -284, 74, 132);
  ctx.fillStyle = '#16283a';
  ctx.fillRect(186, -300, 94, 22);
  ctx.fillStyle = 'rgba(224,238,248,0.5)';
  ctx.fillRect(186, -300, 94, 5);
  glow(ctx, 232, -322, 220, '#ff9643', 0.5);
  flame(ctx, 232, -296, 44, t, 3, ['#ffe1a6', '#ff8238']);
  flame(ctx, 204, -294, 28, t + 0.8, 5, ['#ffe1a6', '#ff7c32']);
  flame(ctx, 258, -294, 26, t + 1.7, 7, ['#ffe1a6', '#ff8238']);
  ctx.restore();
  // smoke from the beacon drifting right across the sky
  steam(ctx, 538, 404, 200, t, 3, 0.2, '#8fa5ba', 13);
  cloudBand(ctx, 560, 330, 520, 76, '#8ea4b8', 0.2, 19);
  // snow-laden pines flanking the wall
  pine(ctx, 52, 848, 0.86, '#081520', { seed: 3, lean: 0.2, highlight: 'rgba(190,216,238,0.34)' });
  pine(ctx, 678, 862, 0.7, '#081520', { seed: 7, lean: -0.1, highlight: 'rgba(190,216,238,0.34)' });
  // tiny defenders on the wall
  crowd(ctx, { x0: -34, x1: 260, yBase: 596, count: 5, seed: 31, color: '#0d1925', alpha: 0.9, minH: 52, maxH: 68, t, bob: 1, hats: 0.6, spears: 0.7, rim: '#ffb876', rimAlpha: 0.4 });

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
  const phrases = ['听说了吗', '不过如此', '运气罢了', '沽名钓誉', '谁知道呢', '浪得虚名', '呵呵呵呵', '也配称侠'];
  const txt = phrases[seed % phrases.length];
  ctx.save();
  ctx.globalAlpha *= alpha;
  // cloud body
  const g = ctx.createLinearGradient(x, y - h / 2, x, y + h / 2);
  g.addColorStop(0, 'rgba(240,224,196,0.26)');
  g.addColorStop(1, 'rgba(190,160,122,0.08)');
  ctx.fillStyle = g;
  ctx.strokeStyle = 'rgba(244,224,190,0.3)';
  ctx.lineWidth = 2.5;
  const fl = Math.sin(t * 2.6 + seed * 1.7) * 3;
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - h / 2 + fl, w, h, h / 2);
  ctx.fill();
  ctx.stroke();
  // small tail
  ctx.beginPath();
  ctx.moveTo(x - w * 0.16, y + h / 2 - 2 + fl);
  ctx.lineTo(x - w * 0.24, y + h / 2 + 24 + fl);
  ctx.lineTo(x - w * 0.04, y + h / 2 - 2 + fl);
  ctx.closePath();
  ctx.fillStyle = 'rgba(220,198,164,0.22)';
  ctx.fill();
  // real whispered words inside
  ctx.font = font(Math.min(38, h * 0.58), 600, FONT.serif);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(250,236,210,0.86)';
  ctx.fillText(txt, x, y + 1 + fl);
  // trailing dots for the unfinished sentence
  ctx.fillStyle = 'rgba(244,224,190,0.5)';
  const dn = Math.floor((t * 2.2 + seed) % 4);
  for (let k = 0; k < dn; k++) {
    ctx.beginPath();
    ctx.arc(x + w / 2 - 28 - k * 12, y + h / 2 - 14 + fl, 2.6, 0, TAU);
    ctx.fill();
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
  // shadow of a world ignoring the window: clusters of gossipers whispering behind cups
  crowd(ctx, { x0: 440, x1: 1140, yBase: 1004, count: 8, seed: 33, color: '#170e0a', alpha: 0.95, minH: 250, maxH: 330, t, bob: 3.2, arms: 0.42, hats: 0.34, lanterns: 0.0, rim: '#ffb96e', rimAlpha: 0.34 });
  // a couple of wine cups on raised hands in the front group
  for (const [cx2, cy2, sd] of [[628, 716, 1], [980, 700, -1]] as Array<[number, number, number]>) {
    const bob2 = Math.sin(t * 3 + sd) * 8;
    glow(ctx, cx2, cy2 + bob2 - 22, 56, '#ffd07e', 0.4);
    ctx.fillStyle = '#e2b775';
    ctx.beginPath();
    ctx.moveTo(cx2 - 16, cy2 + bob2 - 38);
    ctx.lineTo(cx2 + 16, cy2 + bob2 - 38);
    ctx.lineTo(cx2 + 10, cy2 + bob2 - 8);
    ctx.lineTo(cx2 - 10, cy2 + bob2 - 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,244,212,0.82)';
    ctx.beginPath();
    ctx.ellipse(cx2, cy2 + bob2 - 38, 16, 5, 0, 0, TAU);
    ctx.fill();
  }
  crowd(ctx, { x0: 1480, x1: 1860, yBase: 1008, count: 5, seed: 39, color: '#170e0a', alpha: 0.94, minH: 240, maxH: 310, t, bob: 2.8, arms: 0.36, hats: 0.34, rim: '#ffb96e', rimAlpha: 0.3 });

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
