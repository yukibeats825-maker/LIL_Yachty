'use strict';

// ===== Шапка (Бургер-меню) =====
(() => {
  const header = document.querySelector('.header');
  const nav = document.querySelector('#nav');
  const toggle = document.querySelector('.header__toggle');
  if (!header || !nav || !toggle) return;

  toggle.removeAttribute('hidden');

  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('header__nav--open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  }

  header.classList.add('header--enhanced');
  
  toggle.addEventListener('click', (e) => {
    e.preventDefault();
    const isOpen = toggle.getAttribute('aria-expanded') === 'true';
    setMenu(!isOpen);
  });

  nav.addEventListener('click', event => {
    if (event.target.closest('a') || event.target === nav || event.target.classList.contains('header__nav--open')) {
      setMenu(false);
    }
  });

  header.addEventListener('keydown', event => {
    if (event.key === 'Escape') { 
      setMenu(false); 
      if (toggle.offsetWidth) toggle.focus(); 
    }
  });

  const mq = matchMedia('(max-width: 1024px)');
  if (mq.addEventListener) mq.addEventListener('change', () => setMenu(false));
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

// ===== Кнопка "Наверх" =====
(() => {
  const btn = document.getElementById('scrollTop');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 300) {
      btn.classList.add('is-visible');
    } else {
      btn.classList.remove('is-visible');
    }
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();