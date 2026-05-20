# MOBIL — Портфолио мобилографа

Анимированный одностраничный сайт-портфолио с упором на motion и 3D.

## Возможности

- **Three.js** — 3D-смартфон в hero и интерактивная сцена в showcase
- **GSAP + ScrollTrigger** — горизонтальный скролл портфолио, reveal-секции, parallax
- **Lenis** — плавный скролл
- **Галерея** — фильтры, 3D-наклон карточек, lightbox
- **Форма обратной связи** — анимированные поля (подключите свой backend)

## Запуск

```bash
npm install
npm run dev
```

Откройте http://localhost:5173

## Сборка

```bash
npm run build
```

Файлы в папке `dist/`.

## Настройка

1. Замените фото Unsplash на свои в `index.html` и `src/gallery.js`
2. Обновите контакты (email, Telegram, Instagram)
3. Подключите форму к [Formspree](https://formspree.io) или своему API в `src/contact.js`
4. Измените имя и тексты в `index.html`
