/* Petit vocabulaire pour écrire les leçons */
(function () {
  const icon = (p, a = '') => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true" ${a}>${p}</svg>`;
  const chapters = [], lessons = [];
  window.IA = {
    icon, chapters, lessons,
    CH(id, name, ic) { chapters.push({ id, name, ic, lessons: [] }); },
    L(id, title, sub, learn, steps, scene, quiz) {
      const ch = chapters[chapters.length - 1], l = { id, title, sub, learn, steps, scene, quiz, ch, i: lessons.length };
      l.def = {}; steps.forEach(s => (s.ctl || []).forEach(c => { if (!(c.id in l.def)) l.def[c.id] = c.v; }));
      lessons.push(l); ch.lessons.push(l);
    },
    S: (name, kind, h, html, o = {}) => ({ name, kind, h, html, ...o }),
    p: s => `<p>${s}</p>`,
    fx: s => `<code class="fx">${s}</code>`,
    note: s => `<aside class="note">${icon('<path d="M12 3l1.9 5.6L19.5 10.500l-5.600 1.900L12 18l-1.900-5.600L4.500 10.500l5.600-1.900z"/>')}<div><b>À savoir.</b> ${s}</div></aside>`,
    tip: s => `<aside class="note tip">${icon('<path d="M9 18h6M10 21h4M8.500 14.500a6 6 0 1 1 7 0c-.6.5-.9 1.200-1 2h-5c-.1-.8-.4-1.500-1-2z"/>')}<div><b>Astuce.</b> ${s}</div></aside>`,
    li: (...a) => `<ol class="li">${a.map(x => `<li><span>${x}</span></li>`).join('')}</ol>`,
    tb: (h, ...r) => `<table><tr>${h.map(x => `<th>${x}</th>`).join('')}</tr>${r.map(q => `<tr>${q.map((x, i) => `<td>${i ? x : `<b>${x}</b>`}</td>`).join('')}</tr>`).join('')}</table>`,
    stat: (n, s) => `<div class="stat"><b>${n}</b><span>${s}</span></div>`,
    sl: (id, l, min, max, st, v, d = 2) => ({ id, l, min, max, st, v, d }),
    seg: (id, l, opts, v = 0) => ({ id, l, opts, v }),
  };
})();
