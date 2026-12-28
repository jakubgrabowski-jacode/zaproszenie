// Reklama 5: napisy, przez które przelatuje kamera, i księga z przewracanymi kartkami.
const BOOK = (() => {
  const q = (s, el = document) => el.querySelector(s), all = (s, el = document) => [...el.querySelectorAll(s)];
  const clamp = x => x < 0 ? 0 : x > 1 ? 1 : x, smooth = x => x * x * (3 - 2 * x);

  /* ---------- napisy w locie ---------- */
  // [start (s filmu), [linie]]; każdy napis: wyłania się z pałacu, chwilę stoi, kamera przez niego przelatuje
  const SHOTS = [[2.9, ['Jest', 'pierścionek.']], [5.05, ['Jest', 'data.']], [7.2, ['Brakuje', 'tylko Was.']]];
  const LEN = 2.25, RES = 3;
  let words = null;
  function sprite(text, px) {
    const c = document.createElement('canvas'), x = c.getContext('2d'), font = `400 ${px * RES}px GV, cursive`;
    x.font = font;
    const m = x.measureText(text), pad = 22 * RES;
    const w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight + pad * 2, h = px * RES * 1.35 + pad * 2;
    c.width = w; c.height = h;
    x.font = font; x.lineJoin = 'round';
    const tx = pad + m.actualBoundingBoxLeft, ty = pad + px * RES * .98;
    // wycinanka: cień, kremowy brzeg papieru, bordowy środek (bez rozmytej poświaty)
    x.lineWidth = 9 * RES; x.strokeStyle = 'rgba(40,12,30,.30)'; x.strokeText(text, tx + 2 * RES, ty + 6 * RES);
    x.strokeStyle = '#b8924f'; x.strokeText(text, tx, ty + 2.5 * RES);
    x.strokeStyle = '#fff8ea'; x.strokeText(text, tx, ty);
    x.fillStyle = '#5a1630'; x.fillText(text, tx, ty);
    return {c, w: w / RES, h: h / RES};
  }
  function build(W) {
    words = SHOTS.map(([at, lines]) => {
      // rozmiar dobrany tak, żeby najdłuższa linia mieściła się na ekranie
      const probe = document.createElement('canvas').getContext('2d'); probe.font = '400 100px GV, cursive';
      const widest = Math.max(...lines.map(l => probe.measureText(l).width));
      const px = Math.min(96, (W - 76) / widest * 100);
      return {at, px, lines: lines.map(l => sprite(l, px))};
    });
  }
  function captions(x, W, H, t, vis) {
    if (vis <= 0) return;
    if (!words) build(W);
    for (const s of words) {
      const k = (t - s.at) / LEN;
      if (k <= 0 || k >= 1) continue;
      s.lines.forEach((l, i) => {
        const u = clamp(k * 1.04 - i * .04); // druga linia leci tuż za pierwszą
        let z, a = 1;
        if (u < .3) { const e = 1 - Math.pow(1 - u / .3, 3); z = .12 + .88 * e; a = clamp(u / .16); }
        else if (u < .68) z = 1 + (u - .3) / .38 * .12;
        else { const e = (u - .68) / .32; z = 1.12 * Math.exp(e * e * 2.5); a = 1 - smooth(clamp((e - .45) / .55)); }
        const side = i ? 1 : -1, cy = H * .43 + side * s.px * .56 * z, cx = W / 2 + side * (z > 1.12 ? (z - 1.12) * 26 : 0);
        x.save(); x.globalAlpha = a * vis; x.translate(cx, cy); x.rotate(side * (1 - Math.min(1, z)) * .18);
        x.drawImage(l.c, -l.w * z / 2, -l.h * z / 2, l.w * z, l.h * z);
        x.restore();
      });
    }
    x.globalAlpha = 1;
  }

  /* ---------- księga ---------- */
  const PAGES = map => [
    `<h2>Nasza bajka</h2><figure class="bshot arch"><img src="a/p-v1.jpg" alt=""></figure>
     <p class="story">Była sobie para, która postanowiła powiedzieć sobie „tak”.</p>
     <p class="story">A każda dobra bajka potrzebuje gości.</p><p class="sign" id="x-sign"></p>`,
    `<h2>Wielki dzień</h2><p class="when" id="x-long"></p><p class="lbl">do balu zostało</p>
     <div class="cd"><div><b id="cd-d">0</b><small>dni</small></div><div><b id="cd-h">00</b><small>godzin</small></div><div><b id="cd-m">00</b><small>minut</small></div><div><b id="cd-s">00</b><small>sekund</small></div></div>
     <h3 id="o-month"></h3><div class="cal" id="cal"></div><a class="btn" id="ics" download="slub.ics">Dodaj do kalendarza</a>`,
    `<h2>Przebieg balu</h2><div class="plan" id="plan"></div><figure class="bshot wide"><img src="a/p-v2.jpg" alt=""></figure>`,
    `<h2>Gdzie</h2><figure class="bshot wide"><img src="a/p-v3.jpg" alt=""></figure>
     <p class="place" id="o-venue2"></p><p class="town" id="o-town"></p>${map}<a class="btn" id="go" target="_blank" rel="noopener">Prowadź do nas</a>`,
    `<h2>Dopiszecie się?</h2><p class="note" id="o-rsvp"></p><input class="in" placeholder="Imię i nazwisko" autocomplete="off">
     <div class="row" id="yn"><button class="btn o" data-v="1">Będę</button><button class="btn o" data-v="0">Nie dam rady</button></div>
     <div class="in step">Liczba osób <span><button id="minus">−</button><b id="guests">2</b><button id="plus">+</button></span></div>
     <button class="btn" id="send">Potwierdzam</button><i class="stamp">♥</i>`,
    `<p class="lbl">koniec?</p><h2>Dopiero początek</h2><p class="sign" id="x-end"></p><p class="when" id="x-enddate"></p>
     <button class="btn" id="b-again">Od nowa</button><button class="btn o" id="b-back">Wróć</button>`
  ];
  let el, leaves = [], pos = 0, goal = 0, shown = false, drag = null, touched = false, W = 390, raf = 0, last = 0, since = 0;

  function layout() {
    const H = el.clientHeight; W = el.clientWidth;
    const st = getComputedStyle(el), top = parseFloat(st.paddingTop), bottom = parseFloat(st.paddingBottom);
    const k = Math.min((W - 30) / 340, (H - top - bottom) / 620);
    el.style.setProperty('--k', k);
    el.style.setProperty('--y', top + (H - top - bottom - 620 * k) / 2 + 'px');
  }
  // p = ile kartek przewrócono (ułamek = kartka w locie)
  function render(p) {
    leaves.forEach((l, i) => {
      const t = clamp(p - i);
      l.el.style.visibility = t >= 1 || i > p + 1.01 ? 'hidden' : 'visible';
      l.el.style.transform = t > 0 ? `perspective(1400px) rotateY(${-112 * t}deg)` : 'none';
      const lift = Math.sin(Math.PI * Math.min(1, t * 1.15));
      l.curl.style.opacity = lift;
      l.curl.style.backgroundPosition = `${100 - t * 100}% 0`;
      // cień przewracanej kartki na tej pod spodem
      const above = i > 0 ? clamp(p - (i - 1)) : 0;
      l.shade.style.opacity = above > 0 && above < 1 ? (1 - above) * .55 : 0;
    });
    const n = Math.round(p);
    el.classList.toggle('opened', p > .5);
    q('#b-num').textContent = n ? n + ' / ' + (leaves.length - 1) : '';
    all('#b-dots i').forEach((d, i) => d.classList.toggle('on', i === n - 1));
    q('#b-prev').disabled = n <= 1;
    q('#b-next').disabled = n >= leaves.length - 1;
  }
  function tick(now) {
    const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
    if (!drag) {
      if (!touched && goal === 0) {
        // okładka sama lekko uchyla róg, żeby było widać, że to kartka
        since += dt; const c = since % 2.6;
        pos = since > 1.2 && c < 1.1 ? Math.sin(Math.PI * c / 1.1) * .09 : 0;
      } else if (Math.abs(goal - pos) > .001) {
        const step = (goal - pos) * (1 - Math.exp(-dt * 7)), min = dt * .35 * Math.sign(goal - pos);
        pos = Math.abs(goal - pos) <= Math.abs(min) ? goal : pos + (Math.abs(step) > Math.abs(min) ? step : min);
      } else pos = goal;
    }
    render(pos);
    raf = requestAnimationFrame(tick);
  }
  const turn = d => { touched = true; goal = Math.max(goal + d < 1 ? (goal ? 1 : 0) : 0, Math.min(leaves.length - 1, goal + d)); };
  function gestures() {
    el.addEventListener('pointerdown', e => { if (e.target.closest('input,#b-nav')) return; drag = {x: e.clientX, y: e.clientY, from: pos, id: e.pointerId, on: false, t: performance.now()}; });
    el.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x;
      if (!drag.on) { if (Math.abs(dx) < 9 || Math.abs(dx) < Math.abs(e.clientY - drag.y)) return; drag.on = true; touched = true; el.setPointerCapture(e.pointerId); }
      const base = Math.round(drag.from), min = base > 0 ? 1 : 0;
      pos = Math.max(min, Math.min(leaves.length - 1, Math.min(base + 1, Math.max(base - 1, drag.from - dx / (W * .8)))));
    });
    const up = e => {
      if (!drag || e.pointerId !== drag.id) return;
      const d = drag; drag = null;
      if (!d.on) return;
      const dx = e.clientX - d.x, fast = Math.abs(dx) / (performance.now() - d.t) > .35, base = Math.round(d.from);
      goal = base;
      if (Math.abs(dx) > W * .22 || (fast && Math.abs(dx) > 30)) turn(dx < 0 ? 1 : -1);
    };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  }
  function done() { q('#final').classList.add('on'); FX.burst(); setTimeout(FX.burst, 650); }

  return {
    captions,
    build() {
      const map = q('#s-place .map').outerHTML;
      all('#s-invite,#s-gallery,#s-count,#s-place,#s-arch,#s-rsvp,#caps').forEach(e => e.remove());
      const sheet = (html, i) => `<div class="leaf${i ? '' : ' front'}" style="z-index:${20 - i}"><div class="sheet">${html}</div><i class="shade"></i><i class="curl"></i></div>`;
      const pages = PAGES(map);
      q('#final').insertAdjacentHTML('beforebegin', `<div id="book"><div id="b-stack">${['', ...pages].map((h, i) => sheet(h, i)).join('')}</div>
        <p id="b-hint">przesuń w lewo <b>‹‹</b></p>
        <div id="b-nav"><button id="b-prev" aria-label="Poprzednia kartka">‹</button><span id="b-dots">${'<i></i>'.repeat(pages.length)}</span><button id="b-next" aria-label="Następna kartka">›</button><small id="b-num"></small></div></div>`);
      el = q('#book');
      leaves = all('.leaf', el).map(l => ({el: l, shade: q('.shade', l), curl: q('.curl', l)}));
      all('#yn .btn', el).forEach(b => b.onclick = () => all('#yn .btn', el).forEach(x => x.classList.toggle('sel', x === b)));
      const g = q('#guests');
      q('#plus').onclick = () => g.textContent = Math.min(9, +g.textContent + 1);
      q('#minus').onclick = () => g.textContent = Math.max(1, +g.textContent - 1);
      q('#send').onclick = () => { document.activeElement.blur(); q('.stamp').classList.add('on'); setTimeout(done, 1500); };
      q('#b-prev').onclick = () => turn(-1);
      q('#b-next').onclick = () => turn(1);
      q('#b-back').onclick = () => location.reload();
      q('#b-again').onclick = () => { try { sessionStorage.setItem('inviva-again', '1'); } catch (e) {} location.reload(); };
      gestures(); addEventListener('resize', () => shown && layout());
    },
    fill() {
      const d = new Date(S.date + 'T' + S.time), long = d.toLocaleDateString('pl-PL', {day: 'numeric', month: 'long', year: 'numeric'});
      q('#x-sign').textContent = who(); q('#x-end').textContent = who();
      q('#x-long').textContent = long + ', godz. ' + S.time; q('#x-enddate').textContent = long;
    },
    // okładka = ostatnia klatka filmu z imionami; wstawiana w tym samym miejscu, więc podmiany nie widać
    show(video) {
      if (shown) return; shown = true;
      const cover = q('.front .sheet', el), vw = innerWidth, vh = el.clientHeight, dpr = Math.min(devicePixelRatio || 1, 3);
      const cv = document.createElement('canvas'); cv.width = vw * dpr; cv.height = vh * dpr; cv.className = 'frame';
      const still = video.videoWidth ? video : q('#poster'), sw = still.videoWidth || still.naturalWidth || 1080, sh = still.videoHeight || still.naturalHeight || 1920;
      const k = Math.max(vw / sw, vh / sh), x = cv.getContext('2d'); x.scale(dpr, dpr);
      try { x.drawImage(still, (vw - sw * k) / 2, (vh - sh * k) / 2, sw * k, sh * k); } catch (e) {}
      const src = q('#s-hero .names.en'), names = src.cloneNode(true);
      names.removeAttribute('style');
      const from = all('canvas', src), to = all('canvas', names);
      from.forEach((c, i) => to[i].getContext('2d').drawImage(c, 0, 0));
      all('[id]', names).forEach(n => n.removeAttribute('id'));
      cover.append(cv, names);
      el.classList.add('on'); layout(); last = performance.now(); raf = requestAnimationFrame(tick);
    }
  };
})();
