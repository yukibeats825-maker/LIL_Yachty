'use strict';
(() => {
  const lab = document.querySelector('#lab');

  // Основные треки
  const tracks = [
    ['One Night', 'Lil Boat · 2016', 'Начни с мелодичного припева и воздушного бита — это ранний Yachty.', 'fig-7.jpg', 'Lil Boat', 'one-night.mp3'],
    ['NBAYOUNGBOAT', 'Lil Boat 2 · 2018', 'Здесь Yachty обменивается куплетами с YoungBoy Never Broke Again. Послушай, как меняется подача при каждом переходе.', 'fig-2.png', 'Lil Boat 2', 'nbayoungboat.mp3'],
    ['the BLACK seminole.', 'Let’s Start Here. · 2023', 'Начало альбома с психоделическими гитарами — хороший выбор, если хочется услышать Yachty за пределами трэпа.', 'fig-3.jpg', 'Let’s Start Here.', 'black-seminole.mp3']
  ];

  // Пасхалки: привязаны к индексу активной кнопки (0 — Лёгкий вайб, 1 — Больше энергии)
  const easterEggs = {
    0: ['Poland', 'Пасхалка · 2022', 'Секретный трек! Легендарный Poland, который завирусился в тиктоке.', 'fig-9.jpg', 'Poland', 'poland.mp3'],
    1: ['Coffin', 'Пасхалка · 2017', 'Секретный трек! Мрачный и тяжёлый звук, который раскрывает Yachty с другой стороны.', 'fig-10.jpg', 'Coffin', 'coffin.mp3']
  };

  const choices = lab.querySelector('.lab__choices');
  const buttons = [...choices.querySelectorAll('button')];
  const secretTrigger = lab.querySelector('.lab__secret-trigger');
  let currentActiveIndex = 0; // По умолчанию выбран «Лёгкий вайб»

  function updateUI(trackData, isEgg = false) {
    const [title, era, description, cover, album, file] = trackData;

    lab.querySelector('.lab__track h3').textContent = title;
    lab.querySelector('.lab__era').textContent = era;
    lab.querySelector('.lab__desc').textContent = description;

    const image = lab.querySelector('.lab__track img');
    image.src = 'assets/' + cover;
    image.alt = 'Обложка ' + album;

    // Загружаем трек в кастомный плеер лаборатории
    if (window.LabPlayer) {
      window.LabPlayer.load('assets/audio/' + encodeURIComponent(file));
    }
  }

  function setTrack(index) {
    currentActiveIndex = index;
    buttons.forEach((item, i) => item.setAttribute('aria-pressed', String(i === index)));
    updateUI(tracks[index], false);
  }

  buttons.forEach((button, index) => {
    button.addEventListener('click', () => setTrack(index));
  });

  // Клик по обложке — включаем пасхалку для активной кнопки
  secretTrigger.addEventListener('click', () => {
    if (easterEggs[currentActiveIndex]) {
      updateUI(easterEggs[currentActiveIndex], true);
      buttons.forEach(item => item.setAttribute('aria-pressed', 'false'));
    }
  });

  choices.hidden = false;

  // --- Квиз ---
  const quiz = lab.querySelector('#boat-quiz');
  const result = quiz.querySelector('.quiz__result');
  const notes = [...quiz.querySelectorAll('.quiz__note')];
  const answers = ['0', '1', '2'];
  const explanations = [
    'Lil Boat вышел в 2016 году и стал дебютным микстейпом артиста.',
    'Let’s Start Here. (2023) — поворот от трэпа к психоделическому року.',
    'One Night привлёк внимание к Lil Yachty задолго до его первого студийного альбома.'
  ];

  quiz.querySelectorAll('button').forEach(button => { button.hidden = false; });

  quiz.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(quiz);
    let score = 0;
    notes.forEach((note, i) => {
      const correct = data.get('q' + i) === answers[i];
      score += Number(correct);
      note.textContent = (correct ? 'Верно! ' : 'Не совсем. ') + explanations[i];
      note.hidden = false;
    });
    result.textContent = 'Результат: ' + score + ' из 3.';
  });

  quiz.addEventListener('reset', () => {
    result.textContent = '';
    notes.forEach(note => { note.hidden = true; });
  });
})();