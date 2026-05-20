import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initScrollAnimations(lenis) {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) {
    gsap.set('[data-reveal], [data-fade]', { clearProps: 'all', opacity: 1, transform: 'none' });
    return;
  }

  // Sync Lenis with ScrollTrigger (driven by GSAP ticker from main.js)
  if (lenis) {
    lenis.on('scroll', ScrollTrigger.update);
  }

  // Section reveals
  gsap.utils.toArray('[data-reveal]').forEach((el) => {
    if (el.closest('#about') || el.closest('#process') || el.closest('#hero')) return;

    gsap.from(el, {
      scrollTrigger: {
        trigger: el,
        start: 'top 85%',
        toggleActions: 'play none none none',
      },
      y: 60,
      opacity: 0,
      duration: 1,
      ease: 'power3.out',
    });
  });

  // Contact form fields
  gsap.from('[data-form-field]', {
    scrollTrigger: {
      trigger: '[data-contact-form]',
      start: 'top 80%',
    },
    x: 40,
    opacity: 0,
    stagger: 0.1,
    duration: 0.7,
    ease: 'power2.out',
  });

  // Hero parallax (включается после intro в main.js)
  const heroParallax = gsap.fromTo(
    '.hero__content',
    { y: 0, x: 0, opacity: 1 },
    {
      y: 120,
      x: -40,
      opacity: 0.2,
      ease: 'none',
      immediateRender: false,
      scrollTrigger: {
        trigger: '#hero',
        start: 'top top',
        end: 'bottom top',
        scrub: 1,
      },
    }
  );
  heroParallax.scrollTrigger?.disable();

  gsap.to('#hero-canvas', {
    scrollTrigger: {
      trigger: '#hero',
      start: 'top top',
      end: 'bottom top',
      scrub: 1,
    },
    y: -60,
    opacity: 0.5,
    scale: 1.08,
    transformOrigin: '60% 50%',
    ease: 'none',
  });

  const heroPhone = document.querySelector('[data-hero-phone]');
  if (heroPhone) {
    gsap.to(heroPhone, {
      scrollTrigger: {
        trigger: '#hero',
        start: 'top top',
        end: 'bottom top',
        scrub: 1,
      },
      y: 80,
      opacity: 0.25,
      scale: 0.9,
      ease: 'none',
    });
  }

  return { heroParallax };
}

function getHeaderHeight() {
  const raw = getComputedStyle(document.documentElement).getPropertyValue('--header-h').trim();
  const n = parseFloat(raw);
  return Number.isFinite(n) ? n : 72;
}

export function initWorksScroll() {
  const track = document.querySelector('[data-works-track]');
  const pinWrap = document.querySelector('[data-works-pin]');
  const progressBar = document.querySelector('[data-works-progress]');
  if (!track || !pinWrap) return;

  const cards = track.querySelectorAll('[data-work-card]');
  const getScrollAmount = () => track.scrollWidth - window.innerWidth + 100;

  const horizontalScroll = gsap.to(track, {
    x: () => -getScrollAmount(),
    ease: 'none',
    scrollTrigger: {
      trigger: pinWrap,
      start: () => `top top+=${getHeaderHeight()}`,
      end: () => `+=${getScrollAmount()}`,
      pin: true,
      pinSpacing: true,
      scrub: 1,
      invalidateOnRefresh: true,
      anticipatePin: 1,
      onUpdate: (self) => {
        if (progressBar) progressBar.style.width = `${self.progress * 100}%`;
      },
    },
  });

  // 3D tilt on cards during scroll (на .work-card, не на inner — иначе ломаются скругления)
  cards.forEach((card) => {
    gsap.to(card, {
      scrollTrigger: {
        trigger: card,
        containerAnimation: horizontalScroll,
        start: 'left 80%',
        end: 'right 20%',
        scrub: true,
      },
      rotateY: 10,
      scale: 1.04,
      ease: 'none',
    });
  });

  cards.forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      gsap.to(card, {
        rotateY: x * 16,
        rotateX: -y * 14,
        duration: 0.4,
        ease: 'power2.out',
        transformPerspective: 1200,
      });
    });

    card.addEventListener('mouseleave', () => {
      gsap.to(card, {
        rotateY: 0,
        rotateX: 0,
        duration: 0.6,
        ease: 'power2.out',
      });
    });
  });

  return horizontalScroll;
}
