import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { TOOLS, toolIconUrl } from '../toolsData.js';

gsap.registerPlugin(ScrollTrigger);

function toolInitials(name) {
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function createToolIcon(tool) {
  if (!tool.icon) {
    return `<span class="tool-card__initials">${toolInitials(tool.name)}</span>`;
  }

  const src = toolIconUrl(tool.icon);
  const fallback = toolInitials(tool.name);
  return `<img src="${src}" alt="" width="48" height="48" loading="lazy" decoding="async" class="tool-card__logo" data-tool-logo onerror="this.hidden=true;this.nextElementSibling?.classList.add('is-visible')" /><span class="tool-card__initials tool-card__initials--fallback">${fallback}</span>`;
}

function createToolCard(tool) {
  const card = document.createElement('article');
  card.className = 'tool-card';
  card.setAttribute('data-tool-card', '');
  card.style.setProperty('--tool-color', tool.color);

  card.innerHTML = `
    <div class="tool-card__inner">
      <div class="tool-card__visual" aria-hidden="true">
        <span class="tool-card__glow"></span>
        <span class="tool-card__icon">${createToolIcon(tool)}</span>
      </div>
      <div class="tool-card__meta">
        <span class="tool-card__cat">${tool.tag}</span>
        <h3>${tool.name}</h3>
        <p>${tool.desc}</p>
      </div>
    </div>
  `;

  return card;
}

function getHeaderHeight() {
  const raw = getComputedStyle(document.documentElement).getPropertyValue('--header-h').trim();
  const n = parseFloat(raw);
  return Number.isFinite(n) ? n : 72;
}

export function initToolsSection() {
  const track = document.querySelector('[data-tools-track]');
  if (!track) return;

  TOOLS.forEach((tool) => track.appendChild(createToolCard(tool)));
}

export function initToolsScroll() {
  const track = document.querySelector('[data-tools-track]');
  const pinWrap = document.querySelector('[data-tools-pin]');
  const progressBar = document.querySelector('[data-tools-progress]');
  if (!track || !pinWrap) return;

  const cards = track.querySelectorAll('[data-tool-card]');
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
        duration: 0.55,
        ease: 'power2.out',
      });
    });
  });

  return horizontalScroll;
}
