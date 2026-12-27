// Brokat: cząstki w WebGL (ruch liczy karta graficzna) + podkład 2D ścierany palcem i podmuchem.
const FX = (() => {
  const gc = document.getElementById('glitter'), cv = document.getElementById('cover');
  const gl = gc.getContext('webgl', {premultipliedAlpha: true, antialias: false});
  const cx = cv.getContext('2d');
  let W, H, N, home, rel, vel, buf = {}, prog, U, t0 = performance.now(), released = 0, dirty = false;
  const now = () => (performance.now() - t0) / 1000;
  const vs = `attribute vec2 p,v;attribute vec3 c;attribute float s,ph,r;uniform float t,dpr;uniform vec2 res;varying vec3 col;varying float a;
  void main(){float d=max(0.,t-r);float k=1.-exp(-2.2*d);
  vec2 q=p+v*k/2.2+vec2(sin(t*1.6+ph*7.)*5.*k, 9.*d*d);
  float tw=sin(t*(1.+fract(ph)*2.5)+ph*20.);float gli=pow(max(tw,0.),22.);
  col=c*(.85+.18*tw)+gli*.55;a=1.-smoothstep(.3,2.1,d);
  gl_Position=vec4(q.x/res.x*2.-1.,1.-q.y/res.y*2.,0.,1.);gl_PointSize=s*dpr*(1.+gli*.6);}`;
  const fs = `precision mediump float;varying vec3 col;varying float a;
  void main(){float m=1.-smoothstep(.3,.5,length(gl_PointCoord-.5));float al=m*a;if(al<.01)discard;gl_FragColor=vec4(min(col,1.)*al,al);}`;
  function shader(type, src) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s; }
  function attr(name, data, size, dyn) { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, dyn ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); const l = gl.getAttribLocation(prog, name); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, 0, 0); buf[name] = b; }
  const reds = ['#5c0004','#7a0308','#96050b','#ae0c0e','#c41611','#8a0207','#a30a10','#d42a16'], lights = ['#ff7a55','#ffc7ad','#ffe9dc','#ffffff'];
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  function reset() {
    W = gc.clientWidth; H = gc.clientHeight; const dpr = Math.min(devicePixelRatio || 1, 2.5);
    gc.width = W * dpr; gc.height = H * dpr; cv.style.transition = 'none'; gc.style.opacity = cv.style.opacity = 1; released = 0; t0 = performance.now();
    N = Math.round(W * H / 17); home = new Float32Array(N * 2); rel = new Float32Array(N).fill(1e9); vel = new Float32Array(N * 2);
    const col = new Float32Array(N * 3), size = new Float32Array(N), ph = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      home[i * 2] = Math.random() * (W + 10) - 5; home[i * 2 + 1] = Math.random() * (H + 10) - 5;
      const big = Math.random();
      col.set(hex(big > .975 ? lights[Math.random() * 4 | 0] : reds[Math.random() * 8 | 0]), i * 3);
      size[i] = big > .996 ? 3.6 + Math.random() * 1.6 : 1.3 + Math.pow(Math.random(), 3) * 2.6; ph[i] = Math.random() * 10;
    }
    prog = gl.createProgram(); gl.attachShader(prog, shader(gl.VERTEX_SHADER, vs)); gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(prog); gl.useProgram(prog);
    attr('p', home, 2); attr('v', vel, 2, true); attr('r', rel, 1, true); attr('c', col, 3); attr('s', size, 1); attr('ph', ph, 1);
    U = {t: gl.getUniformLocation(prog, 't'), res: gl.getUniformLocation(prog, 'res'), dpr: gl.getUniformLocation(prog, 'dpr')};
    gl.viewport(0, 0, gc.width, gc.height); gl.uniform2f(U.res, W, H); gl.uniform1f(U.dpr, dpr);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    // podkład: drobne ziarno w pełnej rozdzielczości, ciemne u góry, jaśniejsze u dołu
    cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.globalCompositeOperation = 'source-over';
    const g = cx.createLinearGradient(0, 0, W * .5, H); g.addColorStop(0, '#2c0002'); g.addColorStop(.35, '#640306'); g.addColorStop(1, '#8e0b0a'); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
    for (let i = 0; i < W * H / 4; i++) { const y = Math.random() * H; cx.globalAlpha = .35 + .65 * Math.min(1, y / H + .15); cx.fillStyle = Math.random() > .992 ? lights[Math.random() * 3 | 0] : reds[Math.random() * 8 | 0]; const s = .6 + Math.random() * 1.3; cx.fillRect(Math.random() * W, y, s, s); }
    cx.globalAlpha = 1; cx.globalCompositeOperation = 'destination-out';
  }
  function hole(x, y, r, a) { const g = cx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(.55, `rgba(0,0,0,${a * .7})`); g.addColorStop(1, 'rgba(0,0,0,0)'); cx.fillStyle = g; cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.fill(); }
  function free(i, vx, vy, delay) { if (rel[i] < 1e9) return; rel[i] = now() + delay; vel[i * 2] = vx; vel[i * 2 + 1] = vy; released++; dirty = true; }
  function rub(x, y, dx, dy) {
    const R = 62;
    for (let i = 0; i < N; i++) { if (rel[i] < 1e9) continue; const ax = home[i * 2] - x, ay = home[i * 2 + 1] - y, d2 = ax * ax + ay * ay; if (d2 < R * R) { const d = Math.sqrt(d2) + 1; free(i, ax / d * 220 + dx * 14 + Math.random() * 90 - 45, ay / d * 220 + dy * 14 + Math.random() * 90 - 45, Math.random() * .06); } }
    hole(x, y, R * 1.05, .85);
  }
  function blow(power) { // podmuch od dołu ekranu, jak z ust
    const n = Math.round(N * .022 * power);
    for (let k = 0, tries = 0; k < n && tries < n * 6; tries++) { const i = Math.random() * N | 0; if (rel[i] < 1e9) continue; const front = H * (1 - released / N * 1.25); if (home[i * 2 + 1] < front - 130 && Math.random() > .08) continue;
      const ax = home[i * 2] - W / 2, ay = home[i * 2 + 1] - H * 1.1, d = Math.hypot(ax, ay) || 1, f = 500 + Math.random() * 700; free(i, ax / d * f, ay / d * f, Math.random() * .1); k++; }
    for (let k = 0; k < 3 * power; k++) { const front = H * (1 - released / N * 1.2); hole(Math.random() * W, front + Math.random() * (H - front) * .7, 45 + Math.random() * 60, .5); }
  }
  function finish() { for (let i = 0; i < N; i++) if (rel[i] > 1e8) { const x = home[i * 2] - W / 2, y = home[i * 2 + 1] - H / 2; free(i, x * 1.6, y * .9 - 120, (1 - home[i * 2 + 1] / H) * .55 + Math.random() * .25); } cv.style.transition = 'opacity 1.1s'; cv.style.opacity = 0; }
  // otwarcie jednym kliknięciem: brokat rzednie równomiernie i osypuje się
  function dissolve() {
    for (let i = 0; i < N; i++) if (rel[i] > 1e8) { const y = home[i * 2 + 1] / H; free(i, (Math.random() - .5) * 30, Math.random() * 45 - 10, Math.random() * 3.9 + (1 - y) * .5); }
    cv.style.transition = 'opacity 3.4s cubic-bezier(.4,.1,.5,1)'; cv.style.opacity = 0;
  }
  function draw() {
    if (dirty) { gl.bindBuffer(gl.ARRAY_BUFFER, buf.r); gl.bufferSubData(gl.ARRAY_BUFFER, 0, rel); gl.bindBuffer(gl.ARRAY_BUFFER, buf.v); gl.bufferSubData(gl.ARRAY_BUFFER, 0, vel); dirty = false; }
    gl.uniform1f(U.t, now()); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.POINTS, 0, N);
  }

  // pył w tle i złoty brokat w finale (2D, mało cząstek)
  const dc = document.getElementById('dust'), d = dc.getContext('2d'), kc = document.getElementById('conf'), k = kc.getContext('2d');
  let motes = [], conf = [], dw, dh;
  const dot = document.createElement('canvas'); dot.width = dot.height = 32;
  { const x = dot.getContext('2d'), g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, '#fff6e4'); g.addColorStop(.25, 'rgba(243,217,168,.8)'); g.addColorStop(1, 'rgba(243,217,168,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); }
  let petals = false;
  function dustInit(p) { petals = p;
    if (p) { dot.width = dot.height = 32; const x = dot.getContext('2d'); x.fillStyle = 'rgba(255,238,234,.95)'; x.shadowColor = 'rgba(120,70,60,.35)'; x.shadowBlur = 4; x.beginPath(); x.ellipse(16, 16, 13, 8, .7, 0, 7); x.fill(); } dw = dc.clientWidth; dh = dc.clientHeight; dc.width = dw * 2; dc.height = dh * 2; d.setTransform(2, 0, 0, 2, 0, 0); kc.width = dw * 2; kc.height = dh * 2; k.setTransform(2, 0, 0, 2, 0, 0); motes = Array.from({length: 46}, () => ({x: Math.random() * dw, y: Math.random() * dh, s: (petals ? 7 : 2) + Math.random() * (petals ? 9 : 6), v: 4 + Math.random() * 14, p: Math.random() * 7})); }
  function burst() { for (let i = 0; i < 260; i++) conf.push({x: dw / 2, y: dh * .42, vx: (Math.random() - .5) * 700, vy: -Math.random() * 640 - 60, s: 3 + Math.random() * 7, r: Math.random() * 7, c: ['#f3d9a8','#e8b96a','#fff2d8','#c98f3e','#c81f3b'][i % 5], l: 0}); }
  function dust(dt, t, boost) {
    d.clearRect(0, 0, dw, dh);
    for (const m of motes) { m.y += (m.v + boost * m.s * .5) * dt; if (m.y > dh + 8) m.y = -8; if (m.y < -8) m.y = dh + 8; d.globalAlpha = .2 + .55 * Math.max(0, Math.sin(t * 1.3 + m.p)); if (petals) { d.globalAlpha = .75; d.save(); d.translate(m.x + Math.sin(t * .7 + m.p) * 26, m.y); d.rotate(t * .8 + m.p); d.scale(1, .45 + .55 * Math.abs(Math.sin(t + m.p))); d.drawImage(dot, -m.s / 2, -m.s / 2, m.s, m.s); d.restore(); } else d.drawImage(dot, m.x + Math.sin(t * .5 + m.p) * 12, m.y, m.s, m.s); }
    d.globalAlpha = 1;
    k.clearRect(0, 0, dw, dh);
    conf = conf.filter(c => c.l < 4 && c.y < dh + 20);
    for (const c of conf) { c.l += dt; c.vx *= 1 - 1.6 * dt; c.vy = c.vy * (1 - 1.6 * dt) + 460 * dt; c.x += (c.vx + Math.sin(c.l * 6 + c.r) * 30) * dt; c.y += c.vy * dt; k.fillStyle = c.c; const w = c.s * Math.abs(Math.cos(c.l * 7 + c.r)); k.fillRect(c.x - w / 2, c.y, w + .5, c.s); }
  }
  return {reset, rub, blow, finish, dissolve, draw, dustInit, dust, burst, get part() { return released / N; }};
})();
