// Osobne układy strony po filmie dla reklam 5, 6 i 7. Te same id co w szablonie, więc app.js wypełnia je jak zwykle.
const LAYOUTS = (() => {
  const q = (s, el = document) => el.querySelector(s), all = (s, el = document) => [...el.querySelectorAll(s)];
  const CD = () => `<div class="cd"><div><b id="cd-d">0</b><small>dni</small></div><div><b id="cd-h">00</b><small>godzin</small></div><div><b id="cd-m">00</b><small>minut</small></div><div><b id="cd-s">00</b><small>sekund</small></div></div>`;
  const MAP = () => q('#s-place .map').outerHTML;
  const YN = () => `<div class="row" id="yn"><button class="btn o" data-v="1">Będę</button><button class="btn o" data-v="0">Nie dam rady</button></div>`;
  const GUESTS = () => `<div class="in step">Liczba osób <span><button id="minus">−</button><b id="guests">2</b><button id="plus">+</button></span></div>`;
  const ph = (src, cap) => `<figure class="shot"><img src="a/${src}" alt="">${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`;

  const HTML = {
    /* ---- 5: księga bajki ---- */
    palace: map => `
    <section id="s-story" class="book"><div class="leaf" data-fx="page">
      <h2>Nasza bajka</h2>${ph('p-v1.jpg')}
      <p class="story">Była sobie para, która postanowiła powiedzieć sobie „tak”.</p>
      <p class="story">A każda dobra bajka potrzebuje gości.</p>
      <p class="sign" id="x-sign"></p></div></section>
    <section id="s-count" class="book"><div class="leaf" data-fx="page">
      <h2>Wielki dzień</h2><p class="when" id="x-long"></p>
      <p class="lbl">do balu zostało</p>${CD()}
      <h3 id="o-month"></h3><div class="cal" id="cal"></div>
      <a class="btn" id="ics" download="slub.ics">Dodaj do kalendarza</a></div></section>
    <section id="s-planx" class="book"><div class="leaf" data-fx="page">
      <h2>Przebieg balu</h2><div class="plan" id="plan"></div>${ph('p-v2.jpg')}</div></section>
    <section id="s-place" class="book"><div class="leaf" data-fx="page">
      <h2>Gdzie</h2><p class="place" id="o-venue2"></p><p class="town" id="o-town"></p>${map}
      <a class="btn" id="go" target="_blank" rel="noopener">Prowadź do nas</a></div></section>
    <section id="s-rsvp" class="book"><div class="leaf" data-fx="page">
      <h2>Dopiszecie się?</h2><p class="note" id="o-rsvp"></p>
      <input class="in" placeholder="Imię i nazwisko" autocomplete="off">${YN()}${GUESTS()}
      <button class="btn" id="send">Potwierdzam</button><i class="stamp">♥</i></div></section>`,

    /* ---- 6: ogród ---- */
    butter: map => `
    <section id="s-garden"><h2 data-fx="rise">Nasz ogród</h2>
      <p class="story" data-fx="rise">Zapraszamy Was tam, gdzie wszystko zakwitnie.</p>
      <div class="pols"><div class="pol p1" data-fx="drop">${ph('m-v1.jpg', 'ceremonia')}</div><div class="pol p2" data-fx="drop">${ph('m-v2.jpg', 'kwiaty')}</div><div class="pol p3" data-fx="drop">${ph('m-v3.jpg', 'kolacja')}</div></div>
      <p class="sign" id="x-sign" data-fx="rise"></p></section>
    <section id="s-count"><h2 data-fx="rise">Do rozkwitu zostało</h2>
      <div class="blooms" data-fx="bloom"><div class="cd">${['d|dni', 'h|godzin', 'm|minut', 's|sekund'].map(x => { const [k, n] = x.split('|'); return `<div><i></i><b id="cd-${k}">0</b><small>${n}</small></div>`; }).join('')}</div></div>
      <h3 id="o-month" data-fx="rise"></h3><div class="cal" id="cal" data-fx="rise"></div>
      <a class="btn" id="ics" download="slub.ics" data-fx="rise">Dodaj do kalendarza</a></section>
    <section id="s-path"><h2 data-fx="rise">Ścieżka dnia</h2>
      <div class="trail"><svg id="trail" preserveAspectRatio="none" viewBox="0 0 100 500"><path class="bg" d="M50 0C95 60 95 100 50 130S5 200 50 250S95 330 50 380S20 450 50 500"/><path class="fg" pathLength="1" d="M50 0C95 60 95 100 50 130S5 200 50 250S95 330 50 380S20 450 50 500"/></svg><div class="plan" id="plan"></div></div></section>
    <section id="s-place"><h2 data-fx="rise">Gdzie</h2><p class="place" id="o-venue2" data-fx="rise"></p><p class="town" id="o-town" data-fx="rise"></p>
      <div data-fx="tilt">${map}</div><a class="btn" id="go" target="_blank" rel="noopener" data-fx="rise">Prowadź do nas</a></section>
    <section id="s-rsvp"><h2 data-fx="rise">Zasiejcie odpowiedź</h2><p class="note" id="o-rsvp" data-fx="rise"></p>
      <div class="seed" data-fx="tilt"><svg class="grow" viewBox="0 0 80 100"><path class="stem" pathLength="1" d="M40 98C40 80 36 60 40 34"/><path class="leafs" d="M39 70C24 72 16 62 15 56C28 54 37 60 39 70ZM40 58C54 58 62 48 63 42C50 42 42 48 40 58Z"/><g class="head" transform="translate(40 28)"><g class="petals">${[0, 60, 120, 180, 240, 300].map(a => `<ellipse rx="8" ry="14" cy="-12" transform="rotate(${a})"/>`).join('')}</g><circle r="7"/></g></svg>
      <input class="in" placeholder="Imię i nazwisko" autocomplete="off">${GUESTS()}${YN()}<button class="btn" id="send">Potwierdzam</button></div></section>`,

    /* ---- 7: klub ---- */
    neon: map => `
    <section id="s-poster"><div class="hero18">${ph('n-v2.jpg')}<strong data-fx="zoom">18</strong><em id="x-name" data-fx="rise"></em></div>
      <div class="tape t1" data-fx="tape"><span id="x-tape1"></span></div><div class="tape t2" data-fx="tape2"><span id="x-tape2"></span></div>
      <p class="shout" data-fx="slam">Jedna noc.<br>Jeden parkiet.<br>Zero wymówek.</p></section>
    <section id="s-count"><h2 data-fx="rise">Impreza za</h2>
      <div class="days" data-fx="zoom"><b id="cd-d">0</b><span>dni</span></div>
      <div class="cd" data-fx="rise"><div><b id="cd-h">00</b><small>godzin</small></div><div><b id="cd-m">00</b><small>minut</small></div><div><b id="cd-s">00</b><small>sekund</small></div></div>
      <p class="when" id="x-long" data-fx="rise"></p><h3 id="o-month" hidden></h3><div id="cal" hidden></div>
      <a class="btn o" id="ics" download="impreza.ics" data-fx="rise">Dodaj do kalendarza</a></section>
    <section id="s-line"><h2 data-fx="rise">Line-up nocy</h2><div class="plan" id="plan"></div><div class="eq" data-fx="rise">${'<i></i>'.repeat(22)}</div></section>
    <section id="s-reel"><h2 data-fx="rise">Tak to będzie wyglądać</h2><div class="reel"><div class="strip" data-fx="reel">${ph('n-v1.jpg', 'światła')}${ph('n-v2.jpg', 'parkiet')}${ph('n-v3.jpg', 'ekipa')}</div></div></section>
    <section id="s-place"><h2 data-fx="rise">Meta</h2><p class="place" id="o-venue2" data-fx="slam"></p><p class="town" id="o-town" data-fx="rise"></p>
      <div data-fx="tilt">${map}</div><a class="btn" id="go" target="_blank" rel="noopener" data-fx="rise">Prowadź mnie</a></section>
    <section id="s-rsvp"><h2 data-fx="rise">Wpadasz?</h2><p class="note" id="o-rsvp" data-fx="rise"></p>
      <input class="in" placeholder="Twoje imię" autocomplete="off" data-fx="rise">
      <div class="slide" data-fx="rise"><i>››</i><span>przesuń, żeby potwierdzić</span></div>
      <button class="link" id="nope" data-fx="rise">Nie dam rady</button><span id="yn" hidden></span><span id="guests" hidden></span><button id="send" hidden></button></section>`
  };

  let skin, fx = [], dirty = true, last = -1;
  const clamp = x => x < 0 ? 0 : x > 1 ? 1 : x, out = x => 1 - Math.pow(1 - x, 3), back = x => 1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2);
  function done() { q('#final').classList.add('on'); FX.burst(); setTimeout(FX.burst, 650); }
  function bind() {
    all('#yn .btn').forEach(b => b.onclick = () => all('#yn .btn').forEach(x => x.classList.toggle('sel', x === b)));
    const g = q('#guests'), plus = q('#plus'), minus = q('#minus');
    if (plus) { plus.onclick = () => g.textContent = Math.min(9, +g.textContent + 1); minus.onclick = () => g.textContent = Math.max(1, +g.textContent - 1); }
    const send = q('#send'); send.onclick = () => { document.activeElement.blur(); const s = q('.stamp'); if (s) s.classList.add('on'); const gr = q('.grow'); if (gr) gr.classList.add('on'); setTimeout(done, s || gr ? 1500 : 0); };
    const sl = q('.slide'); if (sl) {
      const knob = q('i', sl); let x0 = null, dx = 0, max = 1;
      knob.addEventListener('pointerdown', e => { x0 = e.clientX; max = sl.clientWidth - knob.offsetWidth - 10; knob.setPointerCapture(e.pointerId); knob.style.transition = 'none'; });
      knob.addEventListener('pointermove', e => { if (x0 === null) return; dx = Math.max(0, Math.min(max, e.clientX - x0)); knob.style.transform = `translateX(${dx}px)`; q('span', sl).style.opacity = 1 - dx / max; });
      const up = () => { if (x0 === null) return; x0 = null; knob.style.transition = ''; if (dx > max * .7) { knob.style.transform = `translateX(${max}px)`; sl.classList.add('ok'); done(); } else { knob.style.transform = ''; q('span', sl).style.opacity = 1; } };
      knob.addEventListener('pointerup', up); knob.addEventListener('pointercancel', up);
      q('#nope').onclick = () => { q('#nope').textContent = 'Szkoda! Damy znać, jak było.'; };
    }
  }
  return {
    build(s) {
      skin = s; if (!HTML[s]) return false;
      const map = MAP(); all('#s-invite,#s-gallery,#s-count,#s-place,#s-arch,#s-rsvp').forEach(e => e.remove());
      q('#s-hero').insertAdjacentHTML('afterend', HTML[s](map));
      if (s === 'butter') q('#scroll').insertAdjacentHTML('beforeend', '<div id="flies">' + '<b><svg viewBox="-22 -18 44 36"><g class="wing"><path d="M-1 -1C-6 -16 -21 -17 -20 -8C-19 0 -10 2 -1 1C-12 2 -16 9 -12 14C-7 18 -2 10 -1 3Z"/></g><g class="wing r"><path d="M1 -1C6 -16 21 -17 20 -8C19 0 10 2 1 1C12 2 16 9 12 14C7 18 2 10 1 3Z"/></g><path class="body" d="M0 -6V10M0 -6L-4 -12M0 -6L4 -12"/></svg></b>'.repeat(5) + '</div>');
      bind(); dirty = true; return true;
    },
    fill(v, d) {
      if (!HTML[skin]) return;
      const long = d.toLocaleDateString('pl-PL', {day: 'numeric', month: 'long', year: 'numeric'});
      if (q('#x-sign')) q('#x-sign').textContent = who();
      if (q('#x-long')) q('#x-long').textContent = long + (skin === 'neon' ? ', start ' + S.time : ', godz. ' + S.time);
      if (skin === 'neon') {
        q('#x-name').textContent = S.name;
        const a = `${GEN[S.name] ? '18-tka ' + GEN[S.name] : '18-tka'} ★ ${pl(S.date).slice(0, 5)} ★ `, b = `${v[0]} ★ ${v[1]} ★ `;
        q('#x-tape1').textContent = a.repeat(6); q('#x-tape2').textContent = b.repeat(6);
        const sl = q('.slide'); sl.classList.remove('ok'); q('i', sl).style.transform = ''; q('span', sl).style.opacity = 1;
      }
      dirty = true;
    },
    // animacje liczone z pozycji przewijania: płynne w obie strony
    scroll(sm, vh) {
      if (!HTML[skin]) return;
      if (dirty) { fx = all('[data-fx]').map(el => ({el, type: el.dataset.fx, top: absTop(el.dataset.fx === 'page' ? el.parentElement : el), k: -1})); dirty = false; last = -1; }
      if (Math.abs(sm - last) < .2) return; last = sm;
      for (const f of fx) {
        const raw = clamp((sm + vh * .96 - f.top) / (vh * (f.type === 'page' ? .55 : .34)));
        if (f.type === 'tape' || f.type === 'tape2') { f.el.firstElementChild.style.transform = `translate3d(${f.type === 'tape' ? -120 - sm * .35 % 600 : -720 + sm * .35 % 600}px,0,0)`; continue; }
        if (f.type === 'reel') { const k = clamp((sm + vh * .8 - f.top) / (vh * 1.05)); f.el.style.transform = `translate3d(${-k * (f.el.scrollWidth - f.el.parentElement.clientWidth)}px,0,0)`; continue; }
        if (Math.abs(raw - f.k) < .002) continue; f.k = raw;
        const p = out(raw), r = 1 - p, s = f.el.style;
        s.opacity = clamp(raw * 1.8);
        if (f.type === 'page') s.transform = `perspective(1100px) rotateY(${-62 * r}deg)`;
        else if (f.type === 'rise') s.transform = `translate3d(0,${r * 46}px,0)`;
        else if (f.type === 'drop') { const i = +f.el.className.match(/p(\d)/)[1], rot = [-6, 5, -3][i - 1]; s.transform = `translate3d(${r * (i % 2 ? -170 : 170)}px,${r * -90}px,0) rotate(${rot + r * (i % 2 ? -28 : 28)}deg) scale(${1 + r * .35})`; }
        else if (f.type === 'tilt') s.transform = `perspective(900px) rotateX(${38 * r}deg) translate3d(0,${r * 60}px,0)`;
        else if (f.type === 'bloom') { s.transform = `scale(${.4 + .6 * back(raw)})`; all('i', f.el).forEach((e, i) => e.style.transform = `rotate(${sm * .12 * (i % 2 ? -1 : 1) + r * 180}deg)`); }
        else if (f.type === 'zoom') s.transform = `scale(${1.9 - .9 * p})`;
        else if (f.type === 'slam') s.transform = `translate3d(${r * -120}px,0,0) skewX(${r * -18}deg)`;
      }
      const trail = q('#trail .fg');
      if (trail) { const t = absTop(q('.trail')); trail.style.strokeDashoffset = 1 - clamp((sm + vh * .75 - t) / q('.trail').offsetHeight); }
      const flies = q('#flies');
      if (flies) { const k = clamp((sm - vh * .7) / (vh * .6)); flies.style.opacity = k; all('b', flies).forEach((b, i) => { const t = sm / 260 + i * 1.7; b.style.transform = `translate3d(${(Math.sin(t * .9 + i) * .42 + .5) * (innerWidth - 40)}px,${((i * .21 + sm / (vh * (1.6 + i * .3))) % 1) * vh * .9}px,0) rotate(${Math.sin(t) * 30}deg)`; }); }
    }
  };
})();
