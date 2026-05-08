// ============================================================
//  STACJA SHIBUYA — player.js
//  Logika odtwarzacza. Nie musisz tu nic zmieniać.
// ============================================================

(function () {
  'use strict';

  // ── DOM refs ────────────────────────────────────────────────
  const audio         = document.getElementById('audioEl');
  const playBtn       = document.getElementById('playBtn');
  const prevBtn       = document.getElementById('prevBtn');
  const nextBtn       = document.getElementById('nextBtn');
  const progressTrack = document.getElementById('progressTrack');
  const progressFill  = document.getElementById('progressFill');
  const progressThumb = document.getElementById('progressThumb');
  const timeCurrent   = document.getElementById('timeCurrent');
  const timeDuration  = document.getElementById('timeDuration');
  const playerTitle   = document.getElementById('playerTitle');
  const playerEp      = document.getElementById('playerEp');
  const volumeTrack   = document.getElementById('volumeTrack');
  const volumeFill    = document.getElementById('volumeFill');
  const showsGrid     = document.getElementById('showsGrid');
  const showCount     = document.getElementById('showCount');
  const iconPlay      = playBtn.querySelector('.icon-play');
  const iconPause     = playBtn.querySelector('.icon-pause');

  // ── State ───────────────────────────────────────────────────
  let currentIdx  = -1;
  let isPlaying   = false;
  let vol         = 0.8;
  let isDragging  = false;

  // ── Helpers ─────────────────────────────────────────────────
  function fmt(s) {
    if (!s || isNaN(s)) return '0:00';
    const m   = Math.floor(s / 60);
    const sec = String(Math.floor(s % 60)).padStart(2, '0');
    return `${m}:${sec}`;
  }

  function fmtDate(str) {
    const d = new Date(str + 'T00:00:00');
    return d.toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  function setPlaying(state) {
    isPlaying = state;
    iconPlay.style.display  = state ? 'none' : '';
    iconPause.style.display = state ? '' : 'none';
  }

  function pct(current, total) {
    return total ? Math.min(100, (current / total) * 100) : 0;
  }

  // ── Render show list ─────────────────────────────────────────
  function renderShows() {
    const total = SHOWS.length;
    showCount.textContent = `${total} audycj${total === 1 ? 'a' : total < 5 ? 'e' : 'i'}`;
    showsGrid.innerHTML = '';

    SHOWS.forEach((show, idx) => {
      const card = document.createElement('article');
      card.className = 'show-card';
      card.dataset.idx = idx;
      card.setAttribute('role', 'listitem');
      card.setAttribute('tabindex', '0');
      card.setAttribute('aria-label', `Odtwórz: ${show.title}`);

      const tagsHtml = show.tags
        .map(t => `<span class="card-tag">${t}</span>`)
        .join('');

      card.innerHTML = `
        <div class="card-top">
          <span class="card-ep">EP. ${String(show.id).padStart(3, '0')}</span>
          <span class="card-date">${fmtDate(show.date)}</span>
        </div>
        <h3 class="card-title">${show.title}</h3>
        <p class="card-desc">${show.description}</p>
        <div class="card-footer">
          <div class="card-tags">${tagsHtml}</div>
          <span class="card-duration">${show.duration}</span>
        </div>
        <div class="card-play-btn" aria-hidden="true">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="white">
            <path d="M8 5v14l11-7z"/>
          </svg>
        </div>
      `;

      card.addEventListener('click', () => loadShow(idx));
      card.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); loadShow(idx); }
      });

      showsGrid.appendChild(card);
    });
  }

  // ── Load & play show ─────────────────────────────────────────
  function loadShow(idx) {
    if (idx < 0 || idx >= SHOWS.length) return;

    currentIdx = idx;
    const show = SHOWS[idx];

    // Highlight active card
    document.querySelectorAll('.show-card').forEach((c, i) => {
      c.classList.toggle('is-active', i === idx);
    });

    // Update player info
    playerTitle.textContent = show.title;
    playerEp.textContent    = `EP. ${String(show.id).padStart(3, '0')} · ${fmtDate(show.date)}`;

    // Set audio & play
    audio.src    = show.audioUrl;
    audio.volume = vol;
    audio.load();

    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => setPlaying(true))
        .catch(() => {
          // Autoplay blocked by browser — user must click play
          setPlaying(false);
        });
    }

    // Scroll to card on mobile
    const card = showsGrid.querySelector(`[data-idx="${idx}"]`);
    if (card) card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  // ── Play / Pause toggle ──────────────────────────────────────
  function togglePlay() {
    if (currentIdx < 0) {
      if (SHOWS.length) loadShow(0);
      return;
    }
    if (isPlaying) {
      audio.pause();
      setPlaying(false);
    } else {
      audio.play().then(() => setPlaying(true)).catch(() => {});
    }
  }

  // ── Audio events ─────────────────────────────────────────────
  audio.addEventListener('timeupdate', () => {
    if (isDragging || !audio.duration) return;
    const p = pct(audio.currentTime, audio.duration);
    progressFill.style.width  = p + '%';
    progressThumb.style.left  = p + '%';
    progressTrack.setAttribute('aria-valuenow', Math.round(p));
    timeCurrent.textContent = fmt(audio.currentTime);
  });

  audio.addEventListener('loadedmetadata', () => {
    timeDuration.textContent = fmt(audio.duration);
  });

  audio.addEventListener('ended', () => {
    setPlaying(false);
    if (currentIdx < SHOWS.length - 1) loadShow(currentIdx + 1);
  });

  audio.addEventListener('error', () => {
    setPlaying(false);
    playerTitle.textContent = '⚠ Błąd ładowania pliku';
  });

  // ── Progress bar scrubbing ───────────────────────────────────
  function seek(e) {
    if (!audio.duration) return;
    const rect = progressTrack.getBoundingClientRect();
    const x    = (e.touches ? e.touches[0].clientX : e.clientX) - rect.left;
    const p    = Math.max(0, Math.min(1, x / rect.width));
    audio.currentTime = p * audio.duration;
    progressFill.style.width = (p * 100) + '%';
    progressThumb.style.left = (p * 100) + '%';
    timeCurrent.textContent  = fmt(audio.currentTime);
  }

  progressTrack.addEventListener('click', seek);
  progressTrack.addEventListener('mousedown', () => { isDragging = true; });
  document.addEventListener('mousemove',  e => { if (isDragging) seek(e); });
  document.addEventListener('mouseup',    () => { isDragging = false; });
  progressTrack.addEventListener('touchstart', () => { isDragging = true; }, { passive: true });
  document.addEventListener('touchmove',  e => { if (isDragging) seek(e); }, { passive: true });
  document.addEventListener('touchend',   () => { isDragging = false; });

  // ── Volume ───────────────────────────────────────────────────
  function setVolume(e) {
    const rect = volumeTrack.getBoundingClientRect();
    vol = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    audio.volume = vol;
    const p = Math.round(vol * 100);
    volumeFill.style.width = p + '%';
    volumeTrack.setAttribute('aria-valuenow', p);
  }

  volumeTrack.addEventListener('click', setVolume);

  // ── Button events ────────────────────────────────────────────
  playBtn.addEventListener('click', togglePlay);
  prevBtn.addEventListener('click', () => { if (currentIdx > 0) loadShow(currentIdx - 1); });
  nextBtn.addEventListener('click', () => { if (currentIdx < SHOWS.length - 1) loadShow(currentIdx + 1); });

  // ── Keyboard shortcuts ───────────────────────────────────────
  document.addEventListener('keydown', e => {
    if (['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
    switch (e.code) {
      case 'Space':       e.preventDefault(); togglePlay(); break;
      case 'ArrowRight':  audio.currentTime = Math.min(audio.duration || 0, audio.currentTime + 15); break;
      case 'ArrowLeft':   audio.currentTime = Math.max(0, audio.currentTime - 15); break;
      case 'ArrowUp':     vol = Math.min(1, vol + 0.05); audio.volume = vol; volumeFill.style.width = (vol*100)+'%'; break;
      case 'ArrowDown':   vol = Math.max(0, vol - 0.05); audio.volume = vol; volumeFill.style.width = (vol*100)+'%'; break;
    }
  });

  // ── Init ─────────────────────────────────────────────────────
  renderShows();
})();
