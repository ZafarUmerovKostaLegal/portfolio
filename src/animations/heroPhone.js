import gsap from 'gsap';

/** Декоративная подсветка вокруг зоны 3D-модели (сам рендер — hero-canvas + GLB) */
export function initHeroPhone() {
  const phone = document.querySelector('[data-hero-phone]');
  if (!phone) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  gsap.set(phone, { opacity: 0 });

  const reveal = () => {
    gsap.to(phone, {
      opacity: 1,
      duration: 1.1,
      ease: 'power3.out',
      delay: 0.35,
    });
  };

  if (document.body.classList.contains('hero-intro-done')) {
    reveal();
  } else {
    const observer = new MutationObserver(() => {
      if (document.body.classList.contains('hero-intro-done')) {
        observer.disconnect();
        reveal();
      }
    });
    observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }

  if (reduced) {
    gsap.set(phone, { opacity: 1 });
    return;
  }

  const onMove = (e) => {
    const x = (e.clientX / window.innerWidth - 0.5) * 2;
    const y = (e.clientY / window.innerHeight - 0.5) * 2;
    gsap.to(phone, {
      x: x * 10,
      y: y * 6,
      duration: 0.9,
      ease: 'power2.out',
    });
  };

  window.addEventListener('mousemove', onMove, { passive: true });
  return () => window.removeEventListener('mousemove', onMove);
}
