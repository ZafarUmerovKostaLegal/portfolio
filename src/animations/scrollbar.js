import gsap from 'gsap';

const MIN_THUMB = 48;

export function initCustomScrollbar(lenis) {
  if (window.matchMedia('(pointer: coarse)').matches) return null;

  const root = document.querySelector('[data-scrollbar]');
  const track = document.querySelector('[data-scrollbar-track]');
  const thumb = document.querySelector('[data-scrollbar-thumb]');
  const fill = document.querySelector('[data-scrollbar-fill]');
  const percentEl = document.querySelector('[data-scrollbar-percent]');
  const glow = document.querySelector('[data-scrollbar-glow]');

  if (!root || !track || !thumb || !lenis) return null;

  let trackHeight = 0;
  let thumbHeight = MIN_THUMB;
  let maxThumbY = 0;
  let isDragging = false;
  let dragStartY = 0;
  let dragStartScroll = 0;

  const quickThumbY = gsap.quickTo(thumb, 'y', { duration: 0.45, ease: 'power3.out' });
  const quickFillH = gsap.quickTo(fill, 'height', { duration: 0.45, ease: 'power3.out' });
  const quickGlow = gsap.quickTo(glow, 'opacity', { duration: 0.35 });

  function measure() {
    const limit = lenis.limit || 1;
    const progress = limit > 0 ? lenis.scroll / limit : 0;
    const ratio = window.innerHeight / (limit + window.innerHeight);
    trackHeight = track.clientHeight;
    thumbHeight = Math.max(MIN_THUMB, trackHeight * Math.min(1, ratio));
    maxThumbY = Math.max(0, trackHeight - thumbHeight);

    gsap.set(thumb, { height: thumbHeight });
    update(progress, false);
  }

  function update(progress, animate = true) {
    const p = Math.min(1, Math.max(0, progress));
    const y = p * maxThumbY;
    const percent = Math.round(p * 100);

    if (percentEl) percentEl.textContent = `${percent}`;

    if (animate && !isDragging) {
      quickThumbY(y);
      quickFillH(y + thumbHeight * 0.35);
    } else {
      gsap.set(thumb, { y });
      gsap.set(fill, { height: y + thumbHeight * 0.35 });
    }

    root.classList.toggle('is-at-end', p >= 0.99);
    root.style.setProperty('--scroll-progress', String(p));
  }

  function setScrolling(active) {
    root.classList.toggle('is-scrolling', active);
    quickGlow(active ? 1 : 0);
  }

  let scrollTimeout;
  lenis.on('scroll', () => {
    const limit = lenis.limit || 1;
    const progress = limit > 0 ? lenis.scroll / limit : 0;
    update(progress);
    setScrolling(true);
    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(() => setScrolling(false), 400);
  });

  // Entrance
  gsap.from(root, {
    opacity: 0,
    x: 20,
    duration: 1,
    delay: 1.2,
    ease: 'power3.out',
  });

  // Hover expand
  root.addEventListener('mouseenter', () => {
    gsap.to(root, { '--sb-scale': 1, duration: 0.4, ease: 'power2.out' });
  });
  root.addEventListener('mouseleave', () => {
    if (!isDragging) {
      gsap.to(root, { '--sb-scale': 0.85, duration: 0.5, ease: 'power2.out' });
    }
  });

  // Drag thumb
  thumb.addEventListener('mousedown', (e) => {
    e.preventDefault();
    isDragging = true;
    dragStartY = e.clientY;
    dragStartScroll = lenis.scroll;
    root.classList.add('is-dragging');
    document.body.style.userSelect = 'none';
  });

  // Click track
  track.addEventListener('mousedown', (e) => {
    if (e.target === thumb || thumb.contains(e.target)) return;
    const rect = track.getBoundingClientRect();
    const clickY = e.clientY - rect.top - thumbHeight / 2;
    const progress = Math.min(1, Math.max(0, clickY / maxThumbY));
    lenis.scrollTo(progress * lenis.limit, { duration: 1.2 });
    gsap.fromTo(thumb, { scale: 1.2 }, { scale: 1, duration: 0.5, ease: 'elastic.out(1, 0.5)' });
  });

  function onMouseMove(e) {
    if (!isDragging) return;
    const deltaY = e.clientY - dragStartY;
    const scrollDelta = (deltaY / maxThumbY) * lenis.limit;
    lenis.scrollTo(dragStartScroll + scrollDelta, { immediate: true });
  }

  function onMouseUp() {
    if (!isDragging) return;
    isDragging = false;
    root.classList.remove('is-dragging');
    document.body.style.userSelect = '';
    gsap.to(thumb, { scale: 1, duration: 0.4, ease: 'elastic.out(1, 0.6)' });
  }

  document.addEventListener('mousemove', onMouseMove);
  document.addEventListener('mouseup', onMouseUp);

  window.addEventListener('resize', measure);
  window.addEventListener('load', measure);
  measure();

  return {
    refresh: measure,
    destroy() {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    },
  };
}
