'use strict';

// ===== Шапка =====
(() => {
  const header = document.querySelector('.header');
  const nav = document.querySelector('#nav');
  const toggle = document.querySelector('.header__toggle');
  if (!header || !nav || !toggle) return;

  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('header__nav--open', open);
  }
  header.classList.add('header--enhanced');
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });
  header.addEventListener('keydown', event => {
    if (event.key === 'Escape') { setMenu(false); if (toggle.offsetWidth) toggle.focus(); }
  });
  const mq = matchMedia('(width < 768px)');
  if (mq.addEventListener) mq.addEventListener('change', () => setMenu(false));
})();

// ===== Галерея =====
(() => {
  const gallery = document.querySelector('#photos');
  const dialog = document.querySelector('.lightbox');
  if (!gallery || !dialog) {
    console.warn('[gallery] не найден #photos или .lightbox');
    return;
  }

  const photos = [...gallery.querySelectorAll('.gallery__photo')];
  let current = 0;

  function showPhoto(index) {
    if (!photos.length) return;
    current = (index + photos.length) % photos.length;
    const link = photos[current];
    const img = link.querySelector('img');
    const image = dialog.querySelector('.lightbox__image');
    if (image) {
      image.src = link.href;
      image.alt = img ? img.alt : '';
    }
    const caption = dialog.querySelector('.lightbox__caption') || dialog.querySelector('figcaption');
    if (caption) caption.textContent = (current + 1) + ' / ' + photos.length;
  }

  // Делегирование — ловит клик на любом потомке .gallery__photo
  gallery.addEventListener('click', event => {
    const link = event.target.closest('.gallery__photo');
    if (!link) return;
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const idx = photos.indexOf(link);
    if (idx === -1) return;
    showPhoto(idx);
    try {
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
    } catch (e) {
      console.error('[gallery] showModal failed:', e);
    }
  });

  const closeBtn = dialog.querySelector('.lightbox__close');
  const prevBtn = dialog.querySelector('.lightbox__prev');
  const nextBtn = dialog.querySelector('.lightbox__next');

  if (closeBtn) closeBtn.addEventListener('click', () => dialog.close());
  if (prevBtn) prevBtn.addEventListener('click', () => showPhoto(current - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => showPhoto(current + 1));

  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); showPhoto(current - 1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); showPhoto(current + 1); }
  });

  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right ||
        event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  });
})();

// ===== Форма =====
(() => {
  const form = document.querySelector('.form');
  if (!form) return;
  const submit = form.querySelector('button[type="submit"]');
  const feedback = document.querySelector('#form-status');
  const fields = [...form.querySelectorAll('[required]')];
  const endpoint = form.getAttribute('action') || '';
  const configured = /^https:\/\/formspree\.io\/f\/[a-z0-9]+$/i.test(endpoint);

  function validate(field) {
    const message = !field.value.trim() ? 'Заполните поле.'
      : !field.validity.valid ? 'Введите корректный адрес почты.' : '';
    if (message) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
    const helperId = field.getAttribute('aria-describedby');
    if (helperId) {
      const helper = document.getElementById(helperId);
      if (helper) helper.textContent = message || 'Обязательное поле';
    }
    return !message;
  }

  fields.forEach(field => {
    field.addEventListener('blur', () => { if (field.value || field.hasAttribute('aria-invalid')) validate(field); });
    field.addEventListener('input', () => { if (field.hasAttribute('aria-invalid')) validate(field); });
  });

  if (configured && feedback) feedback.textContent = 'При отправке данные формы обрабатываются сервисом Formspree.';

  form.addEventListener('submit', async event => {
    event.preventDefault();
    const invalid = fields.filter(field => !validate(field));
    if (invalid.length) {
      if (feedback) feedback.textContent = 'Проверьте выделенные поля.';
      invalid[0].focus();
      return;
    }
    if (!configured) {
      if (feedback) feedback.textContent = 'Поля заполнены верно. Сообщение не отправлено: Formspree ещё не настроен.';
      return;
    }
    if (submit) submit.disabled = true;
    if (feedback) feedback.textContent = 'Отправляем сообщение…';
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' }
      });
      if (!response.ok) throw new Error('Formspree rejected the request');
      form.reset();
      if (feedback) feedback.textContent = 'Сообщение отправлено.';
    } catch {
      if (feedback) feedback.textContent = 'Не удалось отправить сообщение. Попробуйте снова.';
    } finally {
      if (submit) submit.disabled = false;
    }
  });
})();