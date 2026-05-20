import gsap from 'gsap';
import { WORKS } from './worksData.js';
import { initVideoPlayer } from './videoPlayer.js';

export function initGallery(options = {}) {
  const player = initVideoPlayer(options);
  if (!player) return;

  document.querySelectorAll('[data-work-open]').forEach((el) => {
    const openFromEl = (e) => {
      e.preventDefault();
      const index = parseInt(el.getAttribute('data-work-open'), 10);
      if (Number.isFinite(index)) player.open(index);
    };
    el.addEventListener('click', openFromEl);
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openFromEl(e);
      }
    });
  });

  document.querySelectorAll('.work-card__preview').forEach((preview) => {
    const card = preview.closest('[data-work-card]');
    if (!card) return;

    const playPreview = () => {
      preview.play().catch(() => {});
    };
    const stopPreview = () => {
      preview.pause();
      preview.currentTime = 0;
    };

    card.addEventListener('mouseenter', playPreview);
    card.addEventListener('mouseleave', stopPreview);
    card.addEventListener('focusin', playPreview);
    card.addEventListener('focusout', stopPreview);
  });

  const filters = document.querySelectorAll('[data-filter]');
  const cards = document.querySelectorAll('[data-work-card]');

  filters.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.filter;
      filters.forEach((f) => f.classList.remove('active'));
      btn.classList.add('active');

      cards.forEach((card) => {
        const match = cat === 'all' || card.dataset.category === cat;
        gsap.to(card, {
          scale: match ? 1 : 0.9,
          opacity: match ? 1 : 0.3,
          duration: 0.4,
          onComplete: () => {
            card.classList.toggle('is-hidden', !match);
          },
        });
      });
    });
  });
}

export { WORKS };
