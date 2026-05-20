export function initCustomSelects() {
  document.querySelectorAll('[data-custom-select]').forEach((root) => {
    const select = root.querySelector('select');
    const trigger = root.querySelector('[data-select-trigger]');
    const valueEl = root.querySelector('[data-select-value]');
    const panel = root.querySelector('[data-select-panel]');
    const list = root.querySelector('[data-select-list]');
    const formGroup = root.closest('.form-group--select');
    const placeholder = root.dataset.placeholder || 'Выберите';

    if (!select || !trigger || !valueEl || !panel || !list || !formGroup) return;

    const panelHome = document.createElement('div');
    panelHome.className = 'custom-select__panel-home';
    panelHome.hidden = true;
    root.appendChild(panelHome);
    panelHome.appendChild(panel);
    panel.hidden = true;

    list.innerHTML = '';
    [...select.options].forEach((opt) => {
      if (!opt.value) return;
      const li = document.createElement('li');
      li.className = 'custom-select__option';
      li.setAttribute('role', 'option');
      li.dataset.value = opt.value;
      li.textContent = opt.textContent;
      if (opt.selected && opt.value) li.setAttribute('aria-selected', 'true');
      list.appendChild(li);
    });

    const syncFilled = () => {
      const has = Boolean(select.value);
      formGroup.classList.toggle('is-filled', has);
      if (has) {
        const opt = select.options[select.selectedIndex];
        valueEl.textContent = opt?.textContent || placeholder;
        list.querySelectorAll('.custom-select__option').forEach((el) => {
          el.classList.toggle('is-selected', el.dataset.value === select.value);
          el.setAttribute('aria-selected', el.dataset.value === select.value ? 'true' : 'false');
        });
      } else {
        valueEl.textContent = placeholder;
        list.querySelectorAll('.custom-select__option').forEach((el) => {
          el.classList.remove('is-selected');
          el.setAttribute('aria-selected', 'false');
        });
      }
    };

    const positionPanel = () => {
      const rect = trigger.getBoundingClientRect();
      const gap = 8;
      panel.style.left = `${rect.left}px`;
      panel.style.width = `${rect.width}px`;
      panel.style.top = `${rect.bottom + gap}px`;

      const maxH = Math.min(280, window.innerHeight * 0.5);
      list.style.maxHeight = `${maxH}px`;

      requestAnimationFrame(() => {
        const panelRect = panel.getBoundingClientRect();
        if (panelRect.bottom > window.innerHeight - 12) {
          const top = Math.max(12, rect.top - panelRect.height - gap);
          panel.style.top = `${top}px`;
        }
      });
    };

    const close = () => {
      if (!formGroup.classList.contains('is-open')) return;
      formGroup.classList.remove('is-open', 'is-focused');
      trigger.setAttribute('aria-expanded', 'false');
      panel.classList.remove('is-visible');
      panel.hidden = true;
      panelHome.appendChild(panel);
    };

    const open = () => {
      document.body.appendChild(panel);
      panel.hidden = false;
      formGroup.classList.add('is-open', 'is-focused');
      trigger.setAttribute('aria-expanded', 'true');
      positionPanel();
      requestAnimationFrame(() => panel.classList.add('is-visible'));
    };

    const toggle = () => {
      formGroup.classList.contains('is-open') ? close() : open();
    };

    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      toggle();
    });

    list.addEventListener('click', (e) => {
      const option = e.target.closest('.custom-select__option');
      if (!option) return;
      select.value = option.dataset.value;
      select.dispatchEvent(new Event('change', { bubbles: true }));
      syncFilled();
      close();
    });

    select.addEventListener('change', syncFilled);

    document.addEventListener('click', (e) => {
      if (!root.contains(e.target) && !panel.contains(e.target)) close();
    });

    trigger.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggle();
      }
      if (e.key === 'Escape') close();
    });

    window.addEventListener('resize', () => {
      if (formGroup.classList.contains('is-open')) positionPanel();
    });

    window.addEventListener(
      'scroll',
      () => {
        if (formGroup.classList.contains('is-open')) positionPanel();
      },
      true
    );

    const form = select.form;
    form?.addEventListener('reset', () => {
      requestAnimationFrame(() => {
        syncFilled();
        close();
      });
    });

    syncFilled();
  });
}
