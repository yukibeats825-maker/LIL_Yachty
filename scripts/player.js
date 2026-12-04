'use strict';
(() => {
  const fmt = s => {
    if (!isFinite(s) || s < 0) return '0:00';
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60).toString().padStart(2, '0');
    return `${m}:${sec}`;
  };

  const players = [...document.querySelectorAll('.player')];

  // Гарантированно останавливаем все плееры, кроме текущего
  function pauseOthers(current) {
    players.forEach(p => {
      if (p !== current) {
        const a = p.querySelector('audio');
        a.pause();
        a.currentTime = 0;
        p.classList.remove('is-playing');
      }
    });
  }

  // Навешиваем управление на каждый плеер
  players.forEach(player => {
    const audio = player.querySelector('audio');
    const toggle = player.querySelector('.player__toggle');
    const bar = player.querySelector('.player__bar');
    const fill = player.querySelector('.player__fill');
    const thumb = player.querySelector('.player__thumb');
    const timeEl = player.querySelector('.player__time');
    const durEl = player.querySelector('.player__duration');
    const mute = player.querySelector('.player__mute');

    const setProgress = () => {
      const pct = audio.duration ? (audio.currentTime / audio.duration) * 100 : 0;
      fill.style.width = pct + '%';
      thumb.style.left = pct + '%';
      bar.setAttribute('aria-valuenow', Math.round(pct));
      timeEl.textContent = fmt(audio.currentTime);
    };

    toggle.addEventListener('click', () => {
      if (audio.paused) {
        pauseOthers(player);
        audio.play().catch(() => {});
      } else {
        audio.pause();
      }
    });

    audio.addEventListener('play', () => {
      // Подстраховка: даже если play() вызван извне (LabPlayer), глушим остальных
      pauseOthers(player);
      player.classList.add('is-playing');
      toggle.setAttribute('aria-label', 'Пауза');
    });
    audio.addEventListener('pause', () => {
      player.classList.remove('is-playing');
      toggle.setAttribute('aria-label', 'Воспроизвести');
    });
    audio.addEventListener('loadedmetadata', () => {
      durEl.textContent = fmt(audio.duration);
    });
    audio.addEventListener('timeupdate', setProgress);
    audio.addEventListener('ended', () => {
      player.classList.remove('is-playing');
      setProgress();
    });

    const seek = e => {
      const rect = bar.getBoundingClientRect();
      const x = (e.touches ? e.touches[0].clientX : e.clientX) - rect.left;
      const ratio = Math.min(Math.max(x / rect.width, 0), 1);
      if (audio.duration) {
        audio.currentTime = ratio * audio.duration;
        setProgress();
      }
    };
    bar.addEventListener('click', seek);
    bar.addEventListener('keydown', e => {
      if (!audio.duration) return;
      if (e.key === 'ArrowRight') { audio.currentTime = Math.min(audio.currentTime + 5, audio.duration); e.preventDefault(); }
      if (e.key === 'ArrowLeft') { audio.currentTime = Math.max(audio.currentTime - 5, 0); e.preventDefault(); }
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toggle.click(); }
    });

    mute.addEventListener('click', () => {
      audio.muted = !audio.muted;
      mute.textContent = audio.muted ? '🔇' : '🔊';
    });
  });

  // API для лаборатории: грузит новый трек и гарантированно глушит все остальные
  window.LabPlayer = {
    load(src) {
      const player = document.querySelector('.player--lab');
      if (!player) return;

      // Сначала останавливаем ВСЕ плееры (включая лабораторный)
      players.forEach(p => {
        const a = p.querySelector('audio');
        a.pause();
        a.currentTime = 0;
        p.classList.remove('is-playing');
      });

      const audio = player.querySelector('audio');
      audio.src = src;
      audio.load();
      player.querySelector('.player__time').textContent = '0:00';
      player.querySelector('.player__duration').textContent = '0:00';
      player.querySelector('.player__fill').style.width = '0%';
      player.querySelector('.player__thumb').style.left = '0%';
      player.querySelector('.player__bar').setAttribute('aria-valuenow', '0');
      audio.play().catch(() => {});
    }
  };
})();