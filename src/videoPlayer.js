import gsap from 'gsap';
import { WORKS } from './worksData.js';

function formatTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function initVideoPlayer(options = {}) {
  const root = document.querySelector('[data-vplayer]');
  if (!root) return;

  const video = root.querySelector('[data-vplayer-video]');
  const shell = root.querySelector('[data-vplayer-shell]');
  const loader = root.querySelector('[data-vplayer-loader]');
  const bigPlay = root.querySelector('[data-vplayer-big-play]');
  const playPauseBtn = root.querySelector('[data-vplayer-play-pause]');
  const muteBtn = root.querySelector('[data-vplayer-mute]');
  const volumeRange = root.querySelector('[data-vplayer-volume]');
  const seekRange = root.querySelector('[data-vplayer-seek]');
  const progressFill = root.querySelector('[data-vplayer-progress-fill]');
  const timeCurrent = root.querySelector('[data-vplayer-time-current]');
  const timeDuration = root.querySelector('[data-vplayer-time-duration]');
  const titleEl = root.querySelector('[data-vplayer-title]');
  const descEl = root.querySelector('[data-vplayer-desc]');
  const catEl = root.querySelector('[data-vplayer-cat]');
  const indexEl = root.querySelector('[data-vplayer-index]');

  let currentIndex = 0;
  let isOpen = false;
  let isScrubbing = false;
  const lenis = options.lenis;

  function setPlayingUi(playing) {
    root.classList.toggle('is-playing', playing);
    playPauseBtn?.setAttribute('aria-label', playing ? 'Пауза' : 'Воспроизвести');
    playPauseBtn?.setAttribute('aria-pressed', playing ? 'true' : 'false');
  }

  function setLoading(on) {
    root.classList.toggle('is-loading', on);
  }

  function updateProgress() {
    if (!video.duration) return;
    const pct = (video.currentTime / video.duration) * 100;
    if (progressFill) progressFill.style.width = `${pct}%`;
    if (seekRange && !isScrubbing) seekRange.value = String(pct);
    if (timeCurrent) timeCurrent.textContent = formatTime(video.currentTime);
  }

  function loadWork(index) {
    const work = WORKS[index];
    if (!work || !video) return;

    currentIndex = index;
    setLoading(true);
    setPlayingUi(false);

    video.pause();
    video.removeAttribute('src');
    video.load();
    video.poster = work.poster;
    video.src = work.src;

    if (titleEl) titleEl.textContent = work.title;
    if (descEl) descEl.textContent = work.desc;
    if (catEl) catEl.textContent = work.cat;
    if (indexEl) indexEl.textContent = `${String(index + 1).padStart(2, '0')} / ${String(WORKS.length).padStart(2, '0')}`;

    shell?.classList.toggle('vplayer__shell--portrait', work.aspect === 'portrait');
    shell?.classList.toggle('vplayer__shell--landscape', work.aspect !== 'portrait');
  }

  function play() {
    video?.play().then(() => setPlayingUi(true)).catch(() => setPlayingUi(false));
  }

  function pause() {
    video?.pause();
    setPlayingUi(false);
  }

  function togglePlay() {
    if (!video) return;
    if (video.paused) play();
    else pause();
  }

  function open(index) {
    if (!WORKS[index]) return;
    loadWork(index);
    isOpen = true;
    root.hidden = false;
    root.setAttribute('aria-hidden', 'false');
    document.body.classList.add('vplayer-open');
    if (video) {
      video.volume = Number(volumeRange?.value ?? 0.85);
      video.muted = false;
      root.classList.remove('is-muted');
    }
    lenis?.stop();

    gsap.fromTo(
      root,
      { opacity: 0 },
      { opacity: 1, duration: 0.35, ease: 'power2.out' }
    );
    gsap.fromTo(
      shell,
      { scale: 0.92, y: 24 },
      { scale: 1, y: 0, duration: 0.55, ease: 'power3.out', delay: 0.05 }
    );

    play();
  }

  function close() {
    if (!isOpen) return;
    isOpen = false;
    pause();
    video.removeAttribute('src');
    video.load();

    gsap.to(shell, {
      scale: 0.94,
      y: 16,
      duration: 0.28,
      ease: 'power2.in',
    });
    gsap.to(root, {
      opacity: 0,
      duration: 0.3,
      ease: 'power2.in',
      onComplete: () => {
        root.hidden = true;
        root.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('vplayer-open');
        lenis?.start();
      },
    });
  }

  function navigate(dir) {
    const next = (currentIndex + dir + WORKS.length) % WORKS.length;
    gsap.to(shell, {
      opacity: 0,
      x: dir > 0 ? -24 : 24,
      duration: 0.2,
      onComplete: () => {
        loadWork(next);
        gsap.fromTo(shell, { opacity: 0, x: dir > 0 ? 24 : -24 }, { opacity: 1, x: 0, duration: 0.35, ease: 'power3.out' });
        play();
      },
    });
  }

  video?.addEventListener('loadeddata', () => {
    setLoading(false);
    if (timeDuration) timeDuration.textContent = formatTime(video.duration);
    if (seekRange) seekRange.value = '0';
    updateProgress();
  });

  video?.addEventListener('waiting', () => setLoading(true));
  video?.addEventListener('canplay', () => setLoading(false));
  video?.addEventListener('timeupdate', updateProgress);
  video?.addEventListener('ended', () => setPlayingUi(false));
  video?.addEventListener('click', togglePlay);

  playPauseBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    togglePlay();
  });

  bigPlay?.addEventListener('click', (e) => {
    e.stopPropagation();
    play();
  });

  muteBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!video) return;
    video.muted = !video.muted;
    root.classList.toggle('is-muted', video.muted);
    muteBtn.setAttribute('aria-pressed', video.muted ? 'true' : 'false');
  });

  volumeRange?.addEventListener('input', () => {
    if (!video) return;
    video.volume = Number(volumeRange.value);
    video.muted = video.volume === 0;
    root.classList.toggle('is-muted', video.muted);
  });

  seekRange?.addEventListener('pointerdown', () => {
    isScrubbing = true;
  });
  seekRange?.addEventListener('input', () => {
    if (!video.duration) return;
    const pct = Number(seekRange.value) / 100;
    video.currentTime = pct * video.duration;
    updateProgress();
  });
  seekRange?.addEventListener('pointerup', () => {
    isScrubbing = false;
  });

  root.querySelectorAll('[data-vplayer-close]').forEach((el) => {
    el.addEventListener('click', close);
  });

  root.querySelector('[data-vplayer-prev]')?.addEventListener('click', () => navigate(-1));
  root.querySelector('[data-vplayer-next]')?.addEventListener('click', () => navigate(1));

  root.querySelector('[data-vplayer-fullscreen]')?.addEventListener('click', () => {
    const frame = root.querySelector('[data-vplayer-frame]');
    if (!frame) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else frame.requestFullscreen?.();
  });

  document.addEventListener('keydown', (e) => {
    if (!isOpen) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') navigate(-1);
    if (e.key === 'ArrowRight') navigate(1);
    if (e.key === ' ' || e.key === 'k') {
      e.preventDefault();
      togglePlay();
    }
  });

  return { open, close, navigate };
}
