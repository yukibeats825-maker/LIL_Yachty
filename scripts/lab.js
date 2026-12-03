'use strict';
(() => {
  const lab = document.querySelector('#lab');
  const tracks = [
    ['One Night', 'Lil Boat · 2016', 'Начни с мелодичного припева и воздушного бита — это ранний Yachty.', 'fig-7.jpg', 'Lil Boat'],
    ['NBAYOUNGBOAT', 'Lil Boat 2 · 2018', 'Здесь Yachty обменивается куплетами с YoungBoy Never Broke Again. Послушай, как меняется подача при каждом переходе.', 'fig-2.png', 'Lil Boat 2'],
    ['the BLACK seminole.', 'Let’s Start Here. · 2023', 'Начало альбома с психоделическими гитарами — хороший выбор, если хочется услышать Yachty за пределами трэпа.', 'fig-3.jpg', 'Let’s Start Here.']
  ];
  const choices = lab.querySelector('.lab__choices');
  const buttons = [...choices.querySelectorAll('button')];
  buttons.forEach((button, index) => button.addEventListener('click', () => {
    const [title, era, description, cover, album] = tracks[index];
    buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    lab.querySelector('.lab__track h3').textContent = title;
    lab.querySelector('.lab__era').textContent = era;
    lab.querySelector('.lab__desc').textContent = description;
    const image = lab.querySelector('.lab__track img');
    image.src = 'assets/' + cover;
    image.alt = 'Обложка ' + album;
    lab.querySelector('.lab__listen').href = 'https://open.spotify.com/search/' + encodeURIComponent('Lil Yachty ' + title);
  }));
  choices.hidden = false;
  const quiz = lab.querySelector('#boat-quiz');
  const result = quiz.querySelector('.quiz__result');
  const notes = [...quiz.querySelectorAll('.quiz__note')];
  const answers = ['0', '1', '2'];
  const explanations = ['Lil Boat вышел в 2016 году и стал дебютным микстейпом артиста.', 'Let’s Start Here. (2023) — поворот от трэпа к психоделическому року.', 'One Night привлёк внимание к Lil Yachty задолго до его первого студийного альбома.'];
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
