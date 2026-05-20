import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initAboutScene } from '../three/aboutScene.js';

gsap.registerPlugin(ScrollTrigger);

export function initAboutSection() {
  const section = document.querySelector('#about');
  if (!section) return;

  const items = section.querySelectorAll('[data-about-item]');
  const skills = section.querySelectorAll('[data-skill]');
  const badges = section.querySelectorAll('[data-about-badge]');
  const visual = section.querySelector('[data-about-visual]');
  const frame = section.querySelector('[data-about-tilt]');
  const glow = section.querySelector('.about__frame-glow');
  const panel = section.querySelector('.about__panel');
  const canvas = document.getElementById('about-canvas');

  let aboutScene;
  if (canvas) {
    aboutScene = initAboutScene(canvas);
    ScrollTrigger.create({
      trigger: section,
      start: 'top bottom',
      end: 'bottom top',
      scrub: 1.2,
      onUpdate: (self) => aboutScene?.setScrollProgress(self.progress),
    });
  }

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    gsap.set([...items, ...skills, ...badges], { opacity: 1, y: 0, scale: 1, x: 0 });
    return;
  }

  gsap.set(items, { opacity: 0, y: 28 });
  gsap.set(skills, { opacity: 0, y: 16, scale: 0.92 });
  gsap.set(badges, { opacity: 0, scale: 0.6 });

  const enterTl = gsap.timeline({
    scrollTrigger: {
      trigger: section,
      start: 'top 72%',
      toggleActions: 'play none none none',
    },
  });

  enterTl.to(items, {
    opacity: 1,
    y: 0,
    duration: 0.75,
    stagger: 0.12,
    ease: 'power3.out',
  });

  if (frame) {
    enterTl.from(
      frame,
      { scale: 0.9, rotateY: -12, opacity: 0, duration: 0.95, ease: 'power3.out' },
      0
    );
  }

  if (badges.length) {
    enterTl.to(
      badges,
      { opacity: 1, scale: 1, duration: 0.5, stagger: 0.1, ease: 'back.out(2)' },
      0.15
    );
  }

  enterTl.to(
    skills,
    {
      opacity: 1,
      y: 0,
      scale: 1,
      duration: 0.45,
      stagger: 0.04,
      ease: 'power2.out',
    },
    0.4
  );

  if (glow) {
    gsap.to(glow, {
      scale: 1.12,
      opacity: 0.85,
      duration: 2.8,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
    });
  }

  badges.forEach((badge, i) => {
    gsap.to(badge, {
      y: i % 2 === 0 ? -5 : 5,
      duration: 2.2 + i * 0.25,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
    });
  });

  if (visual) {
    gsap.to(visual, {
      scrollTrigger: {
        trigger: section,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1,
      },
      y: -24,
      ease: 'none',
    });
  }

  if (panel) {
    gsap.to(panel, {
      scrollTrigger: {
        trigger: section,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1,
      },
      y: -12,
      ease: 'none',
    });
  }

  if (frame && visual) {
    visual.addEventListener('mousemove', (e) => {
      const rect = visual.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      gsap.to(frame, {
        rotateY: x * 12,
        rotateX: -y * 8,
        duration: 0.45,
        ease: 'power2.out',
      });
    });
    visual.addEventListener('mouseleave', () => {
      gsap.to(frame, {
        rotateY: 0,
        rotateX: 0,
        duration: 0.65,
        ease: 'elastic.out(1, 0.55)',
      });
    });
  }

  skills.forEach((skill) => {
    skill.addEventListener('mouseenter', () => {
      gsap.to(skill, {
        scale: 1.04,
        y: -2,
        borderColor: 'rgba(255, 77, 109, 0.45)',
        color: 'var(--text)',
        duration: 0.25,
      });
    });
    skill.addEventListener('mouseleave', () => {
      gsap.to(skill, {
        scale: 1,
        y: 0,
        borderColor: 'rgba(255, 255, 255, 0.08)',
        color: '',
        duration: 0.35,
        ease: 'power2.out',
      });
    });
  });
}
