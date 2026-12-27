// Otwarcia poszczególnych reklam. Każde: init, fill, start (ekran przed dotknięciem), cover, open, run, scroll.
const THEME = (() => {
  const q = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)];
  const sizeCv = (cv, dpr) => { const W = cv.clientWidth, H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); return [c, W, H]; };
  // zmniejsza czcionkę, aż napis mieści się w szerokości ekranu
  const fit = (el, base) => { let s = base; el.style.fontSize = s + 'px'; const max = Math.min(innerWidth, 430) - 40; const w = () => { const r = document.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect().width; }; while (w() > max && s > 18) el.style.fontSize = --s + 'px'; };

  /* ----- 1: brokat i kurtyna (bez zmian względem zatwierdzonej wersji) ----- */
  const velvet = {
    lead: 1.5,
    init() { q('#intro').style.display = 'none'; },
    fill(v) {
      const a = prepName(q('#o-bride'), S.bride), b = prepName(q('#o-groom'), S.groom); a.cue = 'n1'; b.cue = 'n2';
      q('#o-ini').textContent = S.bride[0] + ' · ' + S.groom[0];
      q('#o-date').textContent = pl(S.date).replace(/\./g, ' · ');
      q('#o-venue1').textContent = v[0] + ', ' + v[1];
      return [a, b];
    },
    start() { const i = q('#intro'); i.style.display = ''; i.style.opacity = 1; i.className = S.mode; FX.reset(); if (S.mode === 'blow') micOn(); },
    cover() { const b = breath(); if (b) FX.blow(b); FX.draw(); if (FX.part > .52) open(); },
    open() { if (S.mode === 'tap') FX.dissolve(); else FX.finish(); q('#intro').style.opacity = 0; playFilm(S.mode === 'tap' ? 1400 : 250); },
    run(dt, now, since) { if (since < 7) FX.draw(); else q('#glitter').style.opacity = 0; },
    scroll() {}
  };

  /* ----- 2: gwiazdy ----- */
  let sc, sw, sh, stars = [], timers = [], burst = -1;
  const later = (ms, f) => timers.push(setTimeout(f, ms));
  const sprite = document.createElement('canvas'); sprite.width = sprite.height = 32;
  { const x = sprite.getContext('2d'), g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, '#fff'); g.addColorStop(.28, '#ffeee2'); g.addColorStop(.45, 'rgba(255,205,175,.35)'); g.addColorStop(1, 'rgba(255,205,175,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); }
  function drawStars(dt, t) {
    sc.clearRect(0, 0, sw, sh); sc.globalCompositeOperation = 'lighter';
    for (const s of stars) {
      let a = .55 + .45 * Math.sin(t * s.f + s.p);
      if (burst >= 0) {
        const d = burst - s.wait;
        if (d > 0) { if (!s.hit) { s.hit = true; const dx = s.x - sw / 2, dy = s.y - sh * 1.05, l = Math.hypot(dx, dy) || 1, f = 90 + Math.random() * 260; s.vx = dx / l * f + Math.random() * 50 - 25; s.vy = dy / l * f; } s.vx *= 1 - 1.9 * dt; s.vy = s.vy * (1 - 1.9 * dt) - 3 * dt; }
        a *= Math.max(0, Math.min(1, (s.die - burst) / 1.2));
      }
      s.x += (s.vx + Math.sin(t * .4 + s.p) * 3) * dt; s.y += s.vy * dt;
      if (a < .03) continue;
      sc.globalAlpha = a; const r = s.r * (1 + Math.max(0, Math.sin(t * s.f * .7 + s.p * 3)) * .25); sc.drawImage(sprite, s.x - r, s.y - r, r * 2, r * 2);
    }
    sc.globalAlpha = 1; sc.globalCompositeOperation = 'source-over';
  }
  let script;
  const starsT = {
    lead: 4.4,
    init() {},
    fill(v) {
      const g1 = q('#g-bride'), g2 = q('#g-groom');
      g1.textContent = S.bride + ' &'; g2.textContent = S.groom; // największa czcionka, przy której oba imiona mieszczą się w linii
      const h = q('.g-names'), max = Math.min(innerWidth, 430) - 36; let gs = 52; h.style.fontSize = gs + 'px';
      while (Math.max(g1.offsetWidth, g2.offsetWidth) > max && gs > 24) h.style.fontSize = --gs + 'px';
      q('#g-date').textContent = pl(S.date).replace(/\./g, ' · ');
      q('#g-venue').textContent = v[0] + ', ' + v[1];
      script = prepName(q('#script'), 'Zapraszamy Was', 58, '#fbe6da', 'rgba(255,190,160,.9)'); script.dur = 2.1;
      return [];
    },
    start() {
      timers.forEach(clearTimeout); timers = []; burst = -1;
      [sc, sw, sh] = sizeCv(q('#stars'), Math.min(devicePixelRatio || 1, 2));
      const n = Math.round(sw * sh / 330);
      stars = Array.from({length: n}, () => { const y = Math.random() * sh; return {x: Math.random() * sw, y, vx: 0, vy: 0, r: Math.random() > .94 ? 3.2 + Math.random() * 2.6 : .9 + Math.random() * 1.9, f: 1 + Math.random() * 3, p: Math.random() * 7, wait: (1 - y / sh) * .7 + Math.random() * .15, die: 1.6 + Math.pow(Math.random(), .7) * 4.2, hit: false}; });
      q('#stars').style.opacity = 1; const night = q('#night'); night.style.transition = 'none'; night.style.opacity = 1; night.offsetWidth; night.style.transition = '';
      q('#invite').className = ''; q('#invite p').className = ''; q('#script').getContext('2d').clearRect(0, 0, 4000, 4000);
      const i = q('#intro-s'); i.style.display = 'block'; i.style.opacity = 1;
      const blow = S.mode === 'blow';
      i.querySelector('.g1').textContent = blow ? 'Dmuchnij w gwiazdy' : 'Dotknij gwiazd';
      i.querySelector('.g2').textContent = blow ? 'albo dotknij ekranu' : 'jedno dotknięcie wystarczy';
      if (blow) micOn();
    },
    cover(dt, now) { drawStars(dt, now / 1000); if (breath() > .5) open(); },
    open() {
      burst = 0; q('#intro-s').style.opacity = 0;
      later(900, () => { q('#invite').className = 'on'; script.start = performance.now(); });
      later(2500, () => q('#invite p').className = 'on');
      later(4200, () => { q('#invite').className = ''; });
      later(4500, () => q('#night').style.opacity = 0);
      playFilm(4400);
    },
    run(dt, now) { if (burst < 0) return; burst += dt; if (burst < 6.2) drawStars(dt, now / 1000); else if (q('#stars').style.opacity !== '0') q('#stars').style.opacity = 0; drawPen(script, now); },
    scroll() {}
  };

  /* ----- 3: dziurka od klucza i ogród ----- */
  let gc, gw, gh, zoom = -1;
  // płyta z zamkiem: render 3D (kołnierz, połysk, cienie) z otworem w przezroczystości
  const plate = new Image(); if (AD.theme === 'garden') plate.src = 'a/o-keyhole.webp';
  const PW = 1206, PH = 2622, KY = .335 * PH + 1.7 * 262;
  function drawGate(k) {
    const e = (1 - Math.cos(Math.PI * k)) / 2, s = Math.pow(9, e);
    const f = Math.max(gw / PW, gh / PH), ox = (gw - PW * f) / 2, oy = (gh - PH * f) / 2, ax = ox + PW / 2 * f, ay = oy + KY * f;
    gc.clearRect(0, 0, gw, gh);
    // scena za zamkiem w ciepłym półmroku, rozjaśnia się przy wejściu
    gc.globalAlpha = 1; const dim = gc.createLinearGradient(0, gh * .22, 0, gh * .46); dim.addColorStop(0, `rgba(58,16,4,${.62 * (1 - e)})`); dim.addColorStop(1, `rgba(74,26,4,${.22 * (1 - e)})`); gc.fillStyle = dim; gc.fillRect(0, 0, gw, gh);
    if (!plate.naturalWidth) { gc.fillStyle = '#3d0308'; gc.fillRect(0, 0, gw, gh); return; }
    gc.save(); gc.globalAlpha = k < .8 ? 1 : (1 - k) / .2;
    gc.translate(ax + (gw / 2 - ax) * e, ay + (gh / 2 - ay) * e); gc.scale(s, s); gc.translate(-ax, -ay);
    gc.drawImage(plate, ox, oy, PW * f, PH * f); gc.restore();
  }
  const garden = {
    lead: 3,
    ready: () => plate.decode().catch(() => {}),
    init() {
      plate.onload = () => { if (state === 'glitter') drawGate(0); };
      all('.reply').forEach(b => b.onclick = () => scroller.scrollTo({top: absTop(q('#s-rsvp')), behavior: 'smooth'}));
    },
    fill(v, d) {
      const a = prepName(q('#g1'), S.bride, 48, '#2f3b2c', 'rgba(255,248,236,1)'), a2 = prepName(q('#g2'), S.groom, 48, '#2f3b2c', 'rgba(255,248,236,1)'); a.cue = 'n1'; a2.cue = 'n2';
      const n = q('#c-names'); n.textContent = S.bride + ' & ' + S.groom; let size = 82; n.style.fontSize = size + 'px';
      // szerokość karty jest stała, więc długie pary imion zmniejszamy
      while (n.offsetWidth > 490 && size > 40) n.style.fontSize = --size + 'px';
      q('#c-date').textContent = pl(S.date).replace(/\./g, ' · ');
      const day = d.toLocaleDateString('pl-PL', {weekday: 'long'});
      q('#l-date').innerHTML = day[0].toUpperCase() + day.slice(1) + ',<br>' + d.toLocaleDateString('pl-PL', {day: 'numeric', month: 'long', year: 'numeric'});
      q('#l-venue').textContent = v[0] + ', ' + v[1];
      q('#l-sign').textContent = S.bride + ' & ' + S.groom;
      return [a, a2];
    },
    start() {
      zoom = -1; const g = q('#gate'); g.style.display = ''; [gc, gw, gh] = sizeCv(g, Math.min(devicePixelRatio || 1, 2)); drawGate(0);
      const i = q('#intro-o'); i.style.display = 'block'; i.style.opacity = 1; q('#sticky').classList.remove('on');
      document.body.classList.add('closed');
    },
    cover() {},
    open() { zoom = 0; q('#intro-o').style.opacity = 0; document.body.classList.remove('closed'); playFilm(3000); },
    run(dt) { if (zoom < 0) return; zoom += dt / 5.2; if (zoom >= 1) { zoom = -1; q('#gate').style.display = 'none'; } else drawGate(zoom); },
    scroll(sm, vh) {
      q('#sticky').classList.toggle('on', sm > vh * 1.6 && sm + vh * .6 < absTop(q('#s-rsvp')));
    }
  };

  return {velvet, stars: starsT, garden, env: ENV}[AD.theme];
})();
