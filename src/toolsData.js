/** Локальные SVG в assets/tools — не зависят от CDN */
export const TOOLS = [
  {
    name: 'CapCut',
    tag: 'Reels · TikTok',
    desc: 'Вертикальный монтаж, авто-субтитры и трендовые эффекты для Reels и Shorts.',
    color: '#00f2ea',
    icon: 'capcut.svg',
  },
  {
    name: 'Premiere Pro',
    tag: 'Монтаж · реклама',
    desc: 'Основной таймлайн: реклама, ролики для брендов, многослойный монтаж и звук.',
    color: '#9999ff',
    icon: 'premiere.svg',
  },
  {
    name: 'After Effects',
    tag: 'Motion · VFX',
    desc: 'Анимация титров, переходы, лёгкий motion design и постобработка кадров.',
    color: '#d8a8ff',
    icon: 'aftereffects.svg',
  },
  {
    name: 'DaVinci Resolve',
    tag: 'Цвет · grading',
    desc: 'Профессиональный цветокор и финальный grading перед экспортом в 4K.',
    color: '#ff6b6b',
    icon: 'davinci.svg',
  },
  {
    name: 'Final Cut Pro',
    tag: 'Быстрый монтаж',
    desc: 'Сборка проектов на Mac: быстрый ритм, прокси и экспорт под соцсети.',
    color: '#e8e8ee',
    icon: 'apple.svg',
  },
  {
    name: 'Lightroom',
    tag: 'Цвет фото',
    desc: 'RAW-съёмка с iPhone: пресеты, кривые и пакетная обработка фото для ленты.',
    color: '#31a8ff',
    icon: 'lightroom.svg',
  },
  {
    name: 'InShot',
    tag: 'Мобильный монтаж',
    desc: 'Быстрые правки и stories прямо на телефоне перед публикацией.',
    color: '#ff4d6d',
    icon: null,
  },
  {
    name: 'VN',
    tag: 'Вертикальное видео',
    desc: 'Лёгкий монтаж вертикалки, музыка и базовый цвет на мобильном.',
    color: '#7b61ff',
    icon: null,
  },
  {
    name: 'Filmora',
    tag: 'Соцсети',
    desc: 'Шаблоны и эффекты для контента в соцсетях и UGC-роликов.',
    color: '#5cb8ff',
    icon: null,
  },
  {
    name: 'Photoshop',
    tag: 'Обложки · баннеры',
    desc: 'Обложки, превью и баннеры для Reels, YouTube и карточек проектов.',
    color: '#31a8ff',
    icon: 'photoshop.svg',
  },
];

export function toolIconUrl(filename) {
  return new URL(`../assets/tools/${filename}`, import.meta.url).href;
}
