import './styles.css';
import { Renderer } from './engine/renderer';
import { LYRICS, T } from './data/lyrics';
import { envelopeBins } from './data/audio';
import { CHAPTERS, chapterIndexAt } from './data/chapters';
import { clamp, fmtTime } from './engine/util';

type AppState = 'loading' | 'ready' | 'watching' | 'ended';

const $ = <E extends HTMLElement = HTMLElement>(id: string): E => {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing #${id}`);
  return el as E;
};

const app = $('app');
const stage = $('stage');
const canvas = $<HTMLCanvasElement>('gl');
const loadingFill = $('loadingFill');
const loadingText = $('loadingText');
const startBtn = $<HTMLButtonElement>('startBtn');
const hud = $('hud');
const playBtn = $<HTMLButtonElement>('playBtn');
const timeNow = $('timeNow');
const timeTotal = $('timeTotal');
const progressWrap = $('progressWrap');
const progressFill = $('progressFill');
const progressHead = $('progressHead');
const progressTip = $('progressTip');
const progressMarks = $('progressMarks');
const waveCanvas = $<HTMLCanvasElement>('wave');
const ccBtn = $<HTMLButtonElement>('ccBtn');
const muteBtn = $<HTMLButtonElement>('muteBtn');
const volume = $<HTMLInputElement>('volume');
const fullscreenBtn = $<HTMLButtonElement>('fullscreenBtn');
const chaptersBtn = $<HTMLButtonElement>('chaptersBtn');
const chapterPanel = $('chapterPanel');
const chapterList = $('chapterList');
const closeChaptersBtn = $<HTMLButtonElement>('closeChaptersBtn');
const chapterTag = $('chapterTag');
const chapterTagNo = $('chapterTagNo');
const chapterTagName = $('chapterTagName');
const replayBtn = $<HTMLButtonElement>('replayBtn');
const outroChaptersBtn = $<HTMLButtonElement>('outroChaptersBtn');
const outro = $('outro');

const params = new URLSearchParams(location.search);
const staticMode = params.get('static') === '1' && params.has('t');
const staticT = staticMode ? clamp(parseFloat(params.get('t') || '0') || 0, 0, T.duration) : 0;
const pendingStartT = params.has('t') && !staticMode ? clamp(parseFloat(params.get('t') || '0') || 0, 0, T.duration) : 0;

const renderer = new Renderer(canvas);

// ---------------------------------------------------------------------------
// Audio
// ---------------------------------------------------------------------------
const audio = new Audio();
audio.preload = 'auto';
audio.src = new URL('audio/diao.m4a', document.baseURI).href;
audio.volume = 1;

let usingFallback = false;
let fallbackTime = 0;
let fallbackLast = 0;
let fallbackRunning = false;

function fallbackCurrent(): number {
  if (fallbackRunning) {
    const now = performance.now();
    fallbackTime += (now - fallbackLast) / 1000;
    fallbackLast = now;
  }
  return clamp(fallbackTime, 0, T.duration);
}

function switchToFallback(): void {
  if (usingFallback) return;
  const prev = Number.isFinite(audio.currentTime) ? audio.currentTime : 0;
  usingFallback = true;
  fallbackTime = prev;
  fallbackLast = performance.now();
  fallbackRunning = false;
}

audio.addEventListener('error', () => {
  console.warn('Audio failed to load; using the internal clock fallback.');
  switchToFallback();
});

// ---------------------------------------------------------------------------
// App state
// ---------------------------------------------------------------------------
let state: AppState = 'loading';
let captions = true;
let panelOpen = false;
let currentChapter = -1;
let hudTimer = 0;
let tagTimer = 0;
let dragging = false;
let hiddenUi = false;

function isPlaying(): boolean {
  if (state !== 'watching') return false;
  return usingFallback ? fallbackRunning : !audio.paused && !audio.ended;
}

function getTime(): number {
  if (usingFallback) return fallbackCurrent();
  const d = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : T.duration;
  return clamp(audio.currentTime || 0, 0, Math.min(T.duration, d));
}

function setState(next: AppState): void {
  state = next;
  app.dataset.state = next;
}

function updateCaptureState(): void {
  stage.classList.toggle('playing', isPlaying());
  stage.classList.toggle('paused', state === 'watching' && !isPlaying() && !dragging);
  if (state === 'watching' && !isPlaying()) {
    stage.classList.add('hud-visible');
    stage.classList.remove('hud-hidden');
  }
}

function renderAt(t: number): void {
  renderer.render(clamp(t, 0, T.duration), captions);
  updateProgressUI(clamp(t, 0, T.duration));
}

// ---------------------------------------------------------------------------
// Chapters UI / progress marks
// ---------------------------------------------------------------------------
function buildChapters(): void {
  chapterList.innerHTML = '';
  progressMarks.innerHTML = '';
  CHAPTERS.forEach((ch, i) => {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'chapter-item';
    btn.dataset.time = String(ch.time);
    btn.innerHTML = `<span class="chapter-item-no">${String(i).padStart(2, '0')}</span>
      <span><span class="chapter-item-name">${ch.no} · ${ch.name}</span><span class="chapter-item-desc">${ch.desc}</span></span>
      <span class="chapter-item-time">${fmtTime(ch.time)}</span>`;
    btn.addEventListener('click', () => {
      closePanel();
      startAt(ch.time, true);
    });
    li.appendChild(btn);
    chapterList.appendChild(li);
    if (i > 0) {
      const mark = document.createElement('i');
      mark.style.left = `${(ch.time / T.duration) * 100}%`;
      progressMarks.appendChild(mark);
    }
  });
}

function updateChapterUI(t: number, forceTag = false): void {
  const idx = chapterIndexAt(t);
  if (idx !== currentChapter) {
    currentChapter = idx;
    const ch = CHAPTERS[idx];
    chapterTagNo.textContent = ch.no;
    chapterTagName.textContent = ch.name;
    if (state === 'watching') {
      chapterTag.classList.add('show');
      window.clearTimeout(tagTimer);
      tagTimer = window.setTimeout(() => chapterTag.classList.remove('show'), 2600);
    }
    const items = chapterList.querySelectorAll<HTMLButtonElement>('.chapter-item');
    items.forEach((el, i) => el.classList.toggle('current', i === idx));
  } else if (forceTag && state === 'watching') {
    chapterTag.classList.add('show');
    window.clearTimeout(tagTimer);
    tagTimer = window.setTimeout(() => chapterTag.classList.remove('show'), 2600);
  }
  if (state !== 'watching') chapterTag.classList.remove('show');
}

function openPanel(): void {
  panelOpen = true;
  chapterPanel.classList.add('open');
  chapterPanel.setAttribute('aria-hidden', 'false');
  chaptersBtn.setAttribute('aria-expanded', 'true');
  if (state === 'watching') showHud(true);
}

function closePanel(): void {
  panelOpen = false;
  chapterPanel.classList.remove('open');
  chapterPanel.setAttribute('aria-hidden', 'true');
  chaptersBtn.setAttribute('aria-expanded', 'false');
}

function togglePanel(): void {
  if (panelOpen) closePanel();
  else openPanel();
}

// ---------------------------------------------------------------------------
// HUD
// ---------------------------------------------------------------------------
function showHud(force = false): void {
  if (state !== 'watching' && !force) return;
  stage.classList.add('hud-visible');
  stage.classList.remove('hud-hidden');
  window.clearTimeout(hudTimer);
  if (isPlaying() && !panelOpen) {
    hudTimer = window.setTimeout(() => {
      if (isPlaying() && !panelOpen) {
        stage.classList.remove('hud-visible');
        stage.classList.add('hud-hidden');
      }
    }, 2800);
  }
}

function hideHudNow(): void {
  if (state !== 'watching' || panelOpen) return;
  if (dragging) return;
  window.clearTimeout(hudTimer);
  stage.classList.remove('hud-visible');
  stage.classList.add('hud-hidden');
}

// ---------------------------------------------------------------------------
// Waveform + progress
// ---------------------------------------------------------------------------
let waveBars: number[] = [];
function prepareWave(): void {
  const bins = envelopeBins();
  const bars = 220;
  waveBars = [];
  for (let i = 0; i < bars; i++) {
    const a = Math.floor((i / bars) * bins.length);
    const b = Math.max(a + 1, Math.floor(((i + 1) / bars) * bins.length));
    let m = 0;
    for (let k = a; k < b && k < bins.length; k++) m = Math.max(m, bins[k]);
    waveBars.push(m);
  }
}

function drawWave(progress: number): void {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const cw = waveCanvas.clientWidth;
  const chh = waveCanvas.clientHeight;
  if (!cw || !chh) return;
  const W = Math.round(cw * dpr);
  const H = Math.round(chh * dpr);
  if (waveCanvas.width !== W || waveCanvas.height !== H) {
    waveCanvas.width = W;
    waveCanvas.height = H;
  }
  const ctx = waveCanvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, W, H);
  const bars = waveBars.length;
  const gap = W / bars;
  const bw = Math.max(1, gap * 0.52);
  const mid = H / 2;
  for (let i = 0; i < bars; i++) {
    const v = waveBars[i] ?? 0.1;
    const h = Math.max(2 * dpr, v * H * 0.8);
    const played = i / bars <= progress;
    ctx.fillStyle = played ? 'rgba(232,190,112,0.7)' : 'rgba(239,229,210,0.22)';
    ctx.fillRect(i * gap + (gap - bw) / 2, mid - h / 2, bw, h);
  }
}

function updateProgressUI(t: number): void {
  const frac = clamp(t / T.duration, 0, 1);
  progressFill.style.width = `${frac * 100}%`;
  progressHead.style.left = `${frac * 100}%`;
  progressWrap.setAttribute('aria-valuenow', String(Math.round(t)));
  timeNow.textContent = fmtTime(t);
  drawWave(frac);
}

function updateLoopHud(t: number): void {
  updateProgressUI(t);
  updateChapterUI(t);
}

// ---------------------------------------------------------------------------
// Playback control
// ---------------------------------------------------------------------------
function startAt(t: number, autoplay = true): void {
  const target = clamp(t, 0, T.duration - 0.04);
  if (!usingFallback) {
    try {
      audio.currentTime = target;
    } catch {
      /* metadata may not be ready */
    }
  }
  fallbackTime = target;
  fallbackLast = performance.now();
  fallbackRunning = false;
  closePanel();
  if (state === 'ended') app.dataset.state = 'watching';
  setState('watching');
  renderAt(target);
  updateChapterUI(target, true);
  if (autoplay) {
    if (usingFallback) {
      fallbackTime = target;
      fallbackLast = performance.now();
      fallbackRunning = true;
      updateCaptureState();
    } else {
      const p = audio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          switchToFallback();
          fallbackTime = target;
          fallbackLast = performance.now();
          fallbackRunning = true;
          updateCaptureState();
        });
      }
    }
  }
  updateCaptureState();
  showHud(true);
}

function playToggle(): void {
  if (state === 'ready') {
    startAt(pendingStartT, true);
    return;
  }
  if (state === 'ended') {
    startAt(0, true);
    return;
  }
  if (state !== 'watching') return;
  if (isPlaying()) {
    if (usingFallback) {
      fallbackCurrent();
      fallbackRunning = false;
    } else {
      audio.pause();
    }
    updateCaptureState();
    showHud(true);
  } else {
    if (usingFallback) {
      fallbackLast = performance.now();
      fallbackRunning = true;
      updateCaptureState();
    } else {
      const p = audio.play();
      if (p && typeof p.catch === 'function') p.catch(() => switchToFallback());
    }
    updateCaptureState();
    showHud(true);
  }
}

function seekTo(t: number, resume: boolean): void {
  if (state !== 'watching') return;
  const target = clamp(t, 0, T.duration - 0.03);
  if (!usingFallback) {
    try {
      audio.currentTime = target;
    } catch {
      /* ignore */
    }
  }
  fallbackTime = target;
  fallbackLast = performance.now();
  if (resume) {
    if (usingFallback) {
      fallbackRunning = true;
      fallbackLast = performance.now();
    } else {
      const p = audio.play();
      if (p && typeof p.catch === 'function') p.catch(() => switchToFallback());
    }
  }
  renderAt(target);
  updateChapterUI(target, resume);
  updateCaptureState();
}

function finishPlayback(): void {
  if (state !== 'watching') return;
  setState('ended');
  stage.classList.remove('playing', 'paused', 'hud-visible');
  stage.classList.add('hud-hidden');
  chapterTag.classList.remove('show');
  renderer.render(T.duration, captions);
  updateProgressUI(T.duration);
}

audio.addEventListener('ended', () => finishPlayback());
audio.addEventListener('play', () => updateCaptureState());
audio.addEventListener('pause', () => {
  if (state === 'watching') updateCaptureState();
});

// ---------------------------------------------------------------------------
// Event wiring
// ---------------------------------------------------------------------------
startBtn.addEventListener('click', () => startAt(pendingStartT, true));
playBtn.addEventListener('click', playToggle);
replayBtn.addEventListener('click', () => startAt(0, true));
outroChaptersBtn.addEventListener('click', () => openPanel());
closeChaptersBtn.addEventListener('click', closePanel);
chaptersBtn.addEventListener('click', togglePanel);

ccBtn.addEventListener('click', () => {
  captions = !captions;
  ccBtn.setAttribute('aria-pressed', String(captions));
  hiddenUi = !captions;
  if (state === 'watching') renderAt(getTime());
  else if (state === 'ended') renderer.render(T.duration, captions);
});

function updateMuteUI(): void {
  stage.classList.toggle('muted', audio.muted || audio.volume === 0);
  muteBtn.setAttribute('aria-label', audio.muted ? '取消静音' : '静音');
}
muteBtn.addEventListener('click', () => {
  audio.muted = !audio.muted;
  if (!audio.muted && audio.volume === 0) {
    audio.volume = 0.8;
    volume.value = '0.8';
  }
  updateMuteUI();
});
volume.addEventListener('input', () => {
  const v = parseFloat(volume.value);
  audio.volume = clamp(v);
  if (v > 0 && audio.muted) audio.muted = false;
  updateMuteUI();
});

fullscreenBtn.addEventListener('click', () => {
  if (document.fullscreenElement) {
    document.exitFullscreen().catch(() => {});
  } else {
    document.documentElement.requestFullscreen?.().catch(() => {});
  }
});
document.addEventListener('fullscreenchange', () => {
  fullscreenBtn.setAttribute('aria-label', document.fullscreenElement ? '退出全屏' : '全屏');
});

// progress dragging & hover
function timeFromPointer(e: PointerEvent): number {
  const rect = progressWrap.getBoundingClientRect();
  return clamp((e.clientX - rect.left) / rect.width, 0, 1) * T.duration;
}
let dragResume = false;
progressWrap.addEventListener('pointerdown', (e) => {
  if (state !== 'watching') return;
  e.preventDefault();
  dragging = true;
  progressWrap.classList.add('dragging');
  dragResume = isPlaying();
  if (!usingFallback) audio.pause();
  else fallbackRunning = false;
  progressWrap.setPointerCapture(e.pointerId);
  const t = timeFromPointer(e);
  seekTo(t, false);
  stage.classList.add('paused');
  stage.classList.remove('playing');
  showHud(true);
});
progressWrap.addEventListener('pointermove', (e) => {
  const rect = progressWrap.getBoundingClientRect();
  const x = clamp(e.clientX - rect.left, 0, rect.width);
  progressTip.style.left = `${x}px`;
  progressTip.textContent = fmtTime((x / rect.width) * T.duration);
  if (!dragging) return;
  seekTo(timeFromPointer(e), false);
});
function endDrag(e: PointerEvent): void {
  if (!dragging) return;
  dragging = false;
  progressWrap.classList.remove('dragging');
  try {
    progressWrap.releasePointerCapture(e.pointerId);
  } catch {
    /* ignore */
  }
  const t = timeFromPointer(e);
  if (dragResume) {
    seekTo(t, true);
  } else {
    seekTo(t, false);
    stage.classList.add('paused');
  }
}
progressWrap.addEventListener('pointerup', endDrag);
progressWrap.addEventListener('pointercancel', endDrag);
progressWrap.addEventListener('keydown', (e) => {
  if (state !== 'watching') return;
  const cur = getTime();
  if (e.key === 'ArrowLeft') {
    e.preventDefault();
    e.stopPropagation();
    seekTo(cur - 5, isPlaying());
  } else if (e.key === 'ArrowRight') {
    e.preventDefault();
    e.stopPropagation();
    seekTo(cur + 5, isPlaying());
  } else if (e.key === 'Home') {
    e.preventDefault();
    e.stopPropagation();
    seekTo(0, isPlaying());
  } else if (e.key === 'End') {
    e.preventDefault();
    e.stopPropagation();
    seekTo(T.duration - 1, isPlaying());
  }
});

// stage hover & auto-hide
stage.addEventListener('pointermove', () => {
  if (state !== 'watching') return;
  showHud();
});
stage.addEventListener('pointerdown', () => {
  if (state !== 'watching') return;
  showHud();
});
stage.addEventListener('pointerleave', () => {
  if (isPlaying() && !panelOpen && !dragging) {
    window.clearTimeout(hudTimer);
    hudTimer = window.setTimeout(hideHudNow, 500);
  }
});

// keyboard
window.addEventListener('keydown', (e) => {
  if (e.target instanceof HTMLInputElement) return;
  const key = e.key;
  if (key === ' ' || key === 'Spacebar') {
    if (state === 'loading') return;
    e.preventDefault();
    if (document.activeElement instanceof HTMLButtonElement && document.activeElement !== playBtn) {
      // allow buttons to activate normally, except the stage-level play shortcut when on body
      return;
    }
    playToggle();
  } else if (key === 'ArrowLeft' || key === 'ArrowRight') {
    if (state !== 'watching') return;
    if (document.activeElement === progressWrap) return;
    e.preventDefault();
    const delta = key === 'ArrowLeft' ? -5 : 5;
    seekTo(getTime() + delta, isPlaying());
    showHud();
  } else if (key === 'f' || key === 'F') {
    fullscreenBtn.click();
  } else if (key === 'm' || key === 'M') {
    muteBtn.click();
  } else if (key === 'c' || key === 'C') {
    ccBtn.click();
  } else if (key === 'Escape') {
    if (panelOpen) closePanel();
  }
});

// disable right-click context menu on the video stage during playback (keeps the screen clean)
stage.addEventListener('contextmenu', (e) => {
  if (state === 'watching') e.preventDefault();
});

// ---------------------------------------------------------------------------
// Boot
// ---------------------------------------------------------------------------
async function boot(): Promise<void> {
  prepareWave();
  buildChapters();
  timeTotal.textContent = fmtTime(T.duration);
  progressWrap.setAttribute('aria-valuemax', String(Math.round(T.duration)));
  updateMuteUI();

  const fontLoad = Promise.allSettled([
    document.fonts.load('700 40px "MV Serif"', '雕俠苍穹'),
    document.fonts.load('400 60px "MV Brush"', '雕'),
    document.fonts.load('500 16px "MV Sans"', '开演'),
  ]);

  if (staticMode) {
    await Promise.race([fontLoad, new Promise((r) => setTimeout(r, 4000))]);
    setState('watching');
    stage.classList.remove('playing', 'paused');
    // Hide any overlay except the canvas itself
    (document.getElementById('loading') as HTMLElement).style.display = 'none';
    (document.getElementById('intro') as HTMLElement).style.display = 'none';
    (document.getElementById('outro') as HTMLElement).style.display = 'none';
    (document.getElementById('hud') as HTMLElement).style.display = 'none';
    (document.getElementById('chapterTag') as HTMLElement).style.display = 'none';
    renderer.render(staticT, captions);
    (window as unknown as { __mv: unknown }).__mv = {
      renderAt(t: number) {
        renderer.render(clamp(t, 0, T.duration), captions);
      },
      static: true,
    };
    return;
  }

  loadingText.textContent = '研墨中…';
  loadingFill.style.width = '18%';

  const audioReady = new Promise<void>((resolve) => {
    if (audio.readyState >= 1) return resolve();
    const done = () => resolve();
    audio.addEventListener('loadedmetadata', done, { once: true });
    audio.addEventListener('canplay', done, { once: true });
    audio.addEventListener('error', done, { once: true });
    window.setTimeout(done, 3500);
  });

  await Promise.all([Promise.race([fontLoad, new Promise((r) => setTimeout(r, 2600))]), audioReady]);
  loadingFill.style.width = '58%';
  loadingText.textContent = '铺纸…';
  const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : T.duration;
  timeTotal.textContent = fmtTime(Math.min(T.duration, dur));
  renderer.render(0, captions);
  await new Promise((r) => setTimeout(r, 220));
  loadingFill.style.width = '100%';
  loadingText.textContent = '好戏开锣';

  // start render loop
  let lastPoster = 0;
  const bootPerf = performance.now();
  const loop = (now: number) => {
    requestAnimationFrame(loop);
    if (state === 'ready') {
      // poster loop (~30fps is plenty for a slow poster; use full rAF)
      const dt = (now - bootPerf) / 1000;
      if (Math.abs(dt - lastPoster) > 0.012) {
        renderer.renderPoster(dt);
        lastPoster = dt;
      }
    } else if (state === 'watching') {
      if (dragging) return;
      const t = getTime();
      if (t >= T.duration - 0.02) {
        // If the <audio> element didn't fire `ended` yet, let it finish naturally.
      }
      renderer.render(t, captions);
      updateLoopHud(t);
      // show the chapter tag once on entering a new chapter
      if (usingFallback && t >= T.duration - 0.03) finishPlayback();
    } else if (state === 'ended') {
      // keep the final frame under the outro overlay; no redraw needed
    }
  };
  requestAnimationFrame(loop);

  window.setTimeout(() => {
    setState('ready');
    showHud(false);
  }, 300);

  // expose debug hook for automated frame previews
  (window as unknown as { __mv: unknown }).__mv = {
    renderAt(t: number) {
      renderer.render(clamp(t, 0, T.duration), captions);
    },
    startAt,
    playToggle,
    closePanel,
    get time() {
      return getTime();
    },
    lyrics: LYRICS,
    chapters: CHAPTERS,
  };
}

boot().catch((err) => {
  console.error(err);
  loadingText.textContent = '加载失败，请刷新页面重试';
});

// keep the waveform crisp when the viewport changes
window.addEventListener('resize', () => {
  if (state === 'watching') drawWave(clamp(getTime() / T.duration, 0, 1));
});
void hud;
void outro;
