/* Bac à sable : un vrai petit réseau entraîné dans le navigateur (tanh, sortie sigmoïde, entropie croisée) */
(function () {
  const { PAL, mix, rng, fr } = ISO;
  class MLP {
    constructor(sz, act) { this.sz = sz; this.act = act; this.W = []; this.B = []; for (let l = 1; l < sz.length; l++) { const s = Math.sqrt((act === 'relu' ? 2 : 1) / sz[l - 1]); this.W.push(Array.from({ length: sz[l] }, () => Array.from({ length: sz[l - 1] }, () => Math.sqrt(-2 * Math.log(Math.random() + 1e-9)) * Math.cos(6.2832 * Math.random()) * s))); this.B.push(Array(sz[l]).fill(0)); } }
    f(z) { return this.act === 'relu' ? Math.max(0, z) : this.act === 'lin' ? z : Math.tanh(z); }
    df(a) { return this.act === 'relu' ? +(a > 0) : this.act === 'lin' ? 1 : 1 - a * a; }
    run(x) { const A = [x]; this.W.forEach((W, l) => A.push(W.map((w, j) => { let z = this.B[l][j]; for (let i = 0; i < w.length; i++) z += w[i] * A[l][i]; return l === this.W.length - 1 ? 1 / (1 + Math.exp(-z)) : this.f(z); }))); return A; }
    train(D, lr) {
      const gW = this.W.map(W => W.map(w => w.map(() => 0))), gB = this.B.map(b => b.map(() => 0));
      D.forEach(([x, y, c]) => { const A = this.run([x, y]); let d = [A[A.length - 1][0] - c]; for (let l = this.W.length - 1; l >= 0; l--) { const W = this.W[l], nd = Array(this.sz[l]).fill(0); d.forEach((e, j) => { gB[l][j] += e; for (let i = 0; i < W[j].length; i++) { gW[l][j][i] += e * A[l][i]; nd[i] += e * W[j][i]; } }); d = nd.map((v, i) => l ? v * this.df(A[l][i]) : 0); } });
      const k = lr / D.length; this.W.forEach((W, l) => W.forEach((w, j) => { this.B[l][j] -= k * gB[l][j]; w.forEach((_, i) => { w[i] -= k * gW[l][j][i]; }); }));
    }
    loss(D) { return D.reduce((s, [x, y, c]) => { const p = Math.min(1 - 1e-7, Math.max(1e-7, this.run([x, y]).pop()[0])); return s - Math.log(c ? p : 1 - p); }, 0) / D.length; }
    acc(D) { return D.filter(([x, y, c]) => +(this.run([x, y]).pop()[0] > 0.5) === c).length / D.length; }
  }
  const data = k => { const r = rng(12 + k), g = () => (r() + r() + r() - 1.5) * 0.9, D = []; for (let i = 0; i < 160; i++) { const c = i % 2; let x, y; if (k === 0) { x = (c ? 0.45 : -0.45) + g() * 0.42; y = (c ? 0.4 : -0.4) + g() * 0.42; } else if (k === 1) { const a = r() * 6.283, d = c ? r() * 0.4 : 0.65 + r() * 0.28; x = d * Math.cos(a); y = d * Math.sin(a); } else if (k === 2) { x = (r() * 0.85 + 0.08) * (r() > 0.5 ? 1 : -1); y = (r() * 0.85 + 0.08) * (x > 0 === !!c ? 1 : -1); } else { const u = (i >> 1) / 80, a = u * 7.6 + c * Math.PI, d = 0.1 + u * 0.82; x = d * Math.cos(a) + g() * 0.03; y = d * Math.sin(a) + g() * 0.03; } D.push([x, y, c]); } return D; };
  IA.MLP = MLP; IA.sandboxData = data;
  IA.sandbox = root => {
    const o = { d: 1, l: 2, n: 5, a: 'tanh', lr: 0.3 }; let D, net, run = false, ep = 0, H = [], raf = 0;
    root.innerHTML = `<div><h1>Bac à sable</h1><p class="lead">Un vrai réseau de neurones s’entraîne ici, dans votre navigateur. Choisissez les données, sa forme, puis lancez l’apprentissage.</p><div class="lab">
      <section class="card"><div class="ctl">
        <fieldset><legend>Données</legend><div class="seg" data-o="d">${['Deux nuages', 'Cercle', 'Damier', 'Spirale'].map((n, i) => `<button type="button" data-v="${i}">${n}</button>`).join('')}</div></fieldset>
        <fieldset><legend>Activation</legend><div class="seg" data-o="a"><button type="button" data-v="tanh">Tanh</button><button type="button" data-v="relu">ReLU</button><button type="button" data-v="lin">Aucune</button></div></fieldset>
        <label><span>Couches cachées <output></output></span><input type="range" data-o="l" min="0" max="4" step="1"></label>
        <label><span>Neurones par couche <output></output></span><input type="range" data-o="n" min="1" max="8" step="1"></label>
        <label><span>Taux d’apprentissage <output></output></span><input type="range" data-o="lr" min="0.01" max="3" step="0.01"></label></div>
        <div class="lab__run"><button class="btn go" data-run type="button">Entraîner</button><button class="btn" data-reset type="button">Recommencer</button></div></section>
      <section class="card"><h3>Ce que le réseau a compris</h3><canvas data-map width="560" height="560" role="img" aria-label="Carte des prédictions du réseau et points de données"></canvas></section>
      <section class="card"><h3>Mesures</h3><div class="kv"><span>Époque</span><b data-ep></b></div><div class="kv"><span>Perte</span><b data-lo></b></div><div class="kv"><span>Bonnes réponses</span><b data-ac></b></div><canvas data-curve width="520" height="220" role="img" aria-label="Courbe de perte"></canvas>
        <h3 style="margin-top:18px">Le réseau</h3><canvas data-net width="520" height="330" role="img" aria-label="Schéma du réseau et de ses poids"></canvas>
        <aside class="note tip" style="margin-top:14px"><div><b>À essayer.</b> Le cercle avec « Aucune » activation : impossible, même avec quatre couches. Passez à Tanh.</div></aside></section></div></div>`;
    const $ = q => root.querySelector(q), map = $('[data-map]'), off = document.createElement('canvas'); off.width = off.height = 56;
    const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
    const reset = () => { net = new MLP([2, ...Array(o.l).fill(o.n), 1], o.a); ep = 0; H = [net.loss(D)]; draw(); };
    const ui = () => { root.querySelectorAll('.seg button').forEach(b => b.setAttribute('aria-pressed', String(o[b.parentNode.dataset.o]) === b.dataset.v)); root.querySelectorAll('input').forEach(i => { i.value = o[i.dataset.o]; i.parentNode.querySelector('output').textContent = i.dataset.o === 'lr' ? fr(o.lr, 2) : o[i.dataset.o]; }); $('[data-run]').textContent = run ? 'Pause' : 'Entraîner'; };
    const draw = () => {
      const x = off.getContext('2d'), im = x.createImageData(56, 56), A = [139, 172, 201], M = [244, 238, 233], B = [221, 135, 104];
      for (let i = 0; i < 56; i++) for (let j = 0; j < 56; j++) { const p = net.run([(j + 0.5) / 28 - 1, 1 - (i + 0.5) / 28]).pop()[0], k = (i * 56 + j) * 4, c = p < 0.5 ? [A, M, p * 2] : [M, B, p * 2 - 1]; for (let q = 0; q < 3; q++) im.data[k + q] = c[0][q] + (c[1][q] - c[0][q]) * c[2]; im.data[k + 3] = 255; }
      x.putImageData(im, 0, 0); const c = map.getContext('2d'); c.imageSmoothingEnabled = true; c.drawImage(off, 0, 0, 560, 560);
      D.forEach(([a, b, k]) => { c.beginPath(); c.arc((a + 1) * 280, (1 - b) * 280, 7, 0, 7); c.fillStyle = k ? '#c8582f' : '#3f6f99'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fffaf5'; c.stroke(); });
      $('[data-ep]').textContent = ep; $('[data-lo]').textContent = isFinite(H[H.length - 1]) ? fr(H[H.length - 1], 3) : 'a divergé'; $('[data-ac]').textContent = Math.round(net.acc(D) * 100) + ' %';
      const v = $('[data-curve]').getContext('2d'); v.clearRect(0, 0, 520, 220); v.strokeStyle = css('--accent'); v.lineWidth = 4; v.beginPath(); const mx = Math.max(0.8, ...H.filter(isFinite)); H.forEach((h, i) => v.lineTo(6 + i / Math.max(60, H.length - 1) * 508, 210 - h / mx * 196)); v.stroke();
      const n = $('[data-net]').getContext('2d'), P = (l, i) => [40 + l * 440 / (net.sz.length - 1), 165 + (i - (net.sz[l] - 1) / 2) * 39]; n.clearRect(0, 0, 520, 330);
      net.W.forEach((W, l) => W.forEach((w, j) => w.forEach((q, i) => { n.beginPath(); n.moveTo(...P(l, i)); n.lineTo(...P(l + 1, j)); n.strokeStyle = q > 0 ? PAL.coral : PAL.blue; n.lineWidth = Math.min(8, 0.6 + Math.abs(q) * 2); n.globalAlpha = 0.75; n.stroke(); }))); n.globalAlpha = 1;
      net.sz.forEach((z, l) => { for (let i = 0; i < z; i++) { n.beginPath(); n.arc(...P(l, i), 13, 0, 7); n.fillStyle = l === 0 ? PAL.sand : l === net.sz.length - 1 ? PAL.green : PAL.grey; n.fill(); n.lineWidth = 2; n.strokeStyle = PAL.ink; n.stroke(); } });
    };
    const loop = () => { if (!run) return; for (let i = 0; i < 12; i++) { net.train(D, o.lr); ep++; } H.push(net.loss(D)); if (H.length > 400) H = H.filter((_, i) => i % 2 === 0); draw(); raf = requestAnimationFrame(loop); };
    root.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.v) { const k = b.parentNode.dataset.o; o[k] = k === 'a' ? b.dataset.v : +b.dataset.v; if (k === 'd') D = data(o.d); reset(); } if ('run' in b.dataset) { run = !run; if (run) loop(); } if ('reset' in b.dataset) { run = false; reset(); } ui(); };
    root.oninput = e => { const k = e.target.dataset.o; o[k] = +e.target.value; if (k !== 'lr') reset(); ui(); };
    D = data(o.d); reset(); ui();
    return () => { run = false; cancelAnimationFrame(raf); root.onclick = root.oninput = null; };
  };
})();
