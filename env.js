// Reklamy 4–7: koperta / prezent → film → stop-klatka z danymi → strona. Jeden motyw, cztery skórki (AD.skin).
const ENV = (() => {
  const q = s => document.querySelector(s);
  const SKIN = {
    gift:    {seal: [.5, .68],  hint: 'dotknij, żeby rozpakować', head: 'Masz zaproszenie', spark: ['#ffe6a8', '#ffc979', '#fff6dd'], amb: 'gold'},
    palace:  {seal: [.5, .497], hint: 'dotknij pieczęć', spark: ['#ffe6a8', '#f2c56b', '#fff6dd'], amb: 'gold'},
    butter:  {seal: [.5, .497], hint: 'dotknij pieczęć', spark: ['#fff4cf', '#e7c56f', '#ffffff'], amb: 'petal'},
    neon:    {seal: [.5, .497], hint: 'dotknij, jeśli masz odwagę', spark: ['#ff4fd8', '#48e5ff', '#b98cff', '#ffffff'], amb: 'confetti'}
  };
  const K = SKIN[AD.skin] || SKIN.palace;
  // świece na torcie (ułamki kadru filmu 1080x1920)
  const CANDLES = [[.4454, .602], [.4667, .6005], [.5, .599], [.5306, .6005], [.5528, .6015]];
  let fx, fw, fh, fl, lw, lh, parts = [], opened = -1, amb = 0, lit = -1, idle = 0;
  const size = cv => { const d = Math.min(devicePixelRatio || 1, 2), W = cv.clientWidth, H = cv.clientHeight; cv.width = W * d; cv.height = H * d; const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); return [c, W, H]; };
  // punkt z kadru filmu -> punkt na ekranie (film ma object-fit: cover)
  const map = (nx, ny, W, H) => { const s = Math.max(W / 1080, H / 1920); return [(W - 1080 * s) / 2 + nx * 1080 * s, (H - 1920 * s) / 2 + ny * 1920 * s, s]; };
  const dot = {};
  function sprite(col) {
    if (dot[col]) return dot[col];
    const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, '#fff'); g.addColorStop(.25, col); g.addColorStop(1, col + '00'); x.fillStyle = g; x.fillRect(0, 0, 32, 32);
    return dot[col] = c;
  }
  const rand = (a, b) => a + Math.random() * (b - a);
  function burst() {
    const [sx, sy] = map(...K.seal, fw, fh);
    for (let i = 0; i < 150; i++) { const a = Math.random() * 6.283, f = rand(40, 420); parts.push({x: sx + Math.cos(a) * 18, y: sy + Math.sin(a) * 18, vx: Math.cos(a) * f, vy: Math.sin(a) * f - 50, r: rand(1.5, 6), l: 0, m: rand(.7, 1.8), c: K.spark[i % K.spark.length]}); }
  }
  function ambient(n) {
    return Array.from({length: n}, () => ({x: Math.random() * fw, y: Math.random() * fh, s: rand(3, 10), v: rand(8, 30), p: Math.random() * 7, c: K.spark[Math.random() * K.spark.length | 0]}));
  }
  let motes = [];
  function drawAmbient(dt, t, a) {
    for (const m of motes) {
      if (K.amb === 'gold') { m.y -= m.v * dt; if (m.y < -10) m.y = fh + 10; fx.globalAlpha = a * Math.max(0, Math.sin(t * 1.7 + m.p)) * .9; fx.drawImage(sprite(m.c), m.x + Math.sin(t * .6 + m.p) * 10, m.y, m.s, m.s); }
      else {
        m.y += m.v * dt * (K.amb === 'confetti' ? 1.6 : 1); if (m.y > fh + 12) m.y = -12;
        fx.save(); fx.globalAlpha = a * .85; fx.translate(m.x + Math.sin(t * .8 + m.p) * 22, m.y); fx.rotate(t * .9 + m.p); fx.scale(1, .25 + .75 * Math.abs(Math.sin(t * 1.8 + m.p)));
        fx.fillStyle = K.amb === 'petal' ? (m.p > 3.5 ? '#fff' : '#f7ded6') : m.c;
        if (K.amb === 'petal') { fx.shadowColor = 'rgba(120,90,60,.35)'; fx.shadowBlur = 4; fx.beginPath(); fx.ellipse(0, 0, m.s * .75, m.s * .45, .6, 0, 7); fx.fill(); } else fx.fillRect(-m.s / 3, -m.s / 2, m.s * .66, m.s);
        fx.restore();
      }
    }
    fx.globalAlpha = 1;
  }
  function drawFx(dt, t) {
    fx.clearRect(0, 0, fw, fh);
    const [sx, sy, sc] = map(...K.seal, fw, fh);
    if (opened < 0) {
      // zaproszenie do dotknięcia: pulsujące pierścienie i oddech światła na pieczęci
      idle += dt; const base = (AD.skin === 'gift' ? 150 : 165) * sc;
      fx.globalCompositeOperation = 'lighter';
      fx.globalAlpha = .16 + .12 * Math.sin(t * 2.4); fx.drawImage(sprite(K.spark[0]), sx - base * 1.5, sy - base * 1.5, base * 3, base * 3);
      for (let i = 0; i < 2; i++) { const k = (idle / 2 + i / 2) % 1; fx.globalAlpha = (1 - k) * .75 * Math.min(1, idle); fx.strokeStyle = K.spark[0]; fx.lineWidth = 2; fx.beginPath(); fx.arc(sx, sy, base * (.75 + k * .8), 0, 7); fx.stroke(); }
    } else {
      opened += dt; fx.globalCompositeOperation = 'lighter';
      if (opened < 1.1) { const k = opened / 1.1; fx.globalAlpha = (1 - k) * .9; fx.strokeStyle = K.spark[0]; fx.lineWidth = 3 * (1 - k) + .5; fx.beginPath(); fx.arc(sx, sy, 60 * sc + k * fw * .8, 0, 7); fx.stroke(); }
      parts = parts.filter(p => (p.l += dt) < p.m);
      for (const p of parts) { p.vx *= 1 - 2.2 * dt; p.vy = p.vy * (1 - 2.2 * dt) + 60 * dt; p.x += p.vx * dt; p.y += p.vy * dt; fx.globalAlpha = 1 - p.l / p.m; fx.drawImage(sprite(p.c), p.x - p.r * 2, p.y - p.r * 2, p.r * 4, p.r * 4); }
    }
    fx.globalCompositeOperation = 'source-over'; fx.globalAlpha = 1;
    if (amb > 0) drawAmbient(dt, t, Math.min(1, amb));
  }
  function drawFlames(t) {
    fl.clearRect(0, 0, lw, lh);
    CANDLES.forEach((c, i) => {
      const k = Math.max(0, Math.min(1, (lit - i * .28) / .45)); if (!k) return;
      const [x, y, s] = map(c[0], c[1], lw, lh), f = 1 + .08 * Math.sin(t * 13 + i * 2) + .05 * Math.sin(t * 29 + i), sway = Math.sin(t * 5 + i * 1.7) * 2 * s;
      const h = 36 * s * k * f, w = 7 * s * k;
      fl.globalCompositeOperation = 'lighter';
      fl.globalAlpha = .26 * k * f; fl.drawImage(sprite('#ffb547'), x - 48 * s, y - 68 * s, 96 * s, 96 * s);
      fl.globalAlpha = 1; fl.globalCompositeOperation = 'source-over';
      const g = fl.createRadialGradient(x, y - h * .25, 0, x, y - h * .35, h * .8);
      g.addColorStop(0, '#fffdf0'); g.addColorStop(.35, '#ffd96b'); g.addColorStop(1, 'rgba(255,120,20,.25)');
      fl.fillStyle = g; fl.beginPath(); fl.moveTo(x + sway, y - h); fl.bezierCurveTo(x + w * 1.5, y - h * .4, x + w, y + 2 * s, x, y + 2 * s); fl.bezierCurveTo(x - w, y + 2 * s, x - w * 1.5, y - h * .4, x + sway, y - h); fl.fill();
    });
  }
  return {
    lead: 0,
    init() {
      document.body.classList.add('k-' + AD.skin);
      const G = {palace: ['p', 'Tu będziemy świętować', ['Sala w świetle świec', 'Stoły dla Was', 'Ceremonia']], butter: ['m', 'Tu powiemy „tak”', ['Ceremonia w ogrodzie', 'Kwiaty', 'Kolacja przy stole']], neon: ['n', 'Tu robimy hałas', ['Światła', 'Parkiet', 'Ekipa']]}[AD.skin];
      if (G) q('#s-gallery').innerHTML = `<h2 class="r">${G[1]}</h2>` + G[2].map((c, i) => `<figure class="ph r"><img src="a/${G[0]}-v${i + 1}.jpg" alt=""><figcaption>${c}</figcaption></figure>`).join('');
      else q('#s-gallery').remove();
      // plan dnia przenosi się do łuku
      q('#s-arch').append(q('#plan'));
      document.querySelectorAll('#s-place > h2').forEach((h, i) => { if (i) h.remove(); });
      document.querySelectorAll('.reply').forEach(b => b.onclick = () => scroller.scrollTo({top: absTop(q('#s-rsvp')), behavior: 'smooth'}));
    },
    fill(v, d) {
      const party = AD.type === 'party', who = party ? S.name : S.bride + ' & ' + S.groom, dots = pl(S.date).replace(/\./g, ' · ');
      const long = d.toLocaleDateString('pl-PL', {day: 'numeric', month: 'long', year: 'numeric'}), day = d.toLocaleDateString('pl-PL', {weekday: 'long'});
      const gen = GEN[S.name];
      let pre, title, sub;
      if (AD.skin === 'gift') { pre = 'Serdecznie zapraszam na moje'; title = S.name; sub = S.age + '. urodziny'; }
      else if (AD.skin === 'neon') { pre = 'Wbijasz na'; title = gen ? '18-tkę ' + gen : S.name; sub = gen ? '' : 'i jej / jego 18-tkę'; if (!gen) pre = 'Wbijasz na 18-tkę'; sub = ''; }
      else { pre = AD.skin === 'palace' ? 'Ślub' : 'Bierzemy ślub'; title = who; sub = ''; }
      q('#e-pre').textContent = pre; q('#e-sub').textContent = sub;
      q('#e-date').textContent = AD.skin === 'neon' ? pl(S.date).slice(0, 5) + ' · ' + S.time : dots;
      q('#e-venue').textContent = v[0] + ', ' + v[1];
      const col = {gift: ['#fff3dc', 'rgba(40,14,50,.95)'], palace: ['#fff6e6', 'rgba(50,20,60,.95)'], butter: ['#5b4a26', 'rgba(255,255,255,1)'], neon: ['#fff0fc', 'rgba(255,60,200,1)']}[AD.skin];
      const pen = prepName(q('#e-name'), title, {gift: 74, palace: 52, butter: 52, neon: 62}[AD.skin], ...col); pen.cue = 'n1'; pen.dur = 2;
      // część pod filmem
      q('#e-invite-h').textContent = party ? 'Świętuj ze mną' : 'Kochani,';
      q('#e-invite-p').textContent = AD.skin === 'gift' ? 'Będzie tort, muzyka i ludzie, których lubię najbardziej. Brakuje tylko Ciebie.'
        : AD.skin === 'neon' ? 'Osiemnastkę ma się raz. Parkiet, kula disco i Ty. Nie przyjmuję wymówek.'
        : AD.skin === 'palace' ? 'chcemy przeżyć ten dzień jak z bajki, a bajka bez Was się nie liczy. Zarezerwujcie ten wieczór.'
        : 'przed nami najpiękniejszy dzień. Chcemy, żebyście byli obok, kiedy powiemy sobie „tak”.';
      q('#e-sign').textContent = who;
      q('#e-day').textContent = party ? 'Dzień imprezy' : 'Dzień ślubu';
      q('#e-long').textContent = long; q('#e-week').textContent = day + ', godz. ' + S.time;
      return [pen];
    },
    start() {
      [fx, fw, fh] = size(q('#tapfx')); if (AD.skin === 'gift') [fl, lw, lh] = size(q('#flames'));
      opened = -1; amb = 0; lit = -1; idle = 0; parts = []; motes = ambient(K.amb === 'gold' ? 34 : 24);
      q('#dust').style.opacity = 0; q('#sticky').classList.remove('on');
      const i = q('#intro-e'); i.style.display = 'block'; i.style.opacity = 1;
      i.querySelector('.h1').textContent = K.head || ''; i.querySelector('.h2').textContent = K.hint;
    },
    cover(dt, now) { drawFx(dt, now / 1000); },
    open() { opened = 0; burst(); q('#intro-e').style.opacity = 0; if (navigator.vibrate) navigator.vibrate(18); playFilm(AD.skin === 'gift' ? 0 : 120); },
    run(dt, now, since) {
      const done = film.ended || since > 13, t = done ? 99 : film.currentTime;
      if (t >= AD.cue.pre) amb += dt / 2.5;
      // po zjechaniu niżej efekty nad filmem gasną razem z nim
      const vis = Math.max(0, 1 - scroller.scrollTop / (fh * .7));
      q('#tapfx').style.opacity = vis;
      if (vis > 0) drawFx(dt, now / 1000);
      if (fl && t >= AD.cue.flame) { lit = Math.max(0, lit) + dt; if (vis > 0) drawFlames(now / 1000); }
    },
    scroll(sm, vh) {
      q('#sticky').classList.toggle('on', sm > vh * 1.5 && sm + vh * .55 < absTop(q('#s-rsvp')));
      const art = q('.art-wrap'); if (art) q('#art').classList.toggle('on', sm + vh * .9 > absTop(art));
    }
  };
})();
