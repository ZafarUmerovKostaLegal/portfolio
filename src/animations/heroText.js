import gsap from 'gsap';

const WORD_IN = { yPercent: 110, opacity: 0, filter: 'blur(10px)' };
const WORD_OUT = {
  yPercent: 0,
  opacity: 1,
  filter: 'blur(0px)',
  rotate: 0,
  duration: 1.05,
  ease: 'power4.out',
  clearProps: 'filter',
};

function splitLineIntoWords(lineEl) {
  const text = lineEl.textContent.trim();
  lineEl.textContent = '';
  lineEl.classList.add('hero__line--ready');

  text.split(/\s+/).filter(Boolean).forEach((word, i, arr) => {
    const wrap = document.createElement('span');
    wrap.className = 'hero__word';
    const inner = document.createElement('span');
    inner.className = 'hero__word-inner';
    inner.textContent = word;
    wrap.appendChild(inner);
    lineEl.appendChild(wrap);
    if (i < arr.length - 1) lineEl.appendChild(document.createTextNode(' '));
  });
}

function splitEyebrow(el) {
  const text = el.textContent.trim();
  el.innerHTML = '';
  [...text].forEach((char) => {
    const span = document.createElement('span');
    span.className = 'hero__eyebrow-char';
    span.textContent = char === ' ' ? '\u00A0' : char;
    el.appendChild(span);
  });
}

/** Сразу прячем hero — без мигания до GSAP */
export function prepareHeroText() {
  const lines = document.querySelectorAll('[data-split-line]');
  const eyebrow = document.querySelector('[data-split]');
  if (!lines.length) return;

  lines.forEach(splitLineIntoWords);
  if (eyebrow) splitEyebrow(eyebrow);

  document.body.classList.add('hero-prepared');

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  gsap.set('.hero__eyebrow-char', { y: '100%', opacity: 0 });
  gsap.set('.hero__word-inner', { ...WORD_IN, rotate: 3 });
  gsap.set('.hero [data-fade]', { y: 28, opacity: 0, filter: 'blur(6px)' });
  gsap.set('.hero [data-stats] .stat', { y: 18, opacity: 0 });
  gsap.set('.hero [data-scroll-hint]', { opacity: 0, y: 10 });
  gsap.set('[data-header]', { y: -16, opacity: 0 });
}

/** Запускать после loader, когда страница уже видима */
export function playHeroEntrance() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    gsap.set('[data-header], .hero__eyebrow-char, .hero__word-inner, .hero [data-fade], .hero [data-stats] .stat, .hero [data-scroll-hint]', {
      clearProps: 'all',
      opacity: 1,
      y: 0,
      filter: 'none',
    });
    document.body.classList.add('hero-intro-done');
    document.body.classList.remove('hero-prepared');
    return null;
  }

  const lines = document.querySelectorAll('.hero__title .hero__line');
  if (!lines.length) return null;

  const tl = gsap.timeline({
    onComplete: () => {
      document.body.classList.add('hero-intro-done');
      document.body.classList.remove('hero-prepared');
    },
  });

  tl.fromTo(
    '[data-header]',
    { y: -16, opacity: 0 },
    { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out' },
    0
  );

  const eyebrow = document.querySelector('[data-split]');
  if (eyebrow) {
    tl.fromTo(
      '.hero__eyebrow-char',
      { y: '100%', opacity: 0 },
      { y: '0%', opacity: 1, duration: 0.65, stagger: 0.016, ease: 'power3.out' },
      0.1
    );
  }

  lines.forEach((line, lineIndex) => {
    const words = line.querySelectorAll('.hero__word-inner');
    if (!words.length) return;

    tl.fromTo(
      words,
      { ...WORD_IN, rotate: lineIndex === 1 ? 5 : 3 },
      { ...WORD_OUT, stagger: 0.1 },
      lineIndex === 0 ? 0.25 : 0.55
    );
  });

  tl.fromTo(
    '.hero [data-fade]',
    { y: 28, opacity: 0, filter: 'blur(6px)' },
    { y: 0, opacity: 1, filter: 'blur(0px)', duration: 0.85, stagger: 0.1, ease: 'power3.out', clearProps: 'filter' },
    0.85
  );

  tl.fromTo(
    '.hero [data-stats] .stat',
    { y: 18, opacity: 0 },
    { y: 0, opacity: 1, duration: 0.65, stagger: 0.08, ease: 'power2.out' },
    1.05
  );

  tl.fromTo(
    '.hero [data-scroll-hint]',
    { opacity: 0, y: 10 },
    { opacity: 1, y: 0, duration: 0.55, ease: 'power2.out' },
    1.2
  );

  return tl;
}
