import gsap from 'gsap';
import { initCustomSelects } from './animations/customSelect.js';

export function initContactForm() {
  initCustomSelects();
  const form = document.querySelector('[data-contact-form]');
  const submitBtn = document.querySelector('[data-submit]');
  const successEl = document.querySelector('[data-form-success]');

  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const formData = new FormData(form);
    const data = Object.fromEntries(formData);

    if (!data.name || !data.email || !data.service || !data.message) {
      shakeForm();
      return;
    }

    submitBtn.classList.add('is-loading');
    submitBtn.disabled = true;

    // Simulate API — replace with real endpoint (Formspree, EmailJS, etc.)
    await new Promise((r) => setTimeout(r, 1500));

    submitBtn.classList.remove('is-loading');
    submitBtn.disabled = false;
    form.reset();

    successEl.hidden = false;
    gsap.from(successEl, { y: 20, opacity: 0, duration: 0.5 });

    setTimeout(() => {
      gsap.to(successEl, {
        opacity: 0,
        duration: 0.3,
        onComplete: () => {
          successEl.hidden = true;
          gsap.set(successEl, { opacity: 1 });
        },
      });
    }, 5000);
  });
}

function shakeForm() {
  const form = document.querySelector('[data-contact-form]');
  gsap.to(form, {
    x: -8,
    duration: 0.08,
    repeat: 5,
    yoyo: true,
    ease: 'power1.inOut',
    onComplete: () => gsap.set(form, { x: 0 }),
  });
}
