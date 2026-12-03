'use strict';
const header = document.querySelector('.header');
const nav = document.querySelector('#nav');
const toggle = document.querySelector('.header__toggle');
function setMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('header__nav--open', open);
}
header.classList.add('header--enhanced');
toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
nav.addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });
header.addEventListener('keydown', event => { if (event.key === 'Escape') { setMenu(false); if (toggle.offsetWidth) toggle.focus(); } });
matchMedia('(width < 1200px)').addEventListener('change', () => setMenu(false));

// Gallery: native modal, arrow keys and cyclic navigation.
const photos = [...document.querySelectorAll('.gallery__photo')];
const dialog = document.querySelector('.lightbox');
let current = 0;
function showPhoto(index) {
  current = (index + photos.length) % photos.length;
  const link = photos[current];
  const image = dialog.querySelector('.lightbox__image');
  image.src = link.href;
  image.alt = link.querySelector('img').alt;
  dialog.querySelector('figcaption').textContent = (current + 1) + ' / ' + photos.length + ' — ' + image.alt;
}
photos.forEach((link, index) => link.addEventListener('click', event => {
  if (!dialog.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  showPhoto(index);
  dialog.showModal();
}));
dialog.querySelector('.lightbox__close').addEventListener('click', () => dialog.close());
dialog.querySelector('.lightbox__prev').addEventListener('click', () => showPhoto(current - 1));
dialog.querySelector('.lightbox__next').addEventListener('click', () => showPhoto(current + 1));
dialog.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    showPhoto(current + (event.key === 'ArrowLeft' ? -1 : 1));
  }
});
dialog.addEventListener('click', event => { if (event.target === dialog) { const r = dialog.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close(); } });

// Add the real Formspree endpoint to the form's action attribute in index.html.
const form = document.querySelector('.form');
const submit = form.querySelector('button[type="submit"]');
const status = document.querySelector('#form-status');
const endpoint = form.getAttribute('action') || '';
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (!/^https:\/\/formspree\.io\/f\/[a-z0-9]+$/i.test(endpoint)) return;
  for (const field of form.querySelectorAll('[required]')) field.value = field.value.trim();
  if (!form.reportValidity()) return;
  submit.disabled = true;
  status.textContent = 'Отправляем сообщение…';
  try {
    const response = await fetch(endpoint, {method: 'POST', body: new FormData(form), headers: {Accept: 'application/json'}});
    if (!response.ok) throw new Error('Formspree rejected the request');
    form.reset();
    status.textContent = 'Сообщение отправлено.';
  } catch {
    status.textContent = 'Не удалось отправить сообщение. Проверьте подключение и попробуйте снова.';
  } finally { submit.disabled = false; }
});
if (/^https:\/\/formspree\.io\/f\/[a-z0-9]+$/i.test(endpoint)) {
  submit.disabled = false;
  status.textContent = 'При отправке данные формы обрабатываются сервисом Formspree.';
}
