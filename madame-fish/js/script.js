(() => {
  const $ = id => document.getElementById(id);
  const song = $('song'), intro = $('intro'), main = $('main'), ending = $('ending'), seek = $('seek');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let ctx, analyser, data, dragging = false;
  const fmt = s => isFinite(s) ? Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0') : '–:––';

  const fail = () => { $('msg').textContent = 'The song could not be loaded. Check your connection and reload the page.'; };
  const play = () => { const p = song.play(); if (p) p.catch(() => { $('msg').textContent = 'Tap play to start the song.'; }); };
  const toggle = () => { if (song.error) return fail(); song.paused ? play() : song.pause(); };

  // iOS keeps native playback (silent switch and screen lock behave); it gets the simulated visualizer.
  function connect() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (ios || !AC || location.protocol === 'file:') return;
    try {
      ctx = new AC();
      ctx.resume().then(() => {
        if (ctx.state !== 'running') return;
        analyser = ctx.createAnalyser(); analyser.fftSize = 128;
        data = new Uint8Array(analyser.frequencyBinCount);
        ctx.createMediaElementSource(song).connect(analyser);
        analyser.connect(ctx.destination);
      }).catch(() => {});
    } catch (e) { analyser = null; }
  }

  $('open').onclick = () => {
    connect(); play();
    intro.classList.add('gone'); main.hidden = false;
    document.body.classList.remove('locked'); scrollTo(0, 0); size();
  };
  $('play').onclick = $('mplay').onclick = toggle;

  function state() {
    const on = !song.paused;
    document.body.classList.toggle('playing', on);
    for (const b of [$('play'), $('mplay')]) {
      b.textContent = song.ended ? '↻' : on ? '❚❚' : '▶';
      b.setAttribute('aria-label', song.ended ? 'Replay' : on ? 'Pause' : 'Play');
    }
    if (on) { $('msg').textContent = ''; if (ctx) ctx.resume(); }
  }
  ['play', 'pause', 'ended'].forEach(n => song.addEventListener(n, state));
  song.addEventListener('error', fail);
  if (song.error) fail();
  const duration = () => { $('total').textContent = fmt(song.duration); };
  song.addEventListener('loadedmetadata', duration); duration();

  const stanzas = [...document.querySelectorAll('.stanza')];
  song.addEventListener('timeupdate', () => {
    const r = song.currentTime / song.duration || 0;
    if (!dragging) seek.value = r * 1000;
    $('now').textContent = fmt(song.currentTime);
    $('bar').style.width = r * 100 + '%';
    // To sync lyrics later, set data-time="seconds" on the stanzas in index.html.
    const current = stanzas.filter(s => s.dataset.time && +s.dataset.time <= song.currentTime).pop();
    stanzas.forEach(s => s.classList.toggle('now', s === current));
  });
  seek.oninput = () => { dragging = true; };
  seek.onchange = () => { if (isFinite(song.duration)) song.currentTime = seek.value / 1000 * song.duration; dragging = false; };

  song.volume = 0.5;
  if (song.volume !== 0.5) $('volbox').hidden = true;
  song.volume = 1;
  $('vol').oninput = e => { song.volume = +e.target.value; };

  document.querySelectorAll('.modes button').forEach(b => b.onclick = () => {
    $('lyrics').dataset.mode = b.dataset.mode;
    document.querySelectorAll('.modes button').forEach(x => x.setAttribute('aria-pressed', x === b));
  });

  const verses = document.querySelectorAll('.verse');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(list => list.forEach(x => x.isIntersecting && x.target.classList.add('seen')));
    verses.forEach(v => io.observe(v));
  } else verses.forEach(v => v.classList.add('seen'));

  const showEnd = () => { ending.hidden = false; main.inert = true; $('close').focus({ preventScroll: true }); ending.scrollTop = 0; };
  const hideEnd = () => { ending.hidden = true; main.inert = false; };
  song.addEventListener('ended', showEnd);
  $('toend').onclick = showEnd;
  $('close').onclick = hideEnd;
  $('replay').onclick = () => { hideEnd(); song.currentTime = 0; play(); scrollTo(0, 0); };

  // Stars and visualizer
  const sky = $('sky'), viz = $('viz'), s = sky.getContext('2d'), v = viz.getContext('2d');
  const stars = Array.from({ length: 80 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 1.3 + .3, p: Math.random() * 6 }));
  function size() {
    sky.width = innerWidth; sky.height = innerHeight;
    viz.width = viz.clientWidth || 360; viz.height = 54;
    if (still) draw(0);
  }
  function draw(t) {
    s.clearRect(0, 0, sky.width, sky.height);
    s.fillStyle = '#f1ead9';
    for (const a of stars) {
      s.globalAlpha = .35 + .25 * Math.sin(t / 1400 + a.p);
      s.beginPath(); s.arc(a.x * sky.width, ((a.y - t / 400000) % 1 + 1) % 1 * sky.height, a.r, 0, 7); s.fill();
    }
    v.clearRect(0, 0, viz.width, viz.height);
    v.fillStyle = '#d8c193';
    if (analyser) analyser.getByteFrequencyData(data);
    for (let i = 0; i < 40; i++) {
      const level = song.paused || still ? .04 : analyser ? data[i] / 255 : .25 + .2 * Math.sin(t / 260 + i * .7) * Math.sin(t / 610 + i);
      const h = Math.max(2, level * 52);
      v.fillRect(i * viz.width / 40, (54 - h) / 2, 3, h);
    }
    if (!still) requestAnimationFrame(draw);
  }
  addEventListener('resize', size);
  size(); if (!still) requestAnimationFrame(draw);
})();
