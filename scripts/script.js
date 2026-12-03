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
