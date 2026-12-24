/* Moteur de dessin isométrique (canvas 2D).
   Repère : x descend vers la droite, y descend vers la gauche, z monte. */
(function () {
  const C = Math.cos(Math.PI / 6), S = 0.5, FONT = 'Inter, "Segoe UI", system-ui, sans-serif';
  const PAL = {
    slab: '#dfcec1', coral: '#dd8768', sand: '#e3c078', grey: '#d9d2cc', green: '#8bb095', blue: '#8bacc9',
    accent: '#dc7a4c', dark: '#3b3431', ink: '#2a211d', screen: '#26211f', white: '#f4eee9', red: '#c9584a',
  };
  const memo = new Map();
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  function mix(a, b, t) {
    t = Math.max(0, Math.min(1, t));
    const key = a + b + Math.round(t * 100);
    if (memo.has(key)) return memo.get(key);
    const A = rgb(a), B = rgb(b);
    const v = '#' + A.map((c, i) => Math.round(c + (B[i] - c) * t).toString(16).padStart(2, '0')).join('');
    memo.set(key, v);
    return v;
  }
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
  const fr = (n, d = 2) => (Math.abs(n) < 0.5 * 10 ** -d ? 0 : n).toFixed(d).replace('.', ',').replace('-', '−');
  const rng = seed => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  class G {
    constructor(ctx) { this.c = ctx; this.bb = null; this.dark = true; }
    see(u, v) { const b = this.bb; if (b) { b[0] = Math.min(b[0], u); b[1] = Math.min(b[1], v); b[2] = Math.max(b[2], u); b[3] = Math.max(b[3], v); } }
    P(x, y, z = 0) { const u = (x - y) * C, v = (x + y) * S - z; this.see(u, v); return [u, v]; }
    fade(a, fn) {
      if (a < 0.01) return;
      const c = this.c, o = c.globalAlpha; c.globalAlpha = o * Math.min(1, a); fn(); c.globalAlpha = o;
    }
    path(pts, close = true) {
      const c = this.c; c.beginPath();
      pts.forEach((p, i) => { const [u, v] = this.P(...p); i ? c.lineTo(u, v) : c.moveTo(u, v); });
      if (close) c.closePath();
    }
    poly(pts, fill, stroke, w = 0.025) {
      const c = this.c; this.path(pts); c.lineJoin = 'round';
      if (fill) { c.fillStyle = fill; c.fill(); }
      if (stroke) { c.strokeStyle = stroke; c.lineWidth = w; c.stroke(); }
    }
    /* Prisme vertical : base polygonale quelconque, faces ombrées selon leur orientation */
    prism(b, z0, z1, col, o = {}) {
      const n = b.length, c = this.c, edge = o.edge || mix(col, '#1c1310', 0.72), vis = [];
      for (let i = 0; i < n; i++) { const a = b[i], q = b[(i + 1) % n], nx = q[1] - a[1], ny = a[0] - q[0]; vis.push(nx + ny > 1e-6 ? [nx, ny] : null); }
      let s = 0; for (let i = 0; i < n; i++) if (vis[i] && !vis[(i + n - 1) % n]) s = i;
      const chain = [b[s]];
      if (z1 - z0 > 0.004) {
        for (let k = 0; k < n && vis[(s + k) % n]; k++) {
          const i = (s + k) % n, a = b[i], q = b[(i + 1) % n], [nx, ny] = vis[i], L = Math.hypot(nx, ny);
          const d = clamp(0.24 + 0.13 * (nx - ny) / L * 0.8, 0.08, 0.42), f = mix(col, '#40241a', d);
          this.poly([[...a, z0], [...q, z0], [...q, z1], [...a, z1]], f, f, 0.012);
          chain.push(q);
        }
        this.poly([...chain.map(p => [...p, z0]), ...chain.slice().reverse().map(p => [...p, z1])], null, edge);
        if (n === 4) this.line([[...b[2], z0], [...b[2], z1]], edge, 0.02);
      }
      this.poly(b.map(p => [...p, z1]), col, edge);
    }
    rr(x, y, w, d, r) {
      if (!r) return [[x, y], [x + w, y], [x + w, y + d], [x, y + d]];
      const p = [], q = 5;
      [[x + w - r, y + r, -90], [x + w - r, y + d - r, 0], [x + r, y + d - r, 90], [x + r, y + r, 180]].forEach(([cx, cy, a]) => {
        for (let i = 0; i <= q; i++) { const t = (a + 90 * i / q) * Math.PI / 180; p.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); }
      });
      return p;
    }
    box(x, y, z, w, d, h, col, o = {}) {
      this.prism(this.rr(x, y, w, d, o.r || 0), z, z + h, col, o);
      const lc = o.lc || PAL.ink;
      if (o.top != null) this.txt('top', o.top, x + w / 2, y + d / 2, z + h, o.ts || Math.min(w, d) * 0.42, { c: lc, max: d * 0.86 });
      if (o.left != null) this.txt('left', o.left, x + w / 2, y + d, z + h / 2, o.ls || Math.min(h * 0.55, 0.5), { c: lc, max: w * 0.88 });
      if (o.right != null) this.txt('right', o.right, x + w, y + d / 2, z + h / 2, o.ls || Math.min(h * 0.55, 0.5), { c: lc, max: d * 0.88 });
    }
    cyl(x, y, z, r, h, col, o = {}) {
      const p = []; for (let i = 0; i < 28; i++) { const t = i / 28 * 2 * Math.PI; p.push([x + r * Math.cos(t), y + r * Math.sin(t)]); }
      this.prism(p, z, z + h, col, o);
      if (o.top != null) this.txt('top', o.top, x, y, z + h, o.ts || r * 0.8, { max: r * 1.6 });
    }
    ball(x, y, z, r, col, label, o = {}) {
      const c = this.c, [u, v] = this.P(x, y, z); this.see(u - r, v - r); this.see(u + r, v + r);
      if (o.glow) { const g = c.createRadialGradient(u, v, r * 0.8, u, v, r * 2.1); g.addColorStop(0, 'rgba(240,140,80,' + 0.55 * o.glow + ')'); g.addColorStop(1, 'rgba(240,140,80,0)'); c.fillStyle = g; c.beginPath(); c.arc(u, v, r * 2.1, 0, 7); c.fill(); }
      const g = c.createRadialGradient(u - r * 0.35, v - r * 0.45, r * 0.1, u, v, r * 1.05);
      g.addColorStop(0, mix(col, '#ffffff', 0.45)); g.addColorStop(0.55, col); g.addColorStop(1, mix(col, '#40241a', 0.34));
      c.beginPath(); c.arc(u, v, r, 0, 7); c.fillStyle = g; c.fill();
      c.lineWidth = 0.025; c.strokeStyle = mix(col, '#1c1310', 0.72); c.stroke();
      if (label != null) this.txt('up', label, x, y, z, o.ts || r * 0.78, { max: r * 1.7, c: o.lc });
    }
    line(pts, col, w = 0.05, dash, close) {
      const c = this.c; c.save(); this.path(pts, !!close); c.strokeStyle = col; c.lineWidth = w; c.lineCap = dash ? 'butt' : 'round'; c.lineJoin = 'round';
      if (dash) { c.setLineDash(dash); c.lineDashOffset = this.dashT || 0; } c.stroke(); c.restore();
    }
    along(pts, p) {
      const l = []; let T = 0;
      for (let i = 1; i < pts.length; i++) { const d = Math.hypot(...pts[i].map((v, j) => v - pts[i - 1][j])); l.push(d); T += d; }
      let d = clamp(p) * T;
      for (let i = 0; i < l.length; i++) { if (d <= l[i] || i === l.length - 1) return pts[i].map((v, j) => lerp(v, pts[i + 1][j], l[i] ? d / l[i] : 0)); d -= l[i]; }
    }
    /* Tuyau : liaison épaisse, avec un anneau qui circule si t est fourni */
    pipe(pts, o = {}) {
      const col = o.c || PAL.accent, w = o.w || 0.15; pts = pts.map(p => [p[0], p[1], p[2] || 0]);
      this.line(pts, mix(col, '#1c1310', 0.65), w + 0.05); this.line(pts, col, w); this.line(pts, mix(col, '#ffffff', 0.35), w * 0.25);
      if (o.t != null) {
        const q = this.along(pts, ((o.t * (o.v || 0.45)) % 1 + 1) % 1), [u, v] = this.P(...q), c = this.c;
        c.beginPath(); c.arc(u, v, w * 1.05, 0, 7); c.fillStyle = PAL.white; c.fill(); c.lineWidth = 0.05; c.strokeStyle = mix(col, '#1c1310', 0.45); c.stroke();
      }
    }
    txt(pl, str, x, y, z, size = 0.4, o = {}) {
      const c = this.c, [u, v] = this.P(x, y, z);
      const m = { top: [C, -S, C, S], flat: [C, S, -C, S], left: [C, S, 0, 1], right: [C, -S, 0, 1], up: [1, 0, 0, 1] }[pl];
      c.save(); c.transform(...m, u, v); c.font = (o.w || 700) + ' 20px ' + FONT; c.textAlign = o.al || 'center'; c.textBaseline = 'middle';
      const tw = c.measureText(str).width; let k = size / 20; if (o.max && tw * k > o.max) k = o.max / tw;
      if (pl === 'up') { const a = o.al === 'left' ? 0 : tw * k / 2; this.see(u - a, v - size / 2); this.see(u + (a || tw * k), v + size / 2); }
      c.scale(k, k); c.fillStyle = o.c || PAL.ink; c.fillText(str, 0, 1); c.restore();
    }
    /* Texte posé dans le vide : suit le thème */
    say(str, x, y, z, size = 0.36, o = {}) { this.txt('up', str, x, y, z, size, { c: this.dark ? '#f0e8e2' : '#3a2e28', ...o }); }
    plat(x, y, w, d, label, o = {}) {
      const h = o.h || 0.55, f = o.f || 0, c = this.c;
      this.fade(0.35, () => this.poly(this.rr(x - 0.12, y - 0.12, w + 0.4, d + 0.4, 0.4).map(p => [...p, -h - 0.12]), this.dark ? '#000000' : '#b9a394'));
      if (f > 0.01) this.fade(f, () => { this.poly(this.rr(x - 0.42, y - 0.42, w + 0.84, d + 0.84, 0.3).map(p => [...p, -h]), 'rgba(220,122,76,.10)', PAL.accent, 0.06); });
      this.prism(this.rr(x, y, w, d, 0.28), -h, 0, o.c || PAL.slab);
      this.fade(0.5, () => this.poly(this.rr(x + 0.1, y + 0.1, w - 0.2, d - 0.2, 0.22).map(p => [...p, 0]), null, '#fff6ee', 0.02));
      if (label) this.txt('left', label, x + 0.32, y + d, -h / 2 - 0.01, h * 0.62, { al: 'left', max: w - 0.6 });
      const tick = this.dark ? 'rgba(235,215,200,.28)' : 'rgba(90,60,45,.35)';
      [[x, y + d, -1], [x + w, y, 1]].forEach(([a, b, s]) => {
        const [u, v] = this.P(a, b, -h / 2); [-0.32, 0, 0.32].forEach(k => { c.beginPath(); c.moveTo(u + s * 0.16, v + k * 0.7); c.lineTo(u + s * 0.42, v + k * 1.5); c.strokeStyle = tick; c.lineWidth = 0.025; c.stroke(); }); this.see(u + s * 0.42, v);
      });
    }
    /* Étiquette flottante reliée à un point */
    tag(x, y, z, up, text, o = {}) {
      const c = this.c, s = (o.s || 0.3) * 1.12, [u, v0] = this.P(x, y, z), v = v0 - up;
      c.save(); c.font = '650 20px ' + FONT; const tw = c.measureText(text).width * s / 20, w = tw + s * 1.1, h = s * 1.75;
      this.see(u - w / 2, v - h); this.see(u + w / 2, v);
      c.strokeStyle = this.dark ? 'rgba(245,230,220,.6)' : 'rgba(70,50,40,.6)'; c.lineWidth = 0.025; c.beginPath(); c.moveTo(u, v0); c.lineTo(u, v); c.stroke();
      c.beginPath(); c.arc(u, v0, 0.055, 0, 7); c.fillStyle = PAL.accent; c.fill();
      c.beginPath(); c.roundRect(u - w / 2, v - h, w, h, h * 0.35); c.fillStyle = o.c || PAL.white; c.fill(); c.strokeStyle = PAL.ink; c.stroke();
      c.translate(u, v - h / 2); c.scale(s / 20, s / 20); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = o.lc || PAL.ink; c.fillText(text, 0, 1); c.restore();
    }
    /* Écran vertical avec graphique : r = [x0, x1, y0, y1] */
    screen(x, y, w, h, title, r, fn, o = {}) {
      const z = o.z || 0, c = this.c; this.box(x, y, z, w, 0.24, h, PAL.dark);
      const [u, v] = this.P(x, y + 0.24, z + h);
      c.save(); c.transform(C, S, 0, 1, u, v);
      c.beginPath(); c.roundRect(0.1, 0.1, w - 0.2, h - 0.2, 0.1); c.fillStyle = PAL.screen; c.fill(); c.clip();
      const T = title ? 0.55 : 0.2, X = a => 0.3 + (a - r[0]) / (r[1] - r[0]) * (w - 0.6), Y = b => h - 0.3 - (b - r[2]) / (r[3] - r[2]) * (h - 0.4 - T);
      const pl = {
        c, X, Y,
        line(f, col = PAL.accent, lw = 0.06, dash) { const p = typeof f === 'function' ? Array.from({ length: 61 }, (_, i) => { const a = r[0] + (r[1] - r[0]) * i / 60; return [a, f(a)]; }) : f; c.beginPath(); p.forEach((q, i) => i ? c.lineTo(X(q[0]), Y(q[1])) : c.moveTo(X(q[0]), Y(q[1]))); c.strokeStyle = col; c.lineWidth = lw; c.lineJoin = 'round'; c.setLineDash(dash || []); c.stroke(); c.setLineDash([]); },
        dot(a, b, col = PAL.white, q = 0.1) { c.beginPath(); c.arc(X(a), Y(b), q, 0, 7); c.fillStyle = col; c.fill(); },
        text(s, a, b, size = 0.26, col = '#cbbfb7', al = 'left') { c.save(); c.translate(X(a), Y(b)); c.scale(size / 20, size / 20); c.font = '650 20px ' + FONT; c.textAlign = al; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, 0, 0); c.restore(); },
      };
      pl.line([[r[0], clamp(0, r[2], r[3])], [r[1], clamp(0, r[2], r[3])]], '#655a54', 0.025);
      pl.line([[clamp(0, r[0], r[1]), r[2]], [clamp(0, r[0], r[1]), r[3]]], '#655a54', 0.025);
      if (title) { c.save(); c.translate(0.28, 0.36); c.scale(0.28 / 20, 0.28 / 20); c.font = '700 20px ' + FONT; c.textBaseline = 'middle'; c.fillStyle = '#efe6df'; c.fillText(title, 0, 0); c.restore(); }
      fn && fn(pl); c.restore();
    }
    /* Réseau : couches le long de x, neurones le long de y */
    net(o) {
      const r = o.r || 0.36, dx = o.dx || 2.2, dy = o.dy || 1.05, z = (o.z || 0) + r;
      const at = (l, i) => [o.x + l * dx, o.y + (i - (o.L[l] - 1) / 2) * dy, z];
      const each = fn => o.L.forEach((n, l) => { if (l) for (let i = 0; i < o.L[l - 1]; i++) for (let j = 0; j < n; j++) fn(l - 1, i, j); });
      each((l, i, j) => { const e = (o.edge && o.edge(l, i, j)) || {}; this.fade(e.a == null ? 1 : e.a, () => this.line([at(l, i), at(l + 1, j)], e.c || '#7d6a5f', e.w || 0.045)); });
      if (o.pulse != null) each((l, i, j) => { const q = o.pulse - l; if (q > 0 && q < 1) { const a = at(l, i), b = at(l + 1, j); this.dot(a.map((v, m) => lerp(v, b[m], q)), 0.085, o.pc); } });
      o.L.forEach((n, l) => { for (let i = 0; i < n; i++) { const a = o.show ? o.show(l, i) : 1; this.fade(a, () => this.ball(...at(l, i), r, (o.col && o.col(l, i)) || PAL.grey, o.val && o.val(l, i), { glow: o.glow && o.glow(l, i), ts: o.ts })); } });
      return at;
    }
    dot(p, r = 0.09, col = PAL.accent) { const [u, v] = this.P(...p), c = this.c; c.beginPath(); c.arc(u, v, r, 0, 7); c.fillStyle = col; c.fill(); c.lineWidth = 0.025; c.strokeStyle = PAL.ink; c.stroke(); }
    ring(x, y, r, col = PAL.accent, w = 0.06, dash) { const p = []; for (let i = 0; i < 40; i++) { const t = i / 40 * 2 * Math.PI; p.push([x + r * Math.cos(t), y + r * Math.sin(t), 0.01]); } this.line(p, col, w, dash, true); }
    /* Grille de cases : val(i,j) -> 0..1, i = ligne (y), j = colonne (x) */
    grid(x, y, n, m, s, val, o = {}) {
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
        const v = val(i, j); if (v == null) continue;
        const col = o.col ? o.col(v, i, j) : mix('#3b3431', '#f2dccb', v), h = o.h ? o.h(v, i, j) : 0.12;
        this.box(x + j * s, y + i * s, o.z || 0, s * 0.94, s * 0.94, Math.max(0.03, h), col, o.lab ? { top: o.lab(v, i, j), lc: o.lc ? o.lc(v) : v > 0.45 ? PAL.ink : PAL.white, ts: s * 0.42 } : {});
      }
    }
    /* Surface z = f(a,b), a,b dans [0,1] */
    surf(x, y, w, d, n, f, o = {}) {
      const Z = []; for (let i = 0; i <= n; i++) { Z.push([]); for (let j = 0; j <= n; j++) Z[i].push(f(i / n, j / n)); }
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => [x + w * a / n, y + d * b / n, Z[a][b]]);
        const m = (Z[i][j] + Z[i + 1][j + 1]) / 2, slope = clamp((Z[i][j] - Z[i + 1][j]) * 1.1 + 0.12, 0, 0.42);
        this.poly(q, mix(mix(o.lo || '#8bb095', o.hi || '#dd8768', m / (o.max || 3)), '#40241a', slope), 'rgba(50,28,20,.42)', 0.014);
      }
    }
    chip(x, y, z, s, label) {
      for (let i = 0; i < 8; i++) { const q = s * (0.1 + i * 0.105); this.box(x + q, y + s, z, s * 0.05, 0.18, 0.12, '#cfc8c2'); this.box(x + s, y + q, z, 0.18, s * 0.05, 0.12, '#cfc8c2'); }
      this.box(x, y, z + 0.08, s, s, 0.28, '#6d6662'); this.box(x + s * 0.13, y + s * 0.13, z + 0.36, s * 0.74, s * 0.74, 0.14, PAL.grey, { top: label, r: 0.1 });
    }
    db(x, y, z, r, col) { for (let i = 0; i < 3; i++) this.cyl(x, y, z + i * r * 0.62, r, r * 0.56, col || PAL.grey); }
  }

  /* Scène : boucle d'animation, transitions d'étape et cadrage automatique */
  class Stage {
    constructor(cv) {
      this.cv = cv; this.g = new G(cv.getContext('2d')); this.paused = false; this.lesson = null; this.view = null; this.last = 0;
      this.probe = new G(document.createElement('canvas').getContext('2d'));
      new ResizeObserver(() => this.size()).observe(cv.parentElement);
      const loop = now => { this.frame(now); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
    }
    size() { const b = this.cv.parentElement.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); this.w = b.width; this.h = b.height; this.d = d; this.cv.width = Math.round(b.width * d); this.cv.height = Math.round(b.height * d); if (this.lesson) this.frame(performance.now()); }
    set(lesson, step, p) {
      const fresh = lesson !== this.lesson;
      if (fresh) { this.lesson = lesson; this.box = null; this.view = null; this.mem = {}; this.k = []; this.f = []; for (let i = 0; i <= lesson.steps.length + 1; i++) { this.k[i] = i < step ? 1 : 0; this.f[i] = 0; } this.T = 0; }
      this.step = step; this.p = p; this.t = 0; this.box = null; this.aim();
    }
    state(settled, t) {
      const n = this.lesson.steps.length + 2, st = this.step;
      return { step: st, t, T: this.T || 0, p: this.p, k: settled ? Array.from({ length: n }, (_, i) => +(st >= i)) : this.k.map(ease), f: settled ? Array.from({ length: n }, (_, i) => +(st === i)) : this.f.map(ease), memo: (key, fn) => key in this.mem ? this.mem[key] : (this.mem[key] = fn()) };
    }
    aim() {
      const g = this.probe, b = this.box || [1e9, 1e9, -1e9, -1e9]; g.bb = b;
      [0, 1.7, 4.1, 7.3, 12].forEach(t => this.lesson.scene(g, this.state(true, t))); this.box = b;
    }
    frame(now) {
      const dt = clamp((now - this.last) / 1000 || 0, 0, 0.05); this.last = now;
      if (!this.lesson || !this.w || !this.box) return;
      if (!this.paused) { this.t += dt; this.T += dt; }
      this.k.forEach((v, i) => { this.k[i] = clamp(v + (this.step >= i ? dt : -dt) * 1.7); this.f[i] = clamp(this.f[i] + (this.step === i ? dt : -dt) * 1.9); });
      const g = this.g, c = g.c, b = this.box, cam = this.lesson.steps[this.step - 1].cam;
      let s = Math.min(this.w * 0.94 / (b[2] - b[0]), this.h * 0.92 / (b[3] - b[1]), 92), u = (b[0] + b[2]) / 2, v = (b[1] + b[3]) / 2;
      if (cam) { u = (cam[0] - cam[1]) * C; v = (cam[0] + cam[1]) * S; s *= cam[2]; }
      if (!this.view) this.view = { s: s * 0.9, u, v };
      const q = 1 - Math.exp(-dt * 4.5), V = this.view; V.s += (s - V.s) * q; V.u += (u - V.u) * q; V.v += (v - V.v) * q;
      c.setTransform(this.d, 0, 0, this.d, 0, 0); c.clearRect(0, 0, this.w, this.h); c.globalAlpha = 1;
      c.translate(this.w / 2, this.h / 2); c.scale(V.s, V.s); c.translate(-V.u, -V.v);
      g.dark = document.documentElement.dataset.theme !== 'light'; g.dashT = -this.T * 0.5;
      this.floor(g, V); this.lesson.scene(g, this.state(false, this.t));
    }
    floor(g, V) {
      const c = g.c, R = Math.max(this.w, this.h) / V.s * 0.55, gr = c.createRadialGradient(V.u, V.v, 0, V.u, V.v, R), a = g.dark ? '235,215,200' : '110,75,55';
      gr.addColorStop(0, `rgba(${a},.075)`); gr.addColorStop(1, `rgba(${a},0)`); c.strokeStyle = gr; c.lineWidth = 0.02;
      const cx = Math.round((V.u / C + V.v / S) / 2), cy = Math.round((V.v / S - V.u / C) / 2), n = 16;
      c.beginPath(); for (let i = -n; i <= n; i++) { c.moveTo(...g.P(cx + i, cy - n, -0.7)); c.lineTo(...g.P(cx + i, cy + n, -0.7)); c.moveTo(...g.P(cx - n, cy + i, -0.7)); c.lineTo(...g.P(cx + n, cy + i, -0.7)); } c.stroke();
    }
  }
  window.ISO = { G, Stage, PAL, mix, clamp, lerp, ease, fr, rng };
})();
