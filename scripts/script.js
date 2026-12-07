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

  // Плавный скролл для якорных ссылок
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const targetId = this.getAttribute('href');
      if (targetId === '#top') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const target = document.querySelector(targetId);
      if (target) {
        if (targetId === '#gallery') {
          const photosContainer = document.getElementById('photos');
          if (photosContainer) {
            photosContainer.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
          }
        }
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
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

// ===== Галерея =====
(() => {
  const grid = document.getElementById('photos');
  const dotsWrap = document.getElementById('galleryDots');
  const modal = document.getElementById('galleryModal');
  const prevArrow = document.getElementById('galleryPrev');
  const nextArrow = document.getElementById('galleryNext');
  
  if (!grid || !modal) return;

  const photos = [...grid.querySelectorAll('.gallery__photo')];
  if (!photos.length) return;

  const isMobile = () => matchMedia('(max-width: 767px)').matches;

  // ---------- СТРЕЛКИ ЛЕНТЫ (ДЕСКТОП) ----------
  if (prevArrow && nextArrow) {
    prevArrow.addEventListener('click', () => {
      grid.scrollBy({ left: -300, behavior: 'smooth' });
    });
    nextArrow.addEventListener('click', () => {
      grid.scrollBy({ left: 300, behavior: 'smooth' });
    });
  }

  // ---------- ТОЧКИ-ИНДИКАТОРЫ (МОБИЛЬНЫЕ) ----------
  if (dotsWrap) {
    photos.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.setAttribute('aria-label', `Фото ${i + 1}`);
      if (i === 0) dot.classList.add('is-active');
      dot.addEventListener('click', () => {
        photos[i].scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      });
      dotsWrap.appendChild(dot);
    });

    const dots = [...dotsWrap.querySelectorAll('button')];

    grid.addEventListener('scroll', () => {
      if (!isMobile()) return;
      const gridCenter = grid.scrollLeft + grid.clientWidth / 2;
      let closest = 0;
      let minDist = Infinity;
      photos.forEach((photo, i) => {
        const photoCenter = photo.offsetLeft + photo.offsetWidth / 2;
        const dist = Math.abs(photoCenter - gridCenter);
        if (dist < minDist) { minDist = dist; closest = i; }
      });
      dots.forEach((d, i) => d.classList.toggle('is-active', i === closest));
    }, { passive: true });
  }

  // ---------- МОДАЛКА (ДЕСКТОП) ----------
  const backdrop = modal.querySelector('.gallery-modal__backdrop');
  const img = modal.querySelector('.gallery-modal__image');
  const counter = modal.querySelector('.gallery-modal__counter');
  const btnClose = modal.querySelector('.gallery-modal__close');
  const btnPrev = modal.querySelector('.gallery-modal__prev');
  const btnNext = modal.querySelector('.gallery-modal__next');

  let currentIndex = 0;

  function openModal(index) {
    currentIndex = index;
    updateModal();
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function updateModal() {
    const source = photos[currentIndex].querySelector('img');
    img.src = source.src;
    img.alt = source.alt;
    counter.textContent = `${currentIndex + 1} / ${photos.length}`;
  }

  function nextPhoto() {
    currentIndex = (currentIndex + 1) % photos.length;
    updateModal();
  }

  function prevPhoto() {
    currentIndex = (currentIndex - 1 + photos.length) % photos.length;
    updateModal();
  }

  photos.forEach((btn, index) => {
    btn.addEventListener('click', () => {
      if (isMobile()) return;
      openModal(index);
    });
  });

  btnClose.addEventListener('click', closeModal);
  backdrop.addEventListener('click', closeModal);
  btnNext.addEventListener('click', nextPhoto);
  btnPrev.addEventListener('click', prevPhoto);

  document.addEventListener('keydown', (e) => {
    if (modal.getAttribute('aria-hidden') === 'true') return;
    if (e.key === 'Escape') closeModal();
    if (e.key === 'ArrowRight') nextPhoto();
    if (e.key === 'ArrowLeft') prevPhoto();
  });
})();