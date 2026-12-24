/* Navigation, panneau d’étape, progression, recherche */
(function () {
  const { icon, chapters, lessons } = IA, { fr } = ISO, app = document.getElementById('app');
  const I = { book: '<path d="M12 6v14M12 6a5 5 0 0 0-4-2H3v14h5a5 5 0 0 1 4 2 5 5 0 0 1 4-2h5V4h-5a5 5 0 0 0-4 2z"/>', play: '<path d="M7 4l12 8-12 8z"/>', pause: '<path d="M8 5v14M16 5v14"/>', quiz: '<path d="M8 4c-3 0-1 7-4 8 3 1 1 8 4 8M16 4c3 0 1 7 4 8-3 1-1 8-4 8"/>', ref: '<path d="M12 3l9 4.500-9 4.500-9-4.500zM3 12l9 4.500 9-4.500M3 16.500L12 21l9-4.500"/>', search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-5-5"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.400 1.400M17.600 17.600L19 19M5 19l1.400-1.400M17.600 6.400L19 5"/>', moon: '<path d="M20 14A8 8 0 1 1 10 4a6.500 6.500 0 0 0 10 10z"/>', menu: '<path d="M4 6h16M4 12h16M4 18h16"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', chev: '<path d="M9 5l7 7-7 7"/>', left: '<path d="M15 5l-7 7 7 7"/>', target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>' };
  const KIND = { C: 'Concept', F: 'Fonctionnement', T: 'Compromis', E: 'Exemple', M: 'À vous de jouer', R: 'Récapitulatif' };
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('iav-' + k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('iav-' + k, JSON.stringify(v)); } catch (e) { /* stockage indisponible */ } } };
  const done = new Set(store.get('done', [])), answers = store.get('quiz', {});
  const url = (l, n = 1) => `#/${l.id}/${n}`;
  app.innerHTML = `<header class="head">
    <button class="btn menu" type="button" data-menu aria-label="Ouvrir le sommaire">${icon(I.menu)}</button>
    <a class="brand" href="${url(lessons[0])}" aria-label="Primer, accueil"><img src="favicon.svg" alt=""><span><b>Primer</b><small>Les réseaux de neurones, pas à pas</small></span></a>
    <nav class="nav" aria-label="Sections">${[['cours', 'Tutoriels', I.book], ['bac-a-sable', 'Bac à sable', I.play], ['exercices', 'Exercices', I.quiz], ['reference', 'Référence', I.ref]].map(([k, n, i]) => `<a href="#/${k}" data-nav="${k}" aria-label="${n}">${icon(i)}<span>${n}</span></a>`).join('')}</nav>
    <button class="btn search" type="button" data-search aria-label="Rechercher un sujet">${icon(I.search)}<span>Rechercher…</span><kbd>Ctrl K</kbd></button>
    <button class="btn" type="button" data-theme-btn></button></header><main id="main"></main>
    <dialog aria-label="Recherche"><input type="search" placeholder="Rechercher un sujet…" aria-label="Rechercher un sujet"><ul></ul></dialog>`;
  const main = document.getElementById('main'), $ = (q, r = app) => r.querySelector(q);
  let stage = null, cur = null, step = 1, params = {}, openCh = null, leave = null, last = null;

  const sidebar = () => `<div class="side__top">${icon(I.book)}Cours<span>${lessons.length} leçons</span><button class="btn" type="button" data-close aria-label="Fermer le sommaire">${icon(I.x)}</button></div>
    <nav class="toc" aria-label="Sommaire">${chapters.map((c, i) => `<section class="ch ${c === cur.ch ? 'act' : ''} ${c === openCh ? 'open' : ''}"><button type="button" data-ch="${i}" aria-expanded="${c === openCh}">${icon(I.chev, 'data-c').replace('class="i"', 'class="i chev"')}${icon(c.ic)}<span class="n">${String(i + 1).padStart(2, '0')}. ${c.name}</span><small>${c.lessons.filter(l => done.has(l.id)).length}/${c.lessons.length}</small></button>
      <ul>${c.lessons.map(l => `<li><a href="${url(l)}" class="${l === cur ? 'on' : ''} ${done.has(l.id) ? 'done' : ''}" ${l === cur ? 'aria-current="page"' : ''}><span class="dot"></span>${l.title}</a></li>`).join('')}</ul></section>`).join('')}</nav>
    <div class="prog" role="status">Progression<i style="--p:${done.size / lessons.length * 100}%"></i><span>${done.size} / ${lessons.length}</span></div>`;
  const controls = c => `<div class="ctl">${c.map(x => x.opts ? `<fieldset><legend>${x.l}</legend><div class="seg">${x.opts.map((o, i) => `<button type="button" data-p="${x.id}" data-v="${i}" aria-pressed="${params[x.id] === i}">${o}</button>`).join('')}</div></fieldset>` : `<label><span>${x.l}<output>${fr(params[x.id], x.d)}</output></span><input type="range" data-p="${x.id}" data-d="${x.d}" min="${x.min}" max="${x.max}" step="${x.st}" value="${params[x.id]}"></label>`).join('')}</div>`;

  function shell() {
    main.className = 'work';
    main.innerHTML = `<aside class="side" aria-label="Cours"></aside><div class="scrim" data-close></div>
      <section class="lesson"><div class="lesson__top"></div><div class="stage"><canvas role="img"></canvas><button class="btn pause" type="button" data-pause></button></div></section>
      <aside class="rail" aria-label="Étape"><section class="card step" aria-live="polite" tabindex="0"></section><section class="card learn"></section></aside><footer class="bar"></footer>`;
    const paused = stage ? stage.paused : matchMedia('(prefers-reduced-motion: reduce)').matches;
    stage = new ISO.Stage($('.stage canvas')); stage.paused = paused; stage.size(); pauseUI();
  }
  const pauseUI = () => { const b = $('[data-pause]'); if (b) { b.innerHTML = icon(stage.paused ? I.play : I.pause) + (stage.paused ? 'Lire' : 'Pause') + ' <kbd>Espace</kbd>'; b.classList.toggle('on', stage.paused); } };
  function lesson(l, n) {
    if (!$('.stage')) shell();
    const fresh = l !== cur || !$('.lesson h1'); cur = l; step = n; params = { ...l.def }; if (fresh) openCh = l.ch;
    const s = l.steps[n - 1], N = l.steps.length, nx = lessons[l.i + 1], K = l.learn.length;
    if (n === N && !done.has(l.id)) { done.add(l.id); store.set('done', [...done]); }
    store.set('last', url(l, n)); document.title = l.title + ' · Primer';
    const y = $('.toc') ? $('.toc').scrollTop : 0; $('.side').innerHTML = sidebar(); $('.toc').scrollTop = y; if (fresh) { const a = $('.toc a.on'), tc = $('.toc'); const r = a.getBoundingClientRect(), q = tc.getBoundingClientRect(); if (r.bottom > q.bottom || r.top < q.top) tc.scrollTop += r.top - q.top - q.height / 2; }
    if (fresh) $('.lesson__top').innerHTML = `<div class="enter"><h1>${l.title}</h1><p>${l.sub}</p></div><nav class="crumb" aria-label="Fil d’Ariane"><ul><li><a href="${url(lessons[0])}">${icon(I.book)}Tutoriels</a></li><li><span>${icon(l.ch.ic)}${l.ch.name}</span></li></ul></nav>`;
    $('.step').innerHTML = `<div class="step__h"><span>Étape ${n} sur ${N}</span><span class="kind ${s.kind}">${KIND[s.kind]}</span></div><div class="enter"><h2>${s.h}</h2>${s.html}${s.ctl ? controls(s.ctl) : ''}${n === N && nx ? `<a class="next" href="${url(nx)}"><span><small>Leçon suivante</small>${nx.title}</span>${icon(I.chev)}</a>` : ''}</div>`; $('.step').scrollTop = 0;
    const d = Math.max(1, Math.floor(n / N * K + 1e-9)); $('.learn').innerHTML = `<h3>${icon(I.target)}Vous apprendrez<span>${d}/${K}</span></h3><ul>${l.learn.map((x, i) => `<li class="${i < d ? 'done' : i === d ? 'cur' : ''}"><span class="dot"></span>${x}</li>`).join('')}</ul>`;
    $('.bar').innerHTML = `<div class="bar__m"><small>Leçon ${l.i + 1} sur ${lessons.length}</small><b>${l.title}</b></div><nav class="steps" aria-label="Étapes">${l.steps.map((q, i) => `<a href="${url(l, i + 1)}" class="${i + 1 === n ? 'on' : i + 1 < n ? 'past' : ''}" aria-label="Étape ${i + 1} : ${q.name}" title="${q.name}" ${i + 1 === n ? 'aria-current="step"' : ''}>${i + 1}${i + 1 === n ? `<span>${q.name}</span>` : ''}</a>`).join('')}</nav>
      <div class="bar__n"><button class="btn prev" type="button" data-go="-1" aria-label="Précédent" ${l.i === 0 && n === 1 ? 'disabled' : ''}>${icon(I.left)}<span>Précédent</span></button><button class="btn go" type="button" data-go="1">${n < N ? 'Suivant' : nx ? 'Leçon suivante' : 'Exercices'}${icon(I.chev)}</button></div>`;
    { const st = $('.steps'), on = $('.steps a.on'); st.scrollLeft = on.offsetLeft - st.offsetLeft - st.clientWidth / 2 + on.offsetWidth / 2; }
    $('.stage canvas').setAttribute('aria-label', `Scène animée. ${l.title}, étape ${n} : ${s.h}`);
    stage.set(l, n, params); if (fresh && innerWidth <= 820) scrollTo(0, 0);
  }
  const go = d => { if (!$('.stage')) return; const n = step + d; if (n >= 1 && n <= cur.steps.length) location.hash = url(cur, n); else if (n < 1 && cur.i) { const p = lessons[cur.i - 1]; location.hash = url(p, p.steps.length); } else if (n > 1) location.hash = lessons[cur.i + 1] ? url(lessons[cur.i + 1]) : '#/exercices'; };

  function page(html) { main.className = 'work wide'; main.innerHTML = `<div class="page">${html}</div>`; return $('.page'); }
  function quiz() {
    const card = l => { const a = answers[l.id], z = l.quiz, on = a != null; return `<section class="card" data-q="${l.i}"><p>${z.q}</p><div class="o">${z.a.map((x, i) => `<button type="button" data-a="${i}" ${on ? 'disabled' : ''} class="${on && i === z.ok ? 'ok' : on && i === a ? 'ko' : ''}">${x}</button>`).join('')}</div>${on ? `<div class="why" role="status"><b>${a === z.ok ? 'Exact.' : 'Pas tout à fait.'}</b> ${z.why} <a href="${url(l)}">Revoir la leçon</a></div>` : ''}</section>`; };
    const score = () => { const k = Object.keys(answers).filter(i => lessons.some(l => l.id === i)); const n = k.filter(i => lessons.find(l => l.id === i).quiz.ok === answers[i]).length; return !k.length ? `${lessons.length} questions` : `${n} ${n > 1 ? 'bonnes réponses' : 'bonne réponse'} sur ${k.length} · ${lessons.length} questions`; };
    const r = page(`<div><h1>Exercices</h1><p class="lead">Une question par leçon. <span data-score>${score()}</span>. <button type="button" class="btn" data-clear style="height:32px;font-size:13.5px;margin-left:6px">Tout recommencer</button></p><div class="qz">${chapters.map((c, i) => `<h2>${i + 1}. ${c.name}</h2>${c.lessons.map(card).join('')}`).join('')}</div></div>`);
    r.onclick = e => { const b = e.target.closest('button'); if (!b) return; if ('clear' in b.dataset) { Object.keys(answers).forEach(k => delete answers[k]); store.set('quiz', answers); quiz(); return; } const q = b.closest('[data-q]'), l = lessons[q.dataset.q]; answers[l.id] = +b.dataset.a; store.set('quiz', answers); q.outerHTML = card(l); $('[data-score]').textContent = score(); };
  }
  function reference() { page(`<div><h1>Référence</h1><p class="lead">Les mots du cours, en une phrase chacun.</p><div class="gl">${IA.glossary.map(([n, d, id]) => { const l = lessons.find(x => x.id === id); return `<div><b>${n}</b>${d}<br><a href="${url(l)}">${l.title}</a></div>`; }).join('')}</div><p class="credit">Forme du cours inspirée de <a href="https://os-visualized.vercel.app/" rel="noopener" target="_blank">OS Visualized</a>, de Dilum Sanjaya. Police Inter, licence OFL.</p></div>`); }

  function route() {
    const [a, b] = location.hash.replace(/^#\/?/, '').split('/'); drawer(false);
    if (leave) { leave(); leave = null; }
    const nav = ['bac-a-sable', 'exercices', 'reference'].includes(a) ? a : 'cours';
    app.querySelectorAll('[data-nav]').forEach(n => { n.classList.toggle('on', n.dataset.nav === nav); n.dataset.nav === nav ? n.setAttribute('aria-current', 'page') : n.removeAttribute('aria-current'); });
    if (nav !== 'cours') { if (stage) { last = stage.paused; stage.lesson = null; } document.title = { 'bac-a-sable': 'Bac à sable', exercices: 'Exercices', reference: 'Référence' }[a] + ' · Primer'; if (a === 'exercices') quiz(); else if (a === 'reference') reference(); else leave = IA.sandbox(page('')); return; }
    const l = lessons.find(x => x.id === a);
    if (!l) { history.replaceState(null, '', a === 'cours' ? store.get('last', url(lessons[0])) : url(lessons[0])); const [c, d] = location.hash.slice(2).split('/'), m = lessons.find(x => x.id === c) || lessons[0]; return lesson(m, Math.min(m.steps.length, Math.max(1, +d || 1))); }
    lesson(l, Math.min(l.steps.length, Math.max(1, Math.floor(+b) || 1)));
  }
  const drawer = on => main.classList.toggle('drawer', on);

  const dlg = $('dialog'), inp = $('dialog input'), ul = $('dialog ul'), norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/’/g, "'");
  const find = () => { const q = norm(inp.value.trim()), R = lessons.filter(l => !q || norm([l.title, l.sub, l.ch.name, ...l.learn, ...l.steps.map(s => s.h), ...IA.glossary.filter(g => g[2] === l.id).map(g => g[0])].join(' ')).includes(q)); ul.innerHTML = R.map((l, i) => `<li><a href="${url(l)}" class="${i ? '' : 'sel'}">${l.title}<small>${l.ch.name}</small></a></li>`).join('') || '<li class="none">Aucun sujet trouvé. Essayez un mot plus court.</li>'; };
  const openS = () => { inp.value = ''; find(); if (!dlg.open) dlg.showModal(); inp.focus(); };
  inp.addEventListener('input', find);
  dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('a')) dlg.close(); });
  dlg.addEventListener('keydown', e => { const A = [...ul.querySelectorAll('a')], i = A.findIndex(a => a.classList.contains('sel')); if (e.key === 'Enter' && A[i]) { e.preventDefault(); location.hash = A[i].hash; dlg.close(); } if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const j = Math.max(0, Math.min(A.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1))); A.forEach((a, k) => a.classList.toggle('sel', k === j)); A[j] && A[j].scrollIntoView({ block: 'nearest' }); } });

  const themeUI = () => { const d = document.documentElement.dataset.theme !== 'light', b = $('[data-theme-btn]'); b.innerHTML = icon(d ? I.sun : I.moon); b.setAttribute('aria-label', d ? 'Passer au thème clair' : 'Passer au thème sombre'); };
  app.addEventListener('click', e => {
    const b = e.target.closest('button,[data-close]'); if (!b) return; const d = b.dataset;
    if ('menu' in d) drawer(true); if ('close' in d) drawer(false); if ('search' in d) openS(); if (d.go) go(+d.go);
    if ('pause' in d) { stage.paused = !stage.paused; pauseUI(); }
    if ('themeBtn' in d) { const t = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light'; document.documentElement.dataset.theme = t; try { localStorage.setItem('iav-theme', t); } catch (x) { /* rien */ } themeUI(); }
    if (d.ch) { const c = chapters[d.ch]; openCh = openCh === c ? null : c; $('.side').innerHTML = sidebar(); $(`[data-ch="${d.ch}"]`).focus(); }
    if (d.p) { params[d.p] = +d.v; b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); stage.aim(); }
  });
  app.addEventListener('input', e => { const d = e.target.dataset; if (!d.p) return; params[d.p] = +e.target.value; e.target.parentNode.querySelector('output').textContent = fr(+e.target.value, +d.d); stage.aim(); });
  addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openS(); return; }
    if (dlg.open || /INPUT|TEXTAREA/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Escape') drawer(false); if (!$('.stage')) return;
    if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1);
    if (e.key === ' ' && !e.target.closest('button,a')) { e.preventDefault(); stage.paused = !stage.paused; pauseUI(); }
  });
  addEventListener('hashchange', route); themeUI(); route();
})();
