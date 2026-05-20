import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initProcessScene } from '../three/processScene.js';

gsap.registerPlugin(ScrollTrigger);

const STAGES = [
  {
    num: '01',
    title: 'Бриф и концепция',
    desc: 'Обсуждаем задачу, аудиторию и референсы. Формируем moodboard и визуальное направление съёмки.',
    duration: '1 день',
    tags: ['Звонок', 'Референсы', 'Moodboard'],
    accent: '#ff4d6d',
    glyph: '◎',
  },
  {
    num: '02',
    title: 'Сценарий и раскадровка',
    desc: 'План кадров, локации, свет и реквизит. Согласовываем сценарий до выезда на площадку.',
    duration: '1–2 дня',
    tags: ['Сценарий', 'Локации', 'Свет'],
    accent: '#ff9f43',
    glyph: '▣',
  },
  {
    num: '03',
    title: 'Съёмка на iPhone',
    desc: 'ProRAW и 4K, работа со светом и композицией. Снимаю дубли, чтобы на посте был выбор лучших кадров.',
    duration: '1 день',
    tags: ['ProRAW', '4K', 'Дубли'],
    accent: '#7b61ff',
    glyph: '◉',
  },
  {
    num: '04',
    title: 'Отбор и цветокоррекция',
    desc: 'Отбираю сильные кадры, делаю grading и ретушь в мобильном и десктопном пайплайне.',
    duration: '1–2 дня',
    tags: ['Grading', 'Ретушь', 'Lightroom'],
    accent: '#31a8ff',
    glyph: '◐',
  },
  {
    num: '05',
    title: 'Монтаж и звук',
    desc: 'Собираю Reels, stories и ролики: ритм, субтитры, музыка и экспорт под площадки.',
    duration: '1–3 дня',
    tags: ['Reels', 'Субтитры', 'Звук'],
    accent: '#00f2ea',
    glyph: '▶',
  },
  {
    num: '06',
    title: 'Сдача и правки',
    desc: 'Передаю материалы в облаке, один раунд правок включён. Финальный экспорт в нужных форматах.',
    duration: '48 ч',
    tags: ['4K', 'Облако', 'Правки'],
    accent: '#ff4d6d',
    glyph: '✓',
  },
];

function createStageCard(data, index) {
  const li = document.createElement('li');
  const side = index % 2 === 0 ? 'left' : 'right';
  li.className = `stage-card stage-card--${side}`;
  li.setAttribute('data-stage-card', '');
  li.style.setProperty('--stage-accent', data.accent);

  const tagsHtml = data.tags.map((t) => `<span>${t}</span>`).join('');

  li.innerHTML = `
    <span class="stage-card__dot" data-process-dot aria-hidden="true"></span>
    <article class="stage-card__inner">
      <div class="stage-card__glow" aria-hidden="true"></div>
      <header class="stage-card__head">
        <span class="stage-card__glyph" aria-hidden="true">${data.glyph}</span>
        <span class="stage-card__num">${data.num}</span>
        <span class="stage-card__duration">
          <span class="stage-card__duration-label">Срок</span>
          ${data.duration}
        </span>
      </header>
      <h3 class="stage-card__title">${data.title}</h3>
      <p class="stage-card__desc">${data.desc}</p>
      <div class="stage-card__tags">${tagsHtml}</div>
    </article>
  `;

  return li;
}

function bindCardTilt(card) {
  const inner = card.querySelector('.stage-card__inner');
  if (!inner || window.matchMedia('(pointer: coarse)').matches) return;

  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    gsap.to(inner, {
      rotateY: x * 12,
      rotateX: -y * 10,
      duration: 0.45,
      ease: 'power2.out',
      transformPerspective: 900,
    });
  });

  card.addEventListener('mouseleave', () => {
    gsap.to(inner, {
      rotateY: 0,
      rotateX: 0,
      duration: 0.55,
      ease: 'power2.out',
    });
  });
}

function setActiveCard(cards, index) {
  cards.forEach((card, i) => {
    card.classList.toggle('is-active', i === index);
    card.classList.toggle('is-revealed', i <= index);
  });
}

/** Плавная S-образная линия через центр, с лёгким покачиванием к сторонам */
export function layoutTimelinePath(body, svg, cards) {
  const track = svg?.querySelector('[data-process-path-track]');
  const fill = svg?.querySelector('[data-process-path-fill]');
  if (!body || !track || !fill || !cards.length) return fill;

  const w = body.clientWidth;
  const cx = w * 0.5;
  const bodyTop = body.getBoundingClientRect().top;
  const swayAmp = Math.min(42, w * 0.045);

  const pts = cards.map((card, i) => {
    const r = card.getBoundingClientRect();
    return {
      x: cx,
      y: r.top - bodyTop + Math.min(r.height * 0.28, 56),
      sway: (i % 2 === 0 ? -1 : 1) * swayAmp,
    };
  });

  const y0 = Math.max(16, pts[0].y - 36);
  let d = `M ${cx} ${y0}`;

  pts.forEach((p, i) => {
    const prev = i > 0 ? pts[i - 1] : { x: cx, y: y0, sway: 0 };
    const dy = p.y - prev.y;
    if (dy < 2) return;
    d += ` C ${prev.x + prev.sway} ${prev.y + dy * 0.48}, ${p.x + p.sway} ${p.y - dy * 0.48}, ${p.x} ${p.y}`;
  });

  const last = pts[pts.length - 1];
  const tail = Math.min(body.clientHeight - 12, last.y + 28);
  d += ` C ${last.x + last.sway * 0.35} ${last.y + 14}, ${cx} ${tail - 10}, ${cx} ${tail}`;

  track.setAttribute('d', d);
  fill.setAttribute('d', d);
  return fill;
}

function cardRevealX(card) {
  return card.classList.contains('stage-card--right') ? 52 : -52;
}

function initTimelineScroll(body, svg, list, cards, note) {
  const fillPath = layoutTimelinePath(body, svg, cards);
  const dots = body.querySelectorAll('[data-process-dot]');
  const inners = body.querySelectorAll('.stage-card__inner');
  const count = cards.length;

  let pathLen = 0;
  if (fillPath) {
    pathLen = fillPath.getTotalLength();
    gsap.set(fillPath, { strokeDasharray: pathLen, strokeDashoffset: pathLen });
  }

  const scrollTl = gsap.timeline({
    scrollTrigger: {
      trigger: list,
      start: 'top 72%',
      end: 'bottom 28%',
      scrub: 0.6,
      onUpdate: (self) => {
        const idx = Math.min(count - 1, Math.floor(self.progress * count));
        setActiveCard(cards, idx);
      },
    },
  });

  if (fillPath) {
    scrollTl.to(fillPath, { strokeDashoffset: 0, ease: 'none', duration: 1 }, 0);
  }

  cards.forEach((card, i) => {
    const dot = dots[i];
    const inner = inners[i];
    if (!dot || !inner) return;

    const t = count > 1 ? (i / (count - 1)) * 0.92 : 0;
    const segment = 0.08;

    scrollTl.to(dot, { scale: 1, opacity: 1, duration: segment, ease: 'back.out(2.2)' }, t);
    scrollTl.to(
      inner,
      { opacity: 1, x: 0, scale: 1, duration: segment + 0.04, ease: 'power3.out' },
      t + 0.02
    );
  });

  if (note) {
    scrollTl.fromTo(
      note,
      { opacity: 0, y: 24 },
      { opacity: 1, y: 0, duration: 0.12, ease: 'power2.out' },
      0.94
    );
  }

  return { scrollTl, fillPath };
}

export function initProcessSection() {
  const section = document.querySelector('#process');
  const list = document.querySelector('[data-process]');
  const stage = section?.querySelector('[data-process-stage]');
  const body = section?.querySelector('[data-process-body]');
  const svg = section?.querySelector('[data-process-svg]');
  const canvas = document.getElementById('process-canvas');
  if (!section || !list || !stage || !body || !svg) return;

  list.innerHTML = '';
  STAGES.forEach((data, i) => list.appendChild(createStageCard(data, i)));

  const cards = [...list.querySelectorAll('[data-stage-card]')];
  const note = section.querySelector('[data-process-note]');
  const fillPath = svg.querySelector('[data-process-path-fill]');
  const dots = body.querySelectorAll('[data-process-dot]');
  const inners = body.querySelectorAll('.stage-card__inner');

  let processScene;
  if (canvas) {
    processScene = initProcessScene(canvas);
    ScrollTrigger.create({
      trigger: section,
      start: 'top bottom',
      end: 'bottom top',
      scrub: 1.2,
      onUpdate: (self) => processScene?.setScrollProgress(self.progress),
    });
  }

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduced) {
    layoutTimelinePath(body, svg, cards);
    if (fillPath) {
      const len = fillPath.getTotalLength();
      gsap.set(fillPath, { strokeDasharray: len, strokeDashoffset: 0 });
    }
    gsap.set(dots, { scale: 1, opacity: 1 });
    gsap.set(inners, { opacity: 1, x: 0, scale: 1 });
    if (note) gsap.set(note, { opacity: 1, y: 0 });
    cards.forEach((c) => c.classList.add('is-active', 'is-revealed'));
    return processScene;
  }

  gsap.set(dots, { scale: 0, opacity: 0 });
  cards.forEach((card) => {
    const inner = card.querySelector('.stage-card__inner');
    if (inner) gsap.set(inner, { opacity: 0, x: cardRevealX(card), scale: 0.94 });
  });
  if (note) gsap.set(note, { opacity: 0, y: 24 });

  let timelineState = null;

  const relayout = () => {
    layoutTimelinePath(body, svg, cards);
    const path = svg.querySelector('[data-process-path-fill]');
    if (!path) return;
    const len = path.getTotalLength();
    gsap.set(path, { strokeDasharray: len });
    if (reduced) gsap.set(path, { strokeDashoffset: 0 });
    else if (timelineState?.scrollTl) {
      const st = timelineState.scrollTl.scrollTrigger;
      const progress = st?.progress ?? 0;
      gsap.set(path, { strokeDashoffset: len * (1 - progress) });
    }
    ScrollTrigger.refresh();
  };

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      timelineState = initTimelineScroll(body, svg, list, cards, note);
      ScrollTrigger.refresh();
    });
  });

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(relayout, 160);
  });

  cards.forEach((card) => bindCardTilt(card));

  return processScene;
}
