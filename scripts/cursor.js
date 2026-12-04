'use strict';
(() => {
  // Отключаем кастомный курсор на тач-устройствах (планшеты, телефоны)
  if (matchMedia('(pointer: coarse)').matches) return;

  const cursor = document.querySelector('.cursor');
  if (!cursor) return;

  const dot = cursor.querySelector('.cursor__dot');
  const ring = cursor.querySelector('.cursor__ring');

  let x = window.innerWidth / 2;
  let y = window.innerHeight / 2;
  let dotX = x, dotY = y;
  let ringX = x, ringY = y;
  let tx = x, ty = y;

  document.addEventListener('mousemove', e => {
    tx = e.clientX;
    ty = e.clientY;
  });

  function loop() {
    dotX += (tx - dotX) * 0.55;
    dotY += (ty - dotY) * 0.55;
    ringX += (tx - ringX) * 0.18;
    ringY += (ty - ringY) * 0.18;

    if (dot) dot.style.transform = `translate(${dotX}px, ${dotY}px) translate(-50%, -50%)`;
    if (ring) ring.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`;

    requestAnimationFrame(loop);
  }
  loop();

  const hoverSelector = 'a, button, input, textarea, label, .gallery__photo, .player__toggle, .player__bar, .player__mute, .lab__secret-trigger';
  
  document.addEventListener('mouseover', e => {
    if (e.target.closest(hoverSelector)) cursor.classList.add('cursor--hover');
  });
  document.addEventListener('mouseout', e => {
    if (e.target.closest(hoverSelector)) cursor.classList.remove('cursor--hover');
  });

  document.addEventListener('mouseleave', () => cursor.classList.add('cursor--hidden'));
  document.addEventListener('mouseenter', () => cursor.classList.remove('cursor--hidden'));

  document.documentElement.classList.add('has-custom-cursor');
})();