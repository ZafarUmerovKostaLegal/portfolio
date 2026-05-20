import gsap from 'gsap';

const MIN_MS = 2200;

export function runLoader() {
  const loader = document.querySelector('[data-loader]');
  if (!loader) return Promise.resolve();

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    loader.style.display = 'none';
    document.body.classList.remove('is-loading');
    return Promise.resolve();
  }

  const fill = loader.querySelector('[data-loader-fill]');
  const percentEl = loader.querySelector('[data-loader-percent]');
  const brand = loader.querySelector('.loader__brand');
  const tag = loader.querySelector('.loader__tag');
  const progress = loader.querySelector('.loader__progress');
  const wordEls = loader.querySelectorAll('.loader__words span');

  document.body.classList.add('is-loading');

  const entrance = gsap.timeline();
  entrance
    .from('.loader__rings', { scale: 0.6, opacity: 0, duration: 0.8, ease: 'power3.out' })
    .from(brand, { y: 30, opacity: 0, duration: 0.7, ease: 'power4.out' }, '-=0.5')
    .from(tag, { y: 16, opacity: 0, duration: 0.5 }, '-=0.45')
    .from(progress, { y: 20, opacity: 0, duration: 0.5 }, '-=0.35');

  wordEls.forEach((el, i) => {
    gsap.to(el, {
      opacity: 1,
      duration: 0.25,
      delay: 0.4 + i * 0.35,
      yoyo: true,
      repeat: 5,
      ease: 'power1.inOut',
    });
  });

  const progressObj = { val: 0 };
  const progressTween = gsap.to(progressObj, {
    val: 92,
    duration: 2,
    ease: 'power2.inOut',
    onUpdate: () => {
      const v = Math.round(progressObj.val);
      if (fill) fill.style.width = `${v}%`;
      if (percentEl) percentEl.textContent = String(v);
    },
  });

  const waitReady = Promise.all([
    new Promise((r) => setTimeout(r, MIN_MS)),
    document.fonts?.ready ?? Promise.resolve(),
    new Promise((r) => {
      if (document.readyState === 'complete') r();
      else window.addEventListener('load', r, { once: true });
    }),
  ]);

  return waitReady.then(() => {
    progressTween.kill();
    return gsap.to(progressObj, {
      val: 100,
      duration: 0.35,
      ease: 'power2.out',
      onUpdate: () => {
        const v = Math.round(progressObj.val);
        if (fill) fill.style.width = `${v}%`;
        if (percentEl) percentEl.textContent = String(v);
      },
    });
  }).then(() => {
    const exit = gsap.timeline();
    return exit
      .to(brand, { scale: 1.05, duration: 0.25, ease: 'power2.out' })
      .to(
        loader,
        {
          yPercent: -100,
          duration: 0.85,
          ease: 'power4.inOut',
        },
        0.15
      )
      .to(
        loader,
        {
          opacity: 0,
          duration: 0.3,
        },
        '-=0.25'
      )
      .add(() => {
        loader.classList.add('is-done');
        loader.setAttribute('aria-hidden', 'true');
        loader.setAttribute('aria-busy', 'false');
        loader.style.display = 'none';
        document.body.classList.remove('is-loading');
      });
  });
}
