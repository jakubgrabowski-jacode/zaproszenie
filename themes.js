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
  let script, inviteOn = false, clock = 0;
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
      timers.forEach(clearTimeout); timers = []; burst = -1; clock = 0;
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
      later(4300, () => { q('#invite').className = ''; q('#night').style.opacity = 0; });
      playFilm(4400);
    },
    run(dt, now) { if (burst < 0) return; burst += dt; if (burst < 6.2) drawStars(dt, now / 1000); else if (q('#stars').style.opacity !== '0') q('#stars').style.opacity = 0; drawPen(script, now); },
    scroll() {}
  };

  /* ----- 3: dziurka od klucza i ogród ----- */
  let gc, gw, gh, plate, zoom = -1, polas = [], stickyTop = 0;
  // dziurka: koło + rozszerzający się trzon, środek koła w (0,0), promień 1
  const hole = new Path2D(); hole.arc(0, 0, 1, Math.PI * .66, Math.PI * .34); hole.lineTo(.92, 2.55); hole.quadraticCurveTo(.98, 2.82, .68, 2.82); hole.lineTo(-.68, 2.82); hole.quadraticCurveTo(-.98, 2.82, -.92, 2.55); hole.closePath();
  function makePlate() {
    plate = document.createElement('canvas'); const dpr = Math.min(devicePixelRatio || 1, 2); plate.width = gw * dpr; plate.height = gh * dpr;
    const x = plate.getContext('2d'); x.scale(dpr, dpr);
    x.fillStyle = '#4c050c'; x.fillRect(0, 0, gw, gh);
    // aksamitne fałdy
    for (let i = -1, px = -20; px < gw + 40; i++) { const w = 34 + ((i * 37 % 29) + 29) % 29, g = x.createLinearGradient(px, 0, px + w, 0); g.addColorStop(0, 'rgba(0,0,0,.45)'); g.addColorStop(.5, 'rgba(190,24,34,.55)'); g.addColorStop(1, 'rgba(0,0,0,.45)'); x.fillStyle = g; x.fillRect(px, 0, w, gh); px += w; }
    const v = x.createRadialGradient(gw / 2, gh * .42, gw * .2, gw / 2, gh * .5, gh * .72); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(10,0,2,.8)'); x.fillStyle = v; x.fillRect(0, 0, gw, gh);
  }
  function drawGate(k) {
    const e = k * k * k, s = 1 + e * 13, r = Math.min(gw, gh * .5) * .29 * s, cx = gw / 2, cy = gh * .405 + (gh * .5 - gh * .405) * k - r * .5 * e;
    gc.clearRect(0, 0, gw, gh); gc.drawImage(plate, 0, 0, gw, gh);
    gc.save(); gc.translate(cx, cy); gc.scale(r, r);
    gc.shadowColor = 'rgba(0,0,0,.8)'; gc.shadowBlur = 40; gc.lineJoin = 'round';
    gc.lineWidth = .26; gc.strokeStyle = '#6d0a12'; gc.stroke(hole); gc.shadowBlur = 0;
    gc.lineWidth = .17; gc.strokeStyle = '#a81b25'; gc.stroke(hole);
    gc.lineWidth = .05; gc.strokeStyle = 'rgba(255,150,140,.75)'; gc.stroke(hole);
    gc.globalCompositeOperation = 'destination-out'; gc.fill(hole);
    gc.globalCompositeOperation = 'source-over'; gc.clip(hole); gc.lineWidth = .16; gc.strokeStyle = 'rgba(30,0,4,.45)'; gc.stroke(hole);
    gc.restore();
  }
  const garden = {
    lead: .4,
    init() {
      all('.reply').forEach(b => b.onclick = () => scroller.scrollTo({top: absTop(q('#s-rsvp')), behavior: 'smooth'}));
    },
    fill(v, d) {
      const a = prepName(q('#g1'), S.bride, 46, '#2f3b2c', 'rgba(255,248,236,1)'), b = prepName(q('#g2'), S.groom, 46, '#2f3b2c', 'rgba(255,248,236,1)'); a.cue = b.cue = 'n1';
      q('#c-names').textContent = S.bride + ' & ' + S.groom; fit(q('#c-names'), 34);
      // szerokość karty jest stała, więc długie pary imion zmniejszamy
      const n = q('#c-names'); let size = parseFloat(n.style.fontSize); n.style.whiteSpace = 'nowrap'; n.style.display = 'inline-block'; while (n.offsetWidth > 214 && size > 18) n.style.fontSize = --size + 'px';
      const day = d.toLocaleDateString('pl-PL', {weekday: 'long'});
      q('#l-date').innerHTML = day[0].toUpperCase() + day.slice(1) + ',<br>' + d.toLocaleDateString('pl-PL', {day: 'numeric', month: 'long', year: 'numeric'});
      q('#l-venue').textContent = v[0] + ', ' + v[1];
      q('#l-sign').textContent = S.bride + ' & ' + S.groom;
      return [a, b];
    },
    start() {
      zoom = -1; const g = q('#gate'); g.style.display = ''; [gc, gw, gh] = sizeCv(g, Math.min(devicePixelRatio || 1, 2)); makePlate(); drawGate(0);
      const i = q('#intro-o'); i.style.display = 'block'; i.style.opacity = 1; q('#sticky').classList.remove('on');
    },
    cover() {},
    open() { zoom = 0; q('#intro-o').style.opacity = 0; playFilm(350); },
    run(dt) { if (zoom < 0) return; zoom += dt / 1.8; if (zoom >= 1) { zoom = -1; q('#gate').style.display = 'none'; } else drawGate(zoom); },
    scroll(sm, vh) {
      for (const f of all('.pola figure')) { const box = f.parentElement, off = absTop(box) + box.offsetHeight / 2 - (sm + vh / 2); f.style.transform = `translate3d(0,${(off * f.dataset.par).toFixed(1)}px,0)`; }
      q('#sticky').classList.toggle('on', sm > vh * 1.6 && sm + vh * .6 < absTop(q('#s-rsvp')));
    }
  };

  return {velvet, stars: starsT, garden}[AD.theme];
})();
