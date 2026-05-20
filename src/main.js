import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
import { runLoader } from './animations/loader.js';
import { prepareHeroText, playHeroEntrance } from './animations/heroText.js';
import { initHeroPhone } from './animations/heroPhone.js';
import { initHeroScene } from './three/heroScene.js';
import { initToolsSection, initToolsScroll } from './animations/tools.js';
import { initAboutSection } from './animations/about.js';
import { initProcessSection } from './animations/process.js';
import { initScrollAnimations, initWorksScroll } from './animations/scroll.js';
import {
  initCursorGlow,
  initMagnetic,
  initHeader,
  initMobileMenu,
  initCounters,
} from './animations/ui.js';
import { initGallery } from './gallery.js';
import { initContactForm } from './contact.js';
import { initCustomScrollbar } from './animations/scrollbar.js';

async function init({ deferScrollRefresh = false } = {}) {
  const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    touchMultiplier: 1.5,
  });

  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const id = anchor.getAttribute('href');
      if (id === '#') return;
      const target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        lenis.scrollTo(target, { offset: -72, duration: 1.5 });
      }
    });
  });

  const heroCanvas = document.getElementById('hero-canvas');
  let heroScene;

  if (heroCanvas) heroScene = initHeroScene(heroCanvas);

  initHeroPhone();

  ScrollTrigger.create({
    trigger: '#hero',
    start: 'top top',
    end: 'bottom top',
    scrub: 1.2,
    onUpdate: (self) => heroScene?.setScrollProgress(self.progress),
  });

  initCursorGlow();
  initHeader();
  initMobileMenu();
  initCounters();
  initGallery({ lenis });
  initContactForm();
  initToolsSection();
  initAboutSection();
  initProcessSection();
  initMagnetic();
  const customScrollbar = initCustomScrollbar(lenis);

  const { heroParallax } = initScrollAnimations(lenis) || {};
  initWorksScroll();
  initToolsScroll();

  if (!deferScrollRefresh) {
    window.addEventListener('load', () => {
      ScrollTrigger.refresh();
      lenis.resize();
      customScrollbar?.refresh();
    });
  }

  ScrollTrigger.addEventListener('refresh', () => {
    lenis.resize();
    customScrollbar?.refresh();
  });

  return { heroParallax, lenis, customScrollbar };
}

function refreshLayout(lenis, customScrollbar) {
  ScrollTrigger.refresh();
  lenis?.resize();
  customScrollbar?.refresh();
}

async function bootstrap() {
  prepareHeroText();

  await runLoader();

  document.body.classList.add('is-ready');

  const intro = playHeroEntrance();
  const { heroParallax, lenis, customScrollbar } = (await init({ deferScrollRefresh: true })) || {};

  if (intro) {
    await intro;
  }

  heroParallax?.scrollTrigger?.enable();
  refreshLayout(lenis, customScrollbar);

  if (document.readyState === 'complete') {
    requestAnimationFrame(() => refreshLayout(lenis, customScrollbar));
  } else {
    window.addEventListener(
      'load',
      () => refreshLayout(lenis, customScrollbar),
      { once: true }
    );
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
