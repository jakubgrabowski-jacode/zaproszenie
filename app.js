// iOS: w aplikacji z ekranu początkowego 100vh bywa krótsze o pasek statusu, więc bierzemy wysokość ekranu
function fullHeight() {
  if (navigator.standalone || matchMedia('(display-mode: standalone)').matches)
    document.documentElement.style.setProperty('--H', (innerWidth > innerHeight ? screen.width : Math.max(screen.height, innerHeight)) + 'px');
}
fullHeight(); addEventListener('resize', fullHeight);
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const film = $('#film'), scroller = $('#scroll');
const MIESIACE = ['Styczeń','Luty','Marzec','Kwiecień','Maj','Czerwiec','Lipiec','Sierpień','Wrzesień','Październik','Listopad','Grudzień'];
const rnd = a => a[Math.random() * a.length | 0];
const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const pl = s => s.split('-').reverse().join('.');

/* ---------- dane: losowane od nowa przy każdym odpaleniu ---------- */
let S = {};
const PARTY = AD.type === 'party';
const venues = () => PARTY ? PARTY_FAKE : FAKE;
const plans = () => PARTY ? PARTY_PLANS : PLANS;
const who = () => PARTY ? S.name : S.bride + ' & ' + S.groom;
const saturdays = []; for (let d = new Date(2027, 4, 1); d < new Date(2027, 9, 1); d.setDate(d.getDate() + 1)) if (d.getDay() === 6) saturdays.push(iso(d));
const before = (s, days) => { const d = new Date(s + 'T12:00'); d.setDate(d.getDate() - days); return iso(d); };
function roll() {
  const old = S, other = (list, prev) => { let x; do x = rnd(list); while (x === prev); return x; };
  const plan = Math.random() * plans().length | 0, date = other(saturdays, old.date);
  S = {bride: other(BRIDES, old.bride), groom: other(GROOMS, old.groom), name: other(BRIDES.concat(GROOMS), old.name),
    age: AD.skin === 'neon' ? 18 : other([20, 25, 30, 40, 50], old.age), date, plan, time: plans()[plan][0][0],
    venue: other(venues().map((v, i) => i), old.venue), rsvp: before(date, rnd([30, 42, 45, 60])), mode: 'tap'};
}

/* ---------- imiona pisane na żywo (canvas, z zapasem na zawijasy) ---------- */
let pens = [];
function prepName(cv, text, base = 70, color = '#fff6ee', shadow = 'rgba(0,0,0,.85)') {
  const dpr = Math.min(devicePixelRatio || 1, 3), max = Math.min(innerWidth, 430) - 16, m = cv.getContext('2d');
  let size = base; const font = () => `400 ${size}px GV, cursive`;
  m.font = font(); let t = m.measureText(text);
  while (t.actualBoundingBoxLeft + t.actualBoundingBoxRight + 56 > max && size > 34) { size -= 2; m.font = font(); t = m.measureText(text); }
  const pad = 28, w = Math.ceil(t.actualBoundingBoxLeft + t.actualBoundingBoxRight) + pad * 2, h = Math.ceil(size * 1.5);
  cv.width = w * dpr; cv.height = h * dpr; cv.style.width = w + 'px'; cv.style.height = h + 'px';
  const src = document.createElement('canvas'); src.width = cv.width; src.height = cv.height;
  const x = src.getContext('2d'); x.scale(dpr, dpr); x.font = font(); x.fillStyle = color; x.shadowColor = shadow; x.shadowBlur = 12 * dpr;
  if (AD.skin === 'palace') { x.shadowBlur = 2 * dpr; x.shadowOffsetY = 2 * dpr; }
  x.fillText(text, pad + t.actualBoundingBoxLeft, size * 1.04);
  m.setTransform(1, 0, 0, 1, 0, 0); m.clearRect(0, 0, cv.width, cv.height);
  return {cv, src, dpr, w, h, pad, size, start: 0, dur: .55 + text.length * .13};
}
function drawPen(p, now) {
  if (!p.start) return;
  const k = Math.min(1, (now - p.start) / 1000 / p.dur), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
  const c = p.cv.getContext('2d'), soft = 26, front = p.pad - 6 + e * (p.w - p.pad * 2 + soft + 22);
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, p.cv.width, p.cv.height); c.drawImage(p.src, 0, 0);
  c.scale(p.dpr, p.dpr);
  if (k < 1) {
    // maska pochylona jak pismo
    const g = c.createLinearGradient(front - soft, p.h / 2, front, p.h / 2 + soft * .35);
    g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.globalCompositeOperation = 'destination-in'; c.fillStyle = g; c.fillRect(0, 0, p.w, p.h);
    if (p.quiet) return;
    const px = front - soft * .6, py = p.size * .78 + Math.sin(e * p.w * .11) * p.size * .2;
    const r = c.createRadialGradient(px, py, 0, px, py, 13); r.addColorStop(0, 'rgba(255,248,230,.95)'); r.addColorStop(.3, 'rgba(255,214,160,.45)'); r.addColorStop(1, 'rgba(255,214,160,0)');
    c.globalCompositeOperation = 'lighter'; c.fillStyle = r; c.fillRect(px - 13, py - 13, 26, 26);
  } else p.start = 0;
}

/* ---------- treść zaproszenia ---------- */
let target, guests = 2;
function fill() {
  const v = venues()[S.venue] || venues()[0], d = new Date(S.date + 'T' + S.time), y = d.getFullYear(), m = d.getMonth(), day = d.getDate();
  target = d;
  pens = THEME.fill(v, d);
  $('#o-venue2').textContent = v[0]; $('#o-town').textContent = v[1] + ', woj. ' + v[2];
  $('#o-month').textContent = MIESIACE[m] + ' ' + y;
  const offset = (new Date(y, m, 1).getDay() + 6) % 7, len = new Date(y, m + 1, 0).getDate();
  $('#cal').innerHTML = [...'PWŚCPSN'].map(c => `<i class="h">${c}</i>`).join('') + '<i></i>'.repeat(offset) + Array.from({length: len}, (_, i) => i + 1 === day ? `<i class="on"><b>${day}</b></i>` : `<i>${i + 1}</i>`).join('');
  $('#go').href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(v[0] + ', ' + v[1]);
  $('#plan').innerHTML = (plans()[S.plan] || plans()[0]).map(p => `<p class="r"><b>${p[0]}</b>${p[1]}${AD.theme === 'env' ? `<span>${DESC[p[1]] || ''}</span>` : ''}</p>`).join('');
  $('#o-rsvp').textContent = 'Daj znać do ' + pl(S.rsvp);
  $('#o-final').textContent = who(); $('#o-final2').textContent = pl(S.date).replace(/\./g, ' · ');
  const stamp = S.date.replace(/-/g, '') + 'T' + S.time.replace(':', '') + '00';
  $('#ics').href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(['BEGIN:VCALENDAR','VERSION:2.0','PRODID:inviva','BEGIN:VEVENT','UID:' + stamp + '@inviva','DTSTAMP:' + stamp,'DTSTART:' + stamp,'SUMMARY:' + (PARTY ? (AD.skin === 'neon' ? '18-tka: ' : 'Urodziny: ') + S.name : 'Ślub ' + S.bride + ' i ' + S.groom),'LOCATION:' + v[0] + '\\, ' + v[1],'END:VEVENT','END:VCALENDAR'].join('\r\n'));
}
let last = {};
function countdown() {
  let s = Math.max(0, (target - Date.now()) / 1000 | 0);
  const v = {d: s / 86400 | 0, h: String(s / 3600 % 24 | 0).padStart(2, '0'), m: String(s / 60 % 60 | 0).padStart(2, '0'), s: String(s % 60).padStart(2, '0')};
  for (const k in v) if (last[k] !== v[k]) { const el = $('#cd-' + k); el.textContent = v[k]; el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick'); }
  last = v;
}

/* ---------- dmuchanie ---------- */
let mic, analyser, actx, bins;
async function micOn() {
  if (!navigator.mediaDevices) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)(); actx.resume();
    mic = await navigator.mediaDevices.getUserMedia({audio: {echoCancellation: false, noiseSuppression: false, autoGainControl: false}});
    analyser = actx.createAnalyser(); analyser.fftSize = 1024; analyser.smoothingTimeConstant = .5;
    actx.createMediaStreamSource(mic).connect(analyser); bins = new Uint8Array(analyser.frequencyBinCount);
  } catch (e) { analyser = null; }
}
const micOff = () => { if (mic) mic.getTracks().forEach(t => t.stop()); mic = analyser = null; };
function breath() { // dmuchnięcie = mocny, niski szum
  if (!analyser) return 0;
  analyser.getByteFrequencyData(bins); let s = 0; for (let i = 1; i < 12; i++) s += bins[i]; s /= 11;
  return s > 150 ? Math.min(1.6, (s - 150) / 55 + .35) : 0;
}

/* ---------- przebieg ---------- */
let state = 'form', finger = null, t0 = 0, startedAt = 0;
let cues = [];
async function start() {
  if (state !== 'form') return;
  state = 'starting'; pin(); roll();
  await Promise.all([document.fonts.load('70px GV', who() + (GEN[S.name] || '')), document.fonts.load('40px PO', who().toUpperCase()), THEME.ready && THEME.ready()]).catch(() => {});
  fill(); state = 'glitter'; startedAt = performance.now();
  $('#form').style.display = 'none';
  scroller.scrollTop = 0; scroller.classList.add('locked'); sm = 0; last = {};
  cues.forEach(e => e.classList.remove('on')); $('#poster').style.opacity = 1; $('#final').classList.remove('on');
  film.pause(); film.currentTime = 0;
  // odblokowanie odtwarzania w geście użytkownika
  film.play().then(() => { if (state === 'glitter') { film.pause(); film.currentTime = 0; } }).catch(() => {});
  THEME.start(); countdown(); measure();
}
const playFilm = delay => setTimeout(() => { film.play().then(() => $('#poster').style.opacity = 0).catch(() => { $('#poster').src = AD.last; }); }, delay);
function open() {
  state = 'open'; t0 = performance.now(); micOff(); THEME.open();
}
addEventListener('pointerdown', e => { if (state === 'glitter' && e.target.id !== 'corner') { if (S.mode === 'tap' || AD.theme !== 'velvet') return; finger = [e.clientX, e.clientY]; FX.rub(...finger, 0, 0); } });
addEventListener('pointermove', e => {
  if (state !== 'glitter' || !finger) return;
  const dx = e.clientX - finger[0], dy = e.clientY - finger[1], n = Math.ceil(Math.hypot(dx, dy) / 40) || 1;
  for (let i = 1; i <= n; i++) FX.rub(finger[0] + dx * i / n, finger[1] + dy * i / n, dx / n, dy / n);
  finger = [e.clientX, e.clientY];
});
addEventListener('pointerup', e => { if (state === 'glitter' && (S.mode === 'tap' || AD.theme !== 'velvet') && e.target.id !== 'corner' && e.target.id !== 'start' && performance.now() - startedAt > 400) open(); });
addEventListener('pointerup', () => finger = null); addEventListener('pointercancel', () => finger = null);
document.addEventListener('touchmove', e => { if (state === 'glitter' || (state === 'open' && scroller.classList.contains('locked'))) e.preventDefault(); }, {passive: false});
let hold;
$('#corner').addEventListener('pointerdown', () => hold = setTimeout(() => { micOff(); location.reload(); }, 2000));
['pointerup', 'pointerleave', 'pointercancel'].forEach(n => $('#corner').addEventListener(n, () => clearTimeout(hold)));

/* ---------- płynne przewijanie: wszystko liczone z jednej, wygładzonej pozycji ---------- */
let items = [], sm = 0, vh = 1, planTop = 0, planH = 1, mapTop = 0;
const absTop = el => { let y = 0; for (; el && el !== scroller; el = el.offsetParent) y += el.offsetTop; return y; };
function measure() {
  vh = scroller.clientHeight; let prev = null, k = 0;
  items = $$('.r').map(el => { const top = absTop(el), sec = el.closest('section'); k = sec === prev ? k + 1 : 0; prev = sec; return {el, top, dir: el.matches('.plan p') && AD.theme !== 'env' ? 1 : 0, seen: -1}; });
  planTop = absTop($('#plan')); planH = $('#plan').offsetHeight || 1; mapTop = absTop($('.map'));
}
addEventListener('resize', measure);
const clamp = x => x < 0 ? 0 : x > 1 ? 1 : x, ease = x => 1 - Math.pow(1 - x, 3);
function scrollFx(dt) {
  const y = scroller.scrollTop, before = sm;
  sm += (y - sm) * (1 - Math.exp(-dt * 14)); if (Math.abs(y - sm) < .3) sm = y;
  const h = clamp(sm / vh);
  $('#hero').style.transform = `translate3d(0,${-h * vh * .12}px,0) scale(${1 + h * .22})`;
  $('#hero').style.opacity = 1 - ease(clamp((h - .12) / .8));
  $('#back').style.transform = `translate3d(0,${-((sm * .045) % (vh * .07))}px,0) scale(1.16)`;
  const names = $('.names'); names.style.transform = `translate3d(0,${sm * .45}px,0) scale(${1 - h * .08})`; names.style.opacity = 1 - clamp(h * 1.7);
  $('.hint').style.visibility = sm > 20 ? 'hidden' : '';
  for (const it of items) {
    // pozycja elementu względem dołu ekranu -> postęp wejścia 0..1
    const p = ease(clamp((sm + vh * .97 - it.top) / (vh * .24)));
    if (Math.abs(p - it.seen) < .002) continue; it.seen = p;
    const q = 1 - p;
    it.el.style.opacity = p;
    it.el.style.transform = it.dir ? `translate3d(${q * 60}px,0,0)` : `translate3d(0,${q * 56}px,0) scale(${.93 + .07 * p})`;
  }
  $('#plan').style.setProperty('--grow', clamp((sm + vh * .85 - planTop) / planH));
  $('#route').style.strokeDashoffset = 1 - clamp((sm + vh * .9 - mapTop) / (vh * .45));
  THEME.scroll(sm, vh);
  return (sm - before) / Math.max(dt, .001) * -.12;
}
let prev = performance.now(), sec = 0;
function loop(now) {
  const dt = Math.min(.05, (now - prev) / 1000); prev = now;
  if (state === 'glitter') {
    THEME.cover(dt, now);
  } else if (state === 'open') {
    THEME.run(dt, now, (now - t0) / 1000);
    // zapas: jeśli film nie ruszy (np. oszczędzanie energii), napisy i tak wchodzą; po końcu filmu wchodzą wszystkie
    const t = film.ended || now - t0 > (THEME.lead + (film.duration || 13) + 1.5) * 1000 ? 99 : film.currentTime > 0 ? film.currentTime : Math.max(0, (now - t0) / 1000 - THEME.lead - 1);
    for (const e of cues) if (!e.classList.contains('on') && t >= AD.cue[e.dataset.c]) { e.classList.add('on'); const c = e.dataset.c; for (const p of pens) if (p.cue === c) p.start = now; if (c === 'scroll') { scroller.classList.remove('locked'); measure(); } }
    for (const p of pens) drawPen(p, now);
    FX.dust(dt, now / 1000, scrollFx(dt));
    if ((sec += dt) > .25) { sec = 0; countdown(); }
  }
  tint(now);
  requestAnimationFrame(loop);
}

/* ---------- potwierdzenie (na pokaz, nic nie wysyła) ---------- */
$$('#yn .btn').forEach(b => b.onclick = () => $$('#yn .btn').forEach(x => x.classList.toggle('sel', x === b)));
$('#plus').onclick = () => $('#guests').textContent = guests = Math.min(9, guests + 1);
$('#minus').onclick = () => $('#guests').textContent = guests = Math.max(1, guests - 1);
$('#send').onclick = () => { document.activeElement.blur(); $('#final').classList.add('on'); FX.burst(); setTimeout(FX.burst, 650); };
$('#closefinal').onclick = () => $('#final').classList.remove('on');

/* ---------- okno zawsze na miejscu ---------- */
const pin = () => { if (window.scrollX || window.scrollY) window.scrollTo(0, 0); };
addEventListener('scroll', pin, {passive: true});
addEventListener('focusout', () => setTimeout(pin, 60));
addEventListener('pageshow', pin);
// powrót do aplikacji w trakcie filmu: wznów odtwarzanie
document.addEventListener('visibilitychange', () => { if (!document.hidden && state === 'open' && film.paused && !film.ended && film.currentTime > 0) film.play().catch(() => {}); });
if (window.visualViewport) visualViewport.addEventListener('resize', () => setTimeout(pin, 60));

/* ---------- start ---------- */
for (const a of ADS) $('#f-ad').add(new Option(a.name, a.id));
$('#f-ad').value = AD.id;
// zmiana reklamy = czyste przeładowanie, nic nie zostaje po poprzedniej
$('#f-ad').onchange = e => { try { localStorage.setItem('inviva-ad', e.target.value); } catch (x) {} location.reload(); };
$$('[data-t]').forEach(e => { if (!e.dataset.t.split(' ').includes(AD.theme)) e.remove(); });
cues = $$('.w');
document.body.classList.add('t-' + AD.theme);
$('meta[name="theme-color"]').content = AD.color;
if (AD.back) $('#back').style.backgroundImage = `url(${AD.back})`;
if (AD.type === 'party') $('#ics').download = 'impreza.ics'; $('#poster').src = AD.first;
roll();
FX.dustInit(AD.theme === 'garden'); THEME.init(); requestAnimationFrame(loop);
// film w całości w pamięci przed startem = zero przycięć
fetch(AD.film).then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b => film.src = URL.createObjectURL(b)).catch(() => film.src = AD.film)
  .finally(() => {
    $('#start').disabled = false; $('#start').textContent = 'Odpal zaproszenie';
    // „Od nowa”: ta sama reklama rusza od razu, z nowymi danymi
    let again; try { again = sessionStorage.getItem('inviva-again'); sessionStorage.removeItem('inviva-again'); } catch (e) {}
    if (again) start();
  });
$('#start').onclick = start;
// dyskretne przyciski na samym dole strony
scroller.insertAdjacentHTML('beforeend', '<footer id="foot"><button id="f-back">‹ Wróć</button><button id="f-again">Od nowa ↻</button></footer>');
$('#f-back').onclick = () => location.reload();
$('#f-again').onclick = () => { try { sessionStorage.setItem('inviva-again', '1'); } catch (e) {} location.reload(); };

/* ---------- góra ekranu (iOS 26): system rozmywa pas pod notchem i barwi go kolorem strony,
   więc kolor strony i niewidocznego paska podąża za tym, co akurat jest u góry ---------- */
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
let tintNow = [20, 7, 10], tintSet = '', tintAt = 0, tintFlip = false;
function topColor(now) {
  const T = TINT[AD.id];
  if (state === 'form' || state === 'starting') return hex('#1b1417');
  if ($('#final').classList.contains('on')) return hex(T.final);
  if (state === 'glitter') return hex(T.start);
  if ($('#book.opened')) return hex('#503c6c');
  const since = (now - t0) / 1000, at = film.currentTime * 4, i = Math.min(T.film.length - 1, at | 0);
  let c = mix(hex(T.film[i]), hex(T.film[Math.min(T.film.length - 1, i + 1)]), at % 1);
  if (T.lead && since < T.lead[1]) c = mix(hex(T.start), hex(T.lead[0]), clamp(since / 1.5));
  if (T.lead && since >= T.lead[1]) c = mix(hex(T.lead[0]), c, clamp((since - T.lead[1]) / 1.6));
  return mix(c, hex(T.page), clamp((sm / vh - .15) / .55));
}
function tint(now) {
  tintNow = mix(tintNow, topColor(now), .35);
  const c = `rgb(${tintNow})`;
  if (c === tintSet || now - tintAt < 80) return;
  tintSet = c; tintAt = now; tintFlip = !tintFlip;
  document.documentElement.style.backgroundColor = document.body.style.backgroundColor = c;
  // podmiana dwóch pasków zmusza Safari do ponownego odczytu koloru
  const a = $(tintFlip ? '#tint' : '#tint2'), b = $(tintFlip ? '#tint2' : '#tint');
  a.style.backgroundColor = c; a.style.display = ''; b.style.display = 'none';
  $('meta[name="theme-color"]').content = c;
}
