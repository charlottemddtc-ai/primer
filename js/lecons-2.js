/* Chapitres 4 à 6 : entraînement, supervisé, non supervisé */
(function () {
  const { CH, L, S, p, fx, note, tip, li, tb, stat, sl, seg, sig, relu, sgn } = IA, { PAL, mix, clamp, lerp, ease, fr, rng } = ISO;
  const byDepth = a => a.slice().sort((u, v) => u[0] + u[1] - v[0] - v[1]);
  const gauss = r => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(6.2832 * r());

  CH('entrainement', 'L’entraînement', '<path d="M3 7l6 6 4-4 8 8"/><path d="M21 11v6h-6"/>');

  const R = rng(11), PTS = Array.from({ length: 8 }, (_, i) => { const x = 0.6 + i * 0.82; return [x, 0.7 + 0.55 * x + (R() - 0.5) * 1.5]; });
  const mse = (a, b = 0.7) => PTS.reduce((s, [x, y]) => s + (a * x + b - y) ** 2, 0) / PTS.length;
  L('fonction-de-perte', 'La fonction de perte', 'Avant de corriger un modèle, il faut mesurer à quel point il se trompe. Avec un seul nombre.',
    ['Mesurer une erreur', 'L’erreur quadratique moyenne', 'L’entropie croisée', 'L’objectif de l’entraînement'], [
      S('L’erreur', 'C', 'L’écart entre réponse et vérité', p('La droite est la prédiction du modèle, les billes sont les vraies valeurs. Chaque tige verticale est une <b>erreur</b> : la distance entre les deux.') + p('La <b>fonction de perte</b> (loss) résume toutes ces erreurs en un seul nombre. Plus il est petit, mieux c’est.')),
      S('Au carré', 'F', 'L’erreur quadratique moyenne', p('Pour prédire un nombre, on met chaque erreur au carré, puis on fait la moyenne. C’est la <b>MSE</b>.') + fx('perte = moyenne( (ŷ − y)² )') + p('Le carré supprime le signe et punit fort les grosses erreurs : une erreur deux fois plus grande coûte quatre fois plus.')),
      S('À vous', 'M', 'Faites baisser la perte', p('Tournez la droite jusqu’à trouver la perte la plus basse. Vous faites à la main ce que l’entraînement fera tout seul.'), { ctl: [sl('a', 'Pente', -0.4, 1.4, 0.02, 0.1, 2)] }),
      S('Catégories', 'F', 'Pour les catégories : l’entropie croisée', p('Quand le modèle donne des probabilités, on regarde celle qu’il accorde à la bonne réponse.') + fx('perte = −ln( p(bonne réponse) )') + tb(['p', 'Perte'], ['0,9', '0,11'], ['0,5', '0,69'], ['0,01', '4,61']) + p('Se tromper avec assurance coûte très cher.')),
      S('Bilan', 'R', 'Ce qu’il faut retenir', li('La perte mesure l’erreur en un seul nombre', 'MSE pour un nombre, entropie croisée pour une catégorie', '<b>Entraîner</b>, c’est chercher les poids qui rendent la perte la plus petite possible')),
    ], (g, s) => {
      const { k, f, t, step, p: q } = s, a = step === 3 ? q.a : 0.1 + 0.04 * Math.sin(t), b = 0.7, X = x => -4.4 + x, H = v => Math.max(0, v * 0.62);
      g.plat(-4.6, -1.6, 7.8, 3.2, 'Prédictions et vérité', { f: Math.max(f[1], f[3]) });
      PTS.forEach(([x, y]) => { const h = H(a * x + b), e = Math.abs(a * x + b - y); g.fade(f[2] * 0.9, () => g.box(X(x) - 0.2, 0.75, 0, 0.42, 0.42, e * e * 0.42 + 0.03, PAL.red)); g.line([[X(x), 0, 0], [X(x), 0, Math.min(h, H(y))]], 'rgba(60,40,32,.35)', 0.03); });
      g.poly([[X(0.2), 0, H(0.2 * a + b)], [X(6.8), 0, H(6.8 * a + b)], [X(6.8), 0, 0], [X(0.2), 0, 0]], 'rgba(220,122,76,.16)');
      g.line([[X(0.2), 0, H(0.2 * a + b)], [X(6.8), 0, H(6.8 * a + b)]], PAL.accent, 0.12);
      PTS.forEach(([x, y]) => { g.line([[X(x), 0, H(a * x + b)], [X(x), 0, H(y)]], PAL.red, 0.07); g.ball(X(x), 0, H(y), 0.19, PAL.sand); });
      const m = mse(a); g.plat(4.2, -1.6, 3, 3.2, 'Perte', { f: Math.max(f[2], f[3]) }); g.box(4.9, -0.8, 0, 1.6, 1.6, clamp(m * 0.75, 0.08, 4), mix(PAL.green, PAL.red, clamp(m / 3.5)), { r: 0.15, top: fr(m, 2), ts: 0.6 });
      g.fade(f[4], () => { g.plat(-1.2, 3, 5.4, 2, 'Entropie croisée', { f: 1 }); const pr = 0.5 + 0.47 * Math.sin(t * 0.8 - 1.2); g.screen(-0.8, 3.7, 4.6, 2.9, 'Perte selon p', [0, 1, 0, 5], w => { w.line(Array.from({ length: 60 }, (_, i) => { const x = 0.007 + i / 60; return [x, -Math.log(x)]; }), PAL.accent, 0.08); w.dot(pr, -Math.log(pr), PAL.white, 0.13); w.text('p = ' + fr(pr, 2), 0.5, 3.4, 0.32, '#fff'); }); });
    }, { q: 'Que cherche-t-on pendant l’entraînement ?', a: ['La perte la plus haute', 'Les poids qui minimisent la perte', 'Le plus de données possible'], ok: 1, why: 'Tout l’entraînement consiste à faire baisser ce nombre.' });

  /* Paysage de perte à deux paramètres, u et v dans [0,1] */
  /* Une grande vallée (minimum global) et un petit creux à côté (minimum local) */
  const F = (u, v) => 0.3 + 4.6 * ((u - 0.68) ** 2 * 1.15 + (v - 0.62) ** 2) - 0.8 * Math.exp(-((u - 0.84) ** 2 + (v - 0.17) ** 2) / 0.012);
  const dF = (u, v) => { const e = 1e-4; return [(F(u + e, v) - F(u - e, v)) / (2 * e), (F(u, v + e) - F(u, v - e)) / (2 * e)]; };
  const descend = (lr, n, u = 0.1, v = 0.12) => { const P = [[u, v]]; for (let i = 0; i < n; i++) { const [a, b] = dF(u, v); u = clamp(u - lr * a, 0.01, 0.99); v = clamp(v - lr * b, 0.01, 0.99); P.push([u, v]); } return P; };
  L('descente-de-gradient', 'La descente de gradient', 'Imaginez un paysage dans le brouillard. Pour atteindre la vallée, suivez la pente, un pas à la fois.',
    ['Voir la perte comme un paysage', 'Ce qu’indique le gradient', 'Régler le taux d’apprentissage', 'Ce qui peut coincer'], [
      S('Le paysage', 'C', 'La perte est un paysage', p('Prenons un modèle à deux poids. Chaque position au sol est un couple de poids ; la hauteur est la perte obtenue.') + p('Les sommets sont de mauvais réglages, la vallée est le bon. La bille marque le modèle actuel, réglé <b>au hasard</b>.') + note('Un vrai réseau a des millions de poids, donc des millions de dimensions. Impossible à dessiner, mais le principe est le même.')),
      S('La pente', 'F', 'Le gradient montre la montée', p('Le <b>gradient</b> est la pente du terrain sous la bille. Il pointe vers la montée la plus raide.') + p('Pour faire baisser la perte, on va donc à l’<b>opposé</b> : c’est la flèche.')),
      S('Un pas', 'F', 'Un pas, puis un autre', p('On déplace chaque poids un peu contre la pente, on recalcule, on recommence.') + fx('poids ← poids − η × gradient') + p('η (êta) est le <b>taux d’apprentissage</b> : la taille du pas. Quand la pente s’adoucit, les pas raccourcissent d’eux-mêmes.')),
      S('À vous', 'M', 'Choisissez la taille du pas', p('Trop petit : la bille n’arrive jamais. Trop grand : elle saute d’un versant à l’autre. Trouvez le bon réglage.'), { ctl: [sl('lr', 'Taux d’apprentissage', 0.002, 0.21, 0.002, 0.03, 3)] }),
      S('Pièges', 'T', 'Creux, plateaux et ravins', p('La bille ne voit que sous ses pieds. Elle peut s’arrêter dans un <b>minimum local</b>, un creux qui n’est pas le plus bas, ou traîner sur un plateau.') + p('Des variantes comme <b>Adam</b> gardent de l’élan et adaptent le pas de chaque poids.') + tip('En pratique, on démarre souvent avec un taux modéré, puis on le réduit au fil de l’entraînement.')),
      S('Bilan', 'R', 'Ce qu’il faut retenir', li('Partir de poids au hasard', 'Calculer le gradient de la perte', 'Avancer d’un petit pas dans l’autre sens', 'Recommencer jusqu’à ce que la perte ne baisse plus') + p('Il reste une question : comment calculer ce gradient pour des millions de poids ? C’est la <b>rétropropagation</b>.')),
    ], (g, s) => {
      const { f, t, step, p: q } = s, D = 7.4, W = (u, v, e = 0) => [-D / 2 + u * D, -D / 2 + v * D, F(u, v) + e];
      const lr = step === 4 ? q.lr : 0.03, n = step < 3 ? 0 : 30, P = step === 5 ? s.memo('loc', () => descend(0.006, 30, 0.96, 0.02)) : s.memo('d' + lr + n, () => descend(lr, n)), c = Math.min(n, (t * 3.2) % (n + 7)), i = Math.floor(c), a = P[i], b = P[Math.min(n, i + 1)], u = lerp(a[0], b[0], ease(c - i)), v = lerp(a[1], b[1], ease(c - i));
      g.plat(-D / 2 - 0.3, -D / 2 - 0.3, D + 0.6, D + 0.6, 'Paysage de la perte', { f: f[1] });
      g.surf(-D / 2, -D / 2, D, D, 24, F, { max: 4.2 });
      const tr = P.slice(0, i + 1).map(w => W(...w, 0.08)).concat([W(u, v, 0.08)]); if (n) { g.line(tr, '#fff6ee', 0.07); tr.slice(0, -1).forEach(w => g.dot(w, 0.075, PAL.white)); }
      g.fade(Math.max(f[2], f[3] * 0.7), () => { const [x, y] = dF(u, v), m = Math.max(1.5, Math.hypot(x, y)), A = W(u, v, 0.35), B = W(clamp(u - x / m * 0.2), clamp(v - y / m * 0.2), 0.35); g.line([A, B], PAL.ink, 0.2); g.line([A, B], PAL.white, 0.11); g.dot(B, 0.17, PAL.white); });
      g.ball(...W(u, v, 0.26), 0.27, PAL.accent, null, { glow: 0.7 });
      g.tag(...W(u, v, 0.5), 0.9, 'perte ' + fr(F(u, v), 2) + (n ? '  ·  pas ' + i : ''));
    }, { q: 'Que se passe-t-il si le taux d’apprentissage est trop grand ?', a: ['L’entraînement devient plus précis', 'Les pas sautent par-dessus la vallée', 'Rien, il est ignoré'], ok: 1, why: 'Le modèle oscille, ou diverge, au lieu de se poser au fond.' });

  const bp = (() => { const x = [1, 0.5], W = [[0.5, 0.4], [-0.3, 0.8]], V = [0.6, 0.9], y = 1, eta = 0.1; const fw = (W, V) => { const h = W.map(w => relu(w[0] * x[0] + w[1] * x[1])), o = h[0] * V[0] + h[1] * V[1]; return { h, o, l: (o - y) ** 2 }; }; const a = fw(W, V), dO = 2 * (a.o - y), dV = a.h.map(h => dO * h), dH = V.map(v => dO * v), dW = dH.map(d => x.map(xi => d * xi)); const W2 = W.map((r, i) => r.map((w, j) => w - eta * dW[i][j])), V2 = V.map((v, i) => v - eta * dV[i]); return { x, W, V, y, a, dO, dV, dH, dW, W2, V2, b: fw(W2, V2) }; })();
  L('retropropagation', 'La rétropropagation', 'L’erreur se mesure à la sortie, puis remonte le réseau pour dire à chaque poids quelle est sa part de responsabilité.',
    ['Le problème de la responsabilité', 'L’aller : prédiction et perte', 'Le retour : la règle de la chaîne', 'La mise à jour des poids'], [
      S('Qui est fautif ?', 'C', 'Qui est responsable de l’erreur ?', p('Le réseau s’est trompé. Il a six poids : lesquels faut-il changer, dans quel sens, et de combien ?') + p('Essayer chaque poids un par un marcherait, mais serait interminable avec des milliards de poids. La <b>rétropropagation</b> donne toutes les réponses en un seul retour.')),
      S('L’aller', 'F', 'D’abord, l’aller', p('On fait une propagation avant et on <b>garde en mémoire</b> les valeurs intermédiaires : elles serviront au retour.') + fx('h₁ = 0,5·1 + 0,4·0,5 = 0,70\nh₂ = −0,3·1 + 0,8·0,5 = 0,10\nŷ = 0,6·0,70 + 0,9·0,10 = 0,51')),
      S('La perte', 'F', 'On mesure l’erreur', p('La bonne réponse était 1. Le réseau a dit 0,51.') + fx('perte = (0,51 − 1)² ≈ 0,24\n∂perte/∂ŷ = 2 × (0,51 − 1) = −0,98') + p('Le signe négatif se lit ainsi : si la sortie <b>augmente</b>, la perte <b>baisse</b>.')),
      S('La chaîne', 'F', 'La règle de la chaîne', p('Pour connaître l’effet d’un poids sur la perte, on <b>multiplie</b> les effets de chaque maillon entre les deux.') + fx('∂perte/∂v₁ = ∂perte/∂ŷ × ∂ŷ/∂v₁\n= −0,98 × 0,70 ≈ −0,69') + note('Comme des engrenages : si A entraîne B deux fois plus vite, et B entraîne C trois fois plus vite, alors A entraîne C six fois plus vite.')),
      S('Le retour', 'F', 'Le signal remonte', p('Le gradient de la sortie passe à la couche cachée, à travers les poids. Puis de la couche cachée aux premiers poids.') + fx('∂perte/∂h₁ = −0,98 × 0,6 ≈ −0,59\n∂perte/∂h₂ = −0,98 × 0,9 ≈ −0,88') + p('Chaque couche réutilise le calcul de la suivante. C’est ce qui rend la méthode si rapide.')),
      S('Corriger', 'F', 'On corrige tous les poids', p('Chaque poids fait un petit pas contre son gradient, avec η = 0,1. Par exemple :') + fx('v₁ = 0,6 − 0,1 × (−0,69) ≈ 0,67') + p('On refait l’aller avec les nouveaux poids : la sortie passe de 0,51 à <b>0,71</b> et la perte de 0,24 à <b>0,09</b>.')),
      S('Bilan', 'R', 'Ce qu’il faut retenir', li('<b>Aller</b> : on calcule la prédiction', '<b>Perte</b> : on mesure l’erreur', '<b>Retour</b> : on calcule les gradients, de la fin vers le début', '<b>Pas</b> : la descente de gradient corrige les poids') + p('Rétropropagation = calculer les gradients. Descente de gradient = s’en servir. Deux étapes, souvent confondues.')),
    ], (g, s) => {
      const { k, f, t, step } = s, B = bp, up = step >= 6, back = step === 4 || step === 5, st = up ? B.b : B.a, VV = up ? B.V2 : B.V, WW = up ? B.W2 : B.W, xs = [-5.4, -1.2, 3];
      const loop = (t * 0.75) % 2.9, ph = step === 4 ? 2 - Math.min(1, (t * 0.7) % 1.8) : back ? 2 - Math.min(2, loop) : step === 3 ? null : step === 1 ? null : Math.min(2, loop);
      const see = step >= 2;
      g.pipe([[3, 0, 0.3], [6.4, 0, 0.3]], { t: see ? (back ? -t : t) : null, c: back ? PAL.red : PAL.accent });
      [['Entrée', 0], ['Cachée', 1], ['Sortie', 2]].forEach(([n, l]) => g.plat(xs[l] - 1.05, -2.2, 2.1, 4.4, n, { f: l === 2 ? Math.max(f[4], f[3] * 0.4) : l === 1 ? f[5] : 0 }));
      g.net({ L: [2, 2, 1], x: -5.4, y: 0, dx: 4.2, dy: 2.4, r: 0.62, ts: 0.44, pulse: ph, pc: back ? PAL.red : PAL.accent, col: l => [PAL.sand, PAL.coral, PAL.green][l], val: (l, i) => l === 0 ? fr(B.x[i], 1) : !see ? '?' : l === 1 ? fr(st.h[i], 2) : fr(st.o, 2),
        edge: (l, i, j) => { const w = l ? VV[i] : WW[j][i], hot = back && (step === 5 || l === 1); return { c: hot ? PAL.red : sgn(w), w: 0.05 + Math.abs(w) * 0.09 }; } });
      g.plat(6, -1.5, 2.8, 3, 'Perte', { f: Math.max(f[3], f[6]) }); const L0 = st.l; g.box(6.6, -0.85, 0, 1.6, 1.6, see ? 0.15 + L0 * 6 : 0.15, mix(PAL.green, PAL.red, clamp(L0 * 4)), { r: 0.15, top: see ? fr(L0, 2) : '?', ts: 0.62 });
      const mid = (l, i, j, q = 0.5) => { const a = [xs[l], (i - 0.5) * 2.4, 0.62], b = [xs[l + 1], l ? 0 : (j - 0.5) * 2.4, 0.62]; return a.map((v, m) => lerp(v, b[m], q)); };
      g.fade(Math.max(f[1], f[2]) , () => { [0, 1].forEach(i => g.tag(...mid(1, i, 0, 0.6), 0.4 + (1 - i) * 0.4, fr(B.V[i], 1), { s: 0.27 })); [0, 1].forEach(j => [0, 1].forEach(i => g.tag(...mid(0, i, j, i === j ? 0.5 : i ? 0.27 : 0.68), i === j ? 0.5 - i * 0.2 : 0.3, fr(B.W[j][i], 1), { s: 0.25 }))); });
      g.fade(Math.max(f[4], f[5]), () => { const c = { c: '#f6d3cc', s: 0.27 }; [0, 1].forEach(i => g.tag(...mid(1, i, 0, 0.64), i ? 0.35 : 1.15, '∂v' + '₁₂'[i] + ' ' + fr(B.dV[i], 2), c)); g.tag(3, 0, 1.2, 0.9, '∂ŷ ' + fr(B.dO, 2), c); });
      g.fade(f[5], () => [0, 1].forEach(i => g.tag(-1.2, (i - 0.5) * 2.4, 1.2, 1.1 - i * 0.6, '∂h' + '₁₂'[i] + ' ' + fr(B.dH[i], 2), { c: '#f6d3cc', s: 0.27 })));
      g.fade(f[6], () => { [0, 1].forEach(i => g.tag(...mid(1, i, 0, 0.64), i ? 0.35 : 1.15, fr(B.V[i], 1) + ' → ' + fr(B.V2[i], 2), { c: '#d8eadb', s: 0.27 })); g.tag(7.4, 0, 0.7, 1.4, '0,24 → ' + fr(B.b.l, 2), { c: '#d8eadb' }); });
      g.fade(f[7], () => { g.tag(-3.3, -1.2, 0.6, 1.6, '1  Aller'); g.tag(7.4, 0, 0.7, 1.7, '2  Perte'); g.tag(0.9, -0.6, 0.6, 2, '3  Retour'); g.tag(-3.3, 1.2, 0.6, 0.5, '4  Correction'); });
    }, { q: 'Que calcule la rétropropagation ?', a: ['La prédiction', 'Le gradient de la perte pour chaque poids', 'Le taux d’apprentissage'], ok: 1, why: 'Elle calcule les gradients ; la descente de gradient s’en sert ensuite pour corriger les poids.' });

  L('boucle-d-entrainement', 'La boucle d’entraînement', 'Aller, perte, retour, correction : le même tour, répété des milliers de fois.',
    ['Les quatre temps d’un tour', 'Lots et époques', 'Lire une courbe de perte'], [
      S('Un tour', 'C', 'Quatre temps, en boucle', li('Le modèle <b>prédit</b>', 'On mesure la <b>perte</b>', 'On calcule les <b>gradients</b>', 'On <b>corrige</b> les poids') + p('Un tour complet s’appelle une <b>itération</b>. Chaque tour améliore le modèle d’un rien ; c’est la répétition qui fait le travail.')),
      S('Les lots', 'F', 'Par petits paquets', p('Calculer la perte sur toutes les données à chaque pas serait trop lent. Sur un seul exemple, le pas serait trop hésitant.') + p('On avance donc par <b>lots</b> (batches), souvent de 32 à quelques centaines d’exemples.') + fx('1 000 exemples ÷ lots de 50\n= 20 itérations')),
      S('Époques', 'F', 'Revoir toutes les données', p('Quand tous les lots sont passés une fois, une <b>époque</b> est terminée. On mélange les exemples et on recommence.') + p('Un petit modèle demande quelques dizaines d’époques. Un très grand modèle de langage lit parfois ses données à peine plus d’une fois.')),
      S('Surveiller', 'F', 'Lire la courbe de perte', p('La courbe chute vite, puis s’aplatit. Les petites secousses sont normales : chaque lot est différent.') + tb(['Vous voyez', 'Piste'], ['Une descente régulière', 'Tout va bien'], ['Une ligne plate', 'Pas trop petit, ou bug'], ['Une explosion', 'Pas trop grand']) + note('La courbe de la scène est une illustration, pas la mesure d’un vrai modèle.')),
      S('Bilan', 'R', 'Paramètre ou hyperparamètre ?', p('Les <b>paramètres</b> (poids, biais) sont appris par la boucle. Les <b>hyperparamètres</b> sont choisis par vous, avant de la lancer :') + li('Taux d’apprentissage', 'Taille des lots', 'Nombre d’époques', 'Nombre et taille des couches') + tip('Essayez-les tous dans le bac à sable, en haut de la page.')),
    ], (g, s) => {
      const { k, f, t } = s, N = [['Prédire', -4.2, -1.6], ['Perte', -0.4, -5.2], ['Gradients', 3.2, -1.6], ['Corriger', -0.4, 2]], q = (t * 0.55) % 4, cur = Math.floor(q), c = N.map(n => [n[1] + 1.35, n[2] + 1.35, -0.2]);
      N.forEach((_, i) => g.pipe([c[i], c[(i + 1) % 4]], { w: 0.14 }));
      [1, 0, 2, 3].forEach(i => { const [n, x, y] = N[i], on = cur === i ? 1 : 0; g.plat(x, y, 2.7, 2.7, n, { f: on * 0.9 }); const X = x + 0.55, Y = y + 0.55;
        if (i === 0) g.net({ L: [2, 2, 1], x: x + 0.5, y: y + 1.3, dx: 0.85, dy: 0.85, r: 0.25, col: l => [PAL.sand, PAL.coral, PAL.green][l] });
        if (i === 1) g.box(X, Y, 0, 1.6, 1.6, 0.4 + 1.2 * Math.exp(-t * 0.12), PAL.red, { r: 0.15, top: fr(1.2 * Math.exp(-t * 0.12), 2), ts: 0.6 });
        if (i === 2) g.box(X, Y, 0, 1.6, 1.6, 0.6, PAL.blue, { r: 0.15, top: '∂', ts: 1.1 });
        if (i === 3) [0, 1, 2].forEach(j => { g.box(x + 0.45 + j * 0.65, y + 0.5, 0, 0.5, 1.7, 0.18, PAL.grey); g.cyl(x + 0.7 + j * 0.65, y + 0.8 + 0.5 * (1 + Math.sin(t * 0.8 + j * 2)), 0.18, 0.22, 0.2, PAL.accent); }); });
      const e = ease((q - cur - 0.45) / 0.55), a = c[cur], b = c[(cur + 1) % 4]; g.ball(lerp(a[0], b[0], e), lerp(a[1], b[1], e), 1.9, 0.26, PAL.accent, null, { glow: 0.8 });
      g.fade(k[2], () => { g.pipe([[-6.6, -0.3, -0.2], [-4.2, -0.3, -0.2]], { t }); g.plat(-9.6, -2.2, 3, 4, 'Lots', { f: Math.max(f[2], f[3]) }); const done = Math.floor(q / 4 * 5 + 0) ; for (let i = 0; i < 5; i++) g.box(-9.2, -1.9 + i * 0.7, 0, 2.2, 0.55, i < done ? 0.06 : 0.45, i < done ? '#b9aca3' : [PAL.sand, PAL.coral, PAL.grey, PAL.green, PAL.blue][i], { left: i < done ? null : 'lot ' + (i + 1), ls: 0.3 }); });
      g.fade(k[4], () => { g.plat(3.4, 3.2, 5.2, 2, 'Suivi', { f: f[4] }); const m = Math.min(60, 4 + t * 9); g.screen(3.8, 3.9, 4.4, 2.8, 'Perte', [0, 60, 0, 1.2], w => w.line(Array.from({ length: Math.floor(m) }, (_, i) => [i, 0.1 + 0.95 * Math.exp(-i / 13) + 0.06 * Math.sin(i * 2.7) * Math.exp(-i / 40)]), PAL.accent, 0.08)); });
      g.fade(f[3], () => g.tag(-8.1, -1, 0.5, 1.7, 'époque ' + (1 + Math.floor(t * 0.55 / 4))));
    }, { q: 'Qu’est-ce qu’une époque ?', a: ['Un passage sur toutes les données d’entraînement', 'Un seul lot', 'Une couche du réseau'], ok: 0, why: 'Une époque se termine quand tous les lots sont passés une fois.' });

  /* Ajustement polynomial réel par moindres carrés (données centrées) */
  const RP = rng(23), truth = x => Math.sin(x * 2.6) * 0.8, TRN = Array.from({ length: 10 }, (_, i) => { const x = -0.95 + i * 0.21; return [x, truth(x) + (RP() - 0.5) * 0.7]; }), VAL = Array.from({ length: 9 }, (_, i) => { const x = -0.85 + i * 0.21; return [x, truth(x) + (RP() - 0.5) * 0.7]; });
  const fit = d => { const n = d + 1, A = Array.from({ length: n }, (_, i) => [...Array.from({ length: n }, (_, j) => TRN.reduce((s, [x]) => s + x ** (i + j), 0) + (i === j ? 1e-9 : 0)), TRN.reduce((s, [x, y]) => s + y * x ** i, 0)]); for (let i = 0; i < n; i++) { let m = i; for (let r = i; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[m][i])) m = r;[A[i], A[m]] = [A[m], A[i]]; for (let r = 0; r < n; r++) if (r !== i) { const q = A[r][i] / A[i][i]; for (let c = i; c <= n; c++) A[r][c] -= q * A[i][c]; } } const w = A.map((r, i) => r[n] / r[i]); return x => w.reduce((s, c, i) => s + c * x ** i, 0); };
  const FIT = Array.from({ length: 10 }, (_, d) => d ? fit(d) : null), err = (f, D) => D.reduce((s, [x, y]) => s + (f(x) - y) ** 2, 0) / D.length, ERR = FIT.map(f => f && [err(f, TRN), err(f, VAL)]);
  L('surapprentissage', 'Le surapprentissage', 'Un modèle peut réussir parfaitement ses exercices et rater l’examen. Il a appris par cœur.',
    ['Sous-apprentissage et surapprentissage', 'Repérer le problème', 'Les remèdes'], [
      S('Trop simple', 'C', 'Trop simple : il ne comprend pas', p('Les billes jaunes suivent une courbe, mais le modèle ne sait tracer qu’une droite. Il se trompe partout, même sur les exemples d’entraînement.') + p('C’est le <b>sous-apprentissage</b>.')),
      S('Juste bien', 'C', 'Juste bien : il généralise', p('Avec un peu plus de souplesse, la courbe suit la tendance sans passer par chaque point. Les billes vertes, jamais vues, tombent près d’elle.') + p('Le modèle <b>généralise</b> : c’est le vrai but.')),
      S('Trop souple', 'C', 'Trop souple : il apprend par cœur', p('Cette courbe passe exactement par chaque bille jaune. Perte d’entraînement : zéro. Mais entre les points elle part dans tous les sens, et les billes vertes sont loin.') + p('C’est le <b>surapprentissage</b> : le modèle a appris le bruit.')),
      S('À vous', 'M', 'Trouvez le bon niveau', p('Changez la souplesse et comparez les deux erreurs. L’erreur d’entraînement ne fait que baisser. Celle de validation finit par remonter.'), { ctl: [sl('d', 'Souplesse (degré)', 1, 9, 1, 3, 0)] }),
      S('Remèdes', 'R', 'Comment l’éviter', li('Ajouter des données, ou en créer des variantes', 'Choisir un modèle plus petit', '<b>Régularisation</b> : pénaliser les grands poids', '<b>Dropout</b> : éteindre des neurones au hasard pendant l’entraînement', '<b>Arrêt précoce</b> : stopper quand l’erreur de validation remonte')),
    ], (g, s) => {
      const { f, t, step, p: q } = s, d = [0, 1, 3, 9, q.d, 3][step], fn = FIT[d], X = x => -0.4 + x * 3.7, H = y => 1.75 + clamp(y, -1.6, 1.9) * 1.05;
      g.plat(-4.6, -1.5, 8.4, 3, 'Degré ' + d, { f: Math.max(f[1], f[2], f[3]) });
      const c = Array.from({ length: 90 }, (_, i) => { const x = -1 + i * 1.98 / 89; return [X(x), 0, H(fn(x))]; });
      g.poly([...c, [c[89][0], 0, 0], [c[0][0], 0, 0]], 'rgba(220,122,76,.13)');
      g.line(c, PAL.accent, 0.11);
      const draw = (P, col, a) => g.fade(a, () => P.forEach(([x, y]) => { g.line([[X(x), 0, H(y)], [X(x), 0, H(fn(x))]], 'rgba(200,88,74,.85)', 0.045); g.ball(X(x), 0, H(y), 0.17, col); }));
      draw(TRN, PAL.sand, 1); draw(VAL, PAL.green, s.k[2]);
      g.plat(4.8, -1.5, 3.2, 3, 'Erreurs', { f: f[4] });
      ERR[d].forEach((e, i) => { const h = clamp(e * 3.4, 0.06, 3); g.box(6.5 - i * 1.4, -0.7, 0, 1.2, 1.4, h, i ? PAL.green : PAL.sand, { r: 0.1, top: e > 9 ? '> 9' : fr(e, 2), ts: 0.44 }); g.txt('flat', i ? 'valid.' : 'entr.', 7.1 - i * 1.4, 1.1, 0, 0.36); });
    }, { q: 'Quel signe révèle un surapprentissage ?', a: ['Les deux erreurs sont élevées', 'L’erreur d’entraînement baisse, celle de validation monte', 'Les deux erreurs baissent'], ok: 1, why: 'Le modèle s’améliore sur ce qu’il connaît et empire sur ce qu’il découvre.' });

  CH('supervise', 'Supervisé', '<path d="M4 5h10l6 7-6 7H4z"/><circle cx="8.500" cy="12" r="1.500"/>');

  const RR = rng(7), HS = Array.from({ length: 14 }, () => { const x = 0.5 + RR() * 6; return [x, clamp(0.9 + 0.62 * x + (RR() - 0.5) * 1.5, 0.3, 5.6)]; });
  const steps = (() => { let a = -0.25, b = 4.4; const o = [[a, b]]; for (let i = 0; i < 900; i++) { let da = 0, db = 0; HS.forEach(([x, y]) => { const e = a * x + b - y; da += e * x; db += e; }); a -= 0.028 * da / 14; b -= 0.028 * db / 14; if (i % 9 === 8) o.push([a, b]); } return o; })(), BEST = steps[steps.length - 1];
  const mseH = (a, b) => HS.reduce((s, [x, y]) => s + (a * x + b - y) ** 2, 0) / 14;
  L('regression', 'La régression', 'Prédire un nombre : un prix, une température, une durée. Le plus simple des modèles tient dans une droite.',
    ['Reconnaître un problème de régression', 'Ajuster une droite', 'Prédire une nouvelle valeur'], [
      S('Un nombre', 'C', 'La réponse est un nombre', p('Chaque bille est un logement : sa surface sur un axe, son prix sur l’autre. On veut estimer le prix d’un logement jamais vu.') + p('Quand la réponse est un <b>nombre</b> sur une échelle continue, c’est une <b>régression</b>.')),
      S('La droite', 'F', 'Deux paramètres suffisent', fx('prix = a × surface + b') + p('<b>a</b> est la pente : combien coûte une unité de surface en plus. <b>b</b> est le point de départ. C’est un neurone sans activation.') + p('Essayez de placer la droite vous-même.'), { ctl: [sl('a', 'Pente a', -0.5, 1.5, 0.02, 0.2, 2), sl('b', 'Départ b', 0, 5, 0.1, 3, 1)] }),
      S('Apprendre', 'F', 'La machine cherche la droite', p('La droite part au hasard. La descente de gradient ajuste a et b, et l’erreur moyenne diminue jusqu’à se stabiliser.') + p('Regardez : elle bouge vite au début, puis finement.')),
      S('Prédire', 'E', 'Et maintenant, prédire', p('Un nouveau logement arrive. On lit sa surface, on monte jusqu’à la droite, on obtient un prix estimé.') + note('Une droite est fiable près des données connues. Loin d’elles, elle continue tout droit, même si la réalité change.'), { ctl: [sl('x', 'Surface du nouveau logement', 0.5, 6.5, 0.1, 4, 1)] }),
      S('Bilan', 'R', 'Ce qu’il faut retenir', li('Régression = prédire un nombre', 'La perte habituelle est la MSE', 'Avec plus de caractéristiques, la droite devient un plan', 'Avec un réseau, elle devient une courbe quelconque')),
    ], (g, s) => {
      const { f, t, step, p: q } = s, [a, b] = step === 1 ? BEST : step === 2 ? [q.a, q.b] : step === 3 ? steps[Math.min(100, Math.floor((t % 7) * 20))] : BEST, W = (x, y, z = 0) => [-3.5 + x, 3 - y, z];
      g.plat(-3.8, -3.4, 7.4, 6.8, 'Surface', { f: f[1] * 0.8 }); g.txt('top', 'Prix', -3.45, 0, 0.01, 0.42);
      const ln = [], y0 = x => a * x + b; for (let i = 0; i <= 40; i++) { const x = i * 0.17, y = y0(x); if (y >= -0.2 && y <= 6.2) ln.push(W(x, y, 0.03)); }
      if (step > 1 && ln.length > 1) { HS.forEach(([x, y]) => g.line([W(x, y, 0.02), W(x, clamp(y0(x), -0.2, 6.2), 0.02)], PAL.red, 0.045)); g.line(ln, PAL.accent, 0.12); }
      byDepth(HS.map(([x, y]) => W(x, y, 0.2))).forEach(w => g.ball(...w, 0.2, PAL.sand));
      if (step === 4) { const y = y0(q.x); g.line([W(q.x, -0.2, 0.03), W(q.x, y, 0.03), W(0, y, 0.03)], PAL.ink, 0.05, [0.16, 0.12]); g.ball(...W(q.x, y, 0.28), 0.28, PAL.green, null, { glow: 0.6 }); g.tag(...W(q.x, y, 0.5), 1.1, 'prix estimé ' + fr(y, 1)); }
      const m = mseH(a, b); g.fade(s.k[2], () => { g.plat(4.6, -1.5, 3, 3, 'Erreur', { f: Math.max(f[2], f[3]) }); g.box(5.3, -0.8, 0, 1.6, 1.6, clamp(m * 0.75, 0.1, 4), mix(PAL.green, PAL.red, clamp(m / 4)), { r: 0.15, top: fr(m, 2), ts: 0.6 }); });
    }, { q: 'Lequel est un problème de régression ?', a: ['Reconnaître un chat', 'Estimer la température de demain', 'Trier des courriels'], ok: 1, why: 'La température est un nombre sur une échelle continue.' });

  const RC = rng(31), CP = Array.from({ length: 30 }, (_, i) => { const c = i % 2; return [clamp((c ? 0.66 : 0.35) + gauss(RC) * 0.17, 0.05, 0.95), clamp((c ? 0.36 : 0.64) + gauss(RC) * 0.17, 0.05, 0.95), c]; });
  const LG = (() => { let w = [-1.5, -1, 0.6]; const o = [w]; for (let i = 0; i < 1200; i++) { const d = [0, 0, 0]; CP.forEach(([x, y, c]) => { const e = sig(w[0] * x + w[1] * y + w[2]) - c; d[0] += e * x; d[1] += e * y; d[2] += e; }); w = w.map((v, j) => v - 0.05 * d[j]); if (i % 12 === 11) o.push(w); } return o; })();
  L('classification', 'La classification', 'Choisir une catégorie : spam ou pas, chat ou chien. Le modèle apprend où passe la frontière.',
    ['Reconnaître une classification', 'La frontière de décision', 'Une probabilité, puis un seuil'], [
      S('Une catégorie', 'C', 'La réponse est une catégorie', p('Chaque bille est un courriel, placé selon deux mesures : le nombre de liens et la part de majuscules. Orange : spam. Bleu : normal.') + p('Quand la réponse est à choisir dans une <b>liste</b>, c’est une <b>classification</b>.')),
      S('Frontière', 'F', 'Le modèle apprend une frontière', p('Au départ, la frontière est mal placée. À chaque pas, elle pivote et glisse pour laisser chaque couleur de son côté.') + p('Ce modèle à un seul neurone s’appelle la <b>régression logistique</b>. Malgré son nom, c’est un classifieur.')),
      S('Probabilités', 'F', 'Plus qu’un oui ou un non', p('Pour chaque point du plan, le modèle donne une <b>probabilité</b>. Hauteur et couleur la montrent : haut et orange, presque sûrement spam ; bas et bleu, presque sûrement normal.') + p('Près de la frontière, il hésite : autour de 50 %.')),
      S('Seuil', 'M', 'À vous de fixer le seuil', p('À partir de quelle probabilité bloque-t-on un courriel ? Montez le seuil : on bloque moins de vrais messages, mais plus de spams passent.'), { ctl: [sl('s', 'Seuil', 0.05, 0.95, 0.05, 0.5, 2)] }),
      S('Bilan', 'R', 'Ce qu’il faut retenir', li('Classification = choisir une catégorie', 'Le modèle sort des probabilités', 'Le seuil est une décision humaine', 'Avec un réseau, la frontière peut prendre n’importe quelle forme')),
    ], (g, s) => {
      const { k, f, t, step, p: q } = s, D = 6.6, w = step === 1 ? LG[100] : step === 2 ? LG[Math.min(100, Math.floor((t % 7) * 20))] : LG[100], P = (x, y) => sig(w[0] * x + w[1] * y + w[2]), W = (x, y, z) => [-D / 2 + x * D, -D / 2 + y * D, z], th = step === 4 ? q.s : 0.5, rise = Math.max(f[3], 0);
      g.plat(-D / 2 - 0.35, -D / 2 - 0.35, D + 0.7, D + 0.7, 'Nombre de liens', { f: f[1] }); g.txt('top', 'Part de majuscules', -D / 2 - 1.05, 0, -0.2, 0.42, { c: g.dark ? '#f0e8e2' : '#3a2e28' });
      if (step >= 2) { const n = 14; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = P((j + 0.5) / n, (i + 0.5) / n), c = step === 3 ? mix(PAL.blue, PAL.coral, v) : v > th ? '#eab49c' : '#b9ccdb', s0 = D / n; g.box(-D / 2 + j * s0, -D / 2 + i * s0, 0, s0 * 0.97, s0 * 0.97, 0.04 + v * 1.8 * rise, c); } }
      byDepth(CP.map(([x, y, c]) => [...W(x, y, 0.2 + (step >= 2 ? 0.05 + P(x, y) * 1.8 * rise : 0)), c, P(x, y)])).forEach(([x, y, z, c, v]) => { const bad = step >= 2 && (v > th) !== !!c; g.ball(x, y, z, 0.2, c ? PAL.coral : PAL.blue, bad ? '×' : null, { ts: 0.42, glow: bad ? 0.8 : 0 }); });
      if (step === 4) { let fp = 0, fn = 0; CP.forEach(([x, y, c]) => { const v = P(x, y) > th; if (v && !c) fp++; if (!v && c) fn++; }); g.tag(...W(0.85, 0.1, 0.1), 1.9, 'normaux bloqués : ' + fp); g.tag(...W(0.12, 0.85, 0.1), 1.4, 'spams passés : ' + fn); }
    }, { q: 'Que se passe-t-il si on monte le seuil d’un filtre antispam ?', a: ['Plus de messages sont bloqués', 'Moins de messages sont bloqués', 'Le modèle est réentraîné'], ok: 1, why: 'Il faut une probabilité plus haute pour bloquer, donc moins de blocages.' });

  const SP = [0.95, 0.9, 0.85, 0.8, 0.7, 0.6, 0.45, 0.3], HM = [0.75, 0.55, 0.5, 0.4, 0.35, 0.3, 0.2, 0.15, 0.1, 0.1, 0.05, 0.05];
  L('mesurer-un-modele', 'Mesurer un modèle', '« 95 % de réussite » peut cacher un modèle inutile. Il faut regarder de quelles erreurs il s’agit.',
    ['Le piège de l’exactitude', 'La matrice de confusion', 'Précision et rappel', 'Le compromis entre les deux'], [
      S('Le piège', 'C', 'Le piège de l’exactitude', p('L’<b>exactitude</b> est la part de bonnes réponses. Simple, mais trompeuse.') + p('Une maladie touche 1 personne sur 100. Un modèle qui répond toujours « en bonne santé » a 99 % d’exactitude… et ne détecte personne.')),
      S('La matrice', 'F', 'La matrice de confusion', p('On range les 20 courriels d’un test dans quatre cases, selon la vérité et la réponse du modèle.') + tb(['', 'Dit spam', 'Dit normal'], ['Spam', 'Vrai positif', 'Faux négatif'], ['Normal', 'Faux positif', 'Vrai négatif']) + p('La diagonale verte rassemble les bonnes réponses.')),
      S('Précision', 'F', 'La précision', p('Parmi les messages bloqués, combien étaient vraiment des spams ?') + fx('précision = VP / (VP + FP)\n= 6 / (6 + 3) ≈ 67 %') + p('Elle compte quand une <b>fausse alerte</b> coûte cher : un message important perdu.')),
      S('Rappel', 'F', 'Le rappel', p('Parmi les vrais spams, combien ont été attrapés ?') + fx('rappel = VP / (VP + FN)\n= 6 / (6 + 2) = 75 %') + p('Il compte quand <b>rater un cas</b> coûte cher : une maladie non détectée.')),
      S('Compromis', 'M', 'L’un contre l’autre', p('Déplacez le seuil : quand la précision monte, le rappel a tendance à baisser. Le bon équilibre dépend de l’usage.') + tip('Le score F1 résume les deux en un seul nombre. Il n’est élevé que si les deux le sont.'), { ctl: [sl('s', 'Seuil', 0.05, 0.95, 0.05, 0.5, 2)] }),
    ], (g, s) => {
      const { f, step, t, p: q } = s, th = q.s - 1e-9, tp = SP.filter(v => v >= th).length, fn = 8 - tp, fp = HM.filter(v => v >= th).length, tn = 12 - fp, gr = step === 2 ? ease(t / 1.2) : 1;
      g.plat(-3.8, -3.6, 7.2, 7.2, 'Matrice de confusion', { f: Math.max(f[1], f[2]) });
      const cell = (x, y, n, lab, col, on) => { const h = 0.12 + n * 0.13 * gr; g.box(x, y, 0, 2.7, 2.7, h, mix(col, '#a99a90', on), { r: 0.18, top: String(n), ts: 1 }); g.txt('left', lab, x + 1.35, y + 2.7, h / 2, Math.min(0.32, h * 0.6), { max: 2.3 }); };
 const d3 = f[3], d4 = f[4];
      g.fade(d3, () => g.line([[-3.4, -3.4, 0.02], [-0.3, -3.4, 0.02], [-0.3, 3.2, 0.02], [-3.4, 3.2, 0.02]], PAL.accent, 0.09, null, true));
      g.fade(d4, () => g.line([[-3.4, -3.4, 0.02], [3.2, -3.4, 0.02], [3.2, -0.3, 0.02], [-3.4, -0.3, 0.02]], PAL.accent, 0.09, null, true));
      cell(-3.2, -3.2, tp, 'Vrais positifs', PAL.green, 0); cell(0.3, -3.2, fn, 'Faux négatifs', PAL.red, d3 * 0.8); cell(-3.2, 0.3, fp, 'Faux positifs', PAL.red, d4 * 0.8); cell(0.3, 0.3, tn, 'Vrais négatifs', PAL.green, Math.max(d3, d4) * 0.8);
      const M = [['Exactitude', (tp + tn) / 20, PAL.grey], ['Précision', tp + fp ? tp / (tp + fp) : 0, PAL.sand], ['Rappel', tp / 8, PAL.coral]];
      g.plat(4.4, -2.8, 3, 5.6, 'Mesures', { f: Math.max(d3, d4, f[5]) }); M.forEach(([n, v, c], i) => { const h = 0.1 + v * 1.2, y = -2.4 + i * 1.75; g.box(4.8, y, 0, 2.2, 1.45, h, c, { r: 0.12 }); g.txt('flat', n, 5.9, y + 0.42, h, 0.36, { max: 2 }); g.txt('flat', Math.round(v * 100) + ' %', 5.9, y + 0.98, h, 0.56); });
    }, { q: 'Pour dépister une maladie grave, quelle mesure surveiller en priorité ?', a: ['Le rappel', 'L’exactitude', 'La taille du modèle'], ok: 0, why: 'Rater un malade est l’erreur la plus grave : on veut un rappel élevé.' });

  CH('non-supervise', 'Non supervisé', '<circle cx="7" cy="8" r="3.500"/><circle cx="17" cy="8" r="3.500"/><circle cx="12" cy="17" r="3.500"/>');

  const RK = rng(5), KP = Array.from({ length: 42 }, (_, i) => { const c = [[-1.9, -1.7], [1.9, -1.1], [-0.4, 1.9]][i % 3]; return [clamp(c[0] + gauss(RK) * 0.62, -3.2, 3.2), clamp(c[1] + gauss(RK) * 0.62, -3.2, 3.2)]; });
  const START = [[-0.6, -2.8], [0.6, -0.4], [-2.6, 0.6], [2.6, 2.6], [2.8, -2.8], [-2.9, 2.9]], KC = [PAL.coral, PAL.sand, PAL.blue, PAL.green, PAL.grey, '#b98a6a'];
  const near = (P, C) => P.map(p => { let b = 0, d = 1e9; C.forEach((c, i) => { const q = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2; if (q < d) { d = q; b = i; } }); return [b, d]; });
  const KM = {}; for (let n = 1; n <= 6; n++) { let C = START.slice(0, n); const H = [C]; for (let i = 0; i < 25; i++) { const A = near(KP, C); C = C.map((c, j) => { const m = KP.filter((_, q) => A[q][0] === j); return m.length ? [0, 1].map(d => m.reduce((s, p) => s + p[d], 0) / m.length) : c; }); H.push(C); } KM[n] = H; }
  const inert = n => near(KP, KM[n][25]).reduce((s, a) => s + a[1], 0);
  L('k-means', 'K-means : trouver des groupes', 'Aucune étiquette, seulement des points. L’algorithme place des centres et les laisse trouver leur groupe.',
    ['Chercher une structure sans réponses', 'Affecter puis recentrer', 'Choisir le nombre de groupes'], [
      S('Sans étiquettes', 'C', 'Des points, rien d’autre', p('Chaque bille est un client, placé selon ses achats et ses visites. Personne ne vous a dit quels types de clients existent.') + p('Le <b>regroupement</b> (clustering) cherche des paquets de points qui se ressemblent.')),
      S('Placer', 'F', 'Poser K centres', p('On choisit un nombre de groupes, <b>K</b>. Ici, K = 3. On pose trois centres à des positions de départ quelconques.') + p('Ils sont mal placés, et ce n’est pas grave.')),
      S('Affecter', 'F', 'Chacun rejoint le plus proche', p('Chaque point prend la couleur du <b>centre le plus proche</b>. On obtient trois premiers groupes, encore maladroits.')),
      S('Recentrer', 'F', 'Les centres se déplacent', p('Chaque centre va se placer à la <b>moyenne</b> de ses points, d’où le nom <i>K-means</i>. Puis chaque point choisit de nouveau son centre.') + p('On répète les deux gestes. Quand plus rien ne bouge, c’est terminé.')),
      S('Quel K ?', 'M', 'Combien de groupes ?', p('L’algorithme ne sait pas combien de groupes chercher. Changez K et regardez l’<b>inertie</b>, la distance totale entre les points et leur centre.') + p('Elle baisse toujours, mais on cherche le <b>coude</b> : l’endroit où ajouter un groupe n’apporte presque plus rien.'), { ctl: [sl('k', 'Nombre de groupes K', 1, 6, 1, 3, 0)] }),
      S('Bilan', 'R', 'Ce qu’il faut retenir', li('Affecter, recentrer, répéter', 'Le résultat dépend du départ : on relance souvent plusieurs fois', 'Il préfère les groupes ronds et de taille proche', 'C’est à vous de donner un sens aux groupes')),
    ], (g, s) => {
      const { k, f, t, step, p: q } = s, K = step === 5 ? q.k : 3, H = KM[K], c = step === 4 ? Math.min(12, (t * 0.8) % 14) : step > 4 ? 25 : 0, i = Math.floor(c), e = ease((c - i) * 2 - 1), C = H[i].map((a, j) => a.map((v, d) => lerp(v, H[Math.min(25, i + 1)][j][d], e))), A = near(KP, H[i]);
      g.plat(-3.7, -3.7, 7.4, 7.4, 'Clients', { f: Math.max(f[1], f[3]) });
      if (step >= 3) KP.forEach((p, j) => g.fade(0.5, () => g.line([[...p, 0.02], [...C[A[j][0]], 0.02]], mix(KC[A[j][0]], '#40241a', 0.2), 0.03)));
      const all = KP.map((p, j) => [...p, 0, step >= 3 ? KC[A[j][0]] : PAL.grey]); if (k[2] > 0.02) C.forEach((c, j) => all.push([...c, 1, KC[j]]));
      byDepth(all).forEach(([x, y, m, col]) => m ? g.fade(k[2], () => { const z = (1 - k[2]) * 3; g.cyl(x, y, z, 0.4, 0.22, PAL.dark); g.cyl(x, y, z + 0.22, 0.3, 0.75, col); }) : g.ball(x, y, 0.18, 0.18, col));
      g.fade(f[4], () => g.tag(-3, -3, 0.1, 0.9, 'tour ' + Math.min(i + 1, 12)));
      g.fade(f[5], () => { g.plat(4.6, -2.6, 2, 5.2, 'Inertie selon K', { f: 1 }); for (let n = 1; n <= 6; n++) g.box(5, -2.35 + (n - 1) * 0.82, 0, 1.2, 0.68, inert(n) / inert(1) * 3.2 + 0.05, n === K ? PAL.accent : PAL.grey, { top: String(n), ts: 0.42 }); });
    }, { q: 'Dans K-means, comment un centre est-il déplacé ?', a: ['Au hasard', 'À la moyenne des points de son groupe', 'Vers le point le plus loin'], ok: 1, why: 'La moyenne (mean) donne son nom à l’algorithme.' });

  const RA = rng(9), AP = Array.from({ length: 26 }, () => { const a = gauss(RA) * 1.5, b = gauss(RA) * 0.42; return [a * 0.82 - b * 0.57, -a * 0.57 - b * 0.82].map(v => clamp(v, -3, 3)); });
  const PCA = (() => { const m = [0, 1].map(d => AP.reduce((s, p) => s + p[d], 0) / AP.length); let a = 0, b = 0, c = 0; AP.forEach(p => { const x = p[0] - m[0], y = p[1] - m[1]; a += x * x; b += x * y; c += y * y; }); const th = 0.5 * Math.atan2(2 * b, a - c), T = a + c, D = Math.hypot(a - c, 2 * b); return { m, th, r: (T + D) / 2 / T, vr: A => { const u = Math.cos(A), v = Math.sin(A); return (a * u * u + 2 * b * u * v + c * v * v) / T; } }; })();
  L('reduction-de-dimension', 'La réduction de dimension', 'Cent colonnes, c’est illisible. On garde les quelques directions qui racontent l’essentiel.',
    ['Pourquoi réduire', 'Trouver la direction principale', 'Projeter sans trop perdre'], [
      S('Trop de colonnes', 'C', 'Trop de dimensions', p('Un client peut avoir cent mesures : cent dimensions. Impossible à dessiner, lent à traiter, et beaucoup se répètent.') + p('Ici, deux mesures suffisent à voir l’idée : elles montent et descendent <b>ensemble</b>. L’une nous renseigne déjà sur l’autre.')),
      S('La direction', 'M', 'Trouvez la direction qui s’étale', p('L’<b>analyse en composantes principales</b> (ACP) cherche l’axe le long duquel les points sont le plus étalés. Tournez-le pour garder le maximum d’information.'), { ctl: [sl('a', 'Angle de l’axe (degrés)', -90, 90, 1, -40, 0)] }),
      S('Projeter', 'F', 'Écraser sur l’axe', p('Chaque point glisse perpendiculairement jusqu’à l’axe. Deux nombres deviennent <b>un seul</b> : la position sur l’axe.') + stat(Math.round(PCA.r * 100) + ' %', 'de la variation des points est conservée sur ce seul axe')),
      S('En pratique', 'E', 'À quoi ça sert ?', li('Dessiner des données complexes en 2D', 'Accélérer un autre modèle', 'Retirer du bruit') + p('L’ACP ne connaît que les axes droits. Pour des formes plus tordues, <b>t-SNE</b> et <b>UMAP</b> déplient les données en gardant les voisins proches.') + note('Sur une carte t-SNE, la distance entre deux groupes éloignés n’est pas fiable. Seuls les voisinages le sont.')),
    ], (g, s) => {
      const { k, f, t, step, p: q } = s, A = step === 2 ? -q.a * Math.PI / 180 : PCA.th, u = [Math.cos(A), Math.sin(A)], m = PCA.m, e = step === 3 ? ease((t % 5) / 1.8) : step === 4 ? 1 : 0;
      g.plat(-3.7, -3.7, 7.4, 7.4, 'Mesure 1', { f: f[1] }); g.txt('top', 'Mesure 2', -3.4, 0, 0.01, 0.4);
      if (step >= 2) { const L = Math.min(3.4 / Math.abs(u[0] || 1e-9), 3.4 / Math.abs(u[1] || 1e-9)); g.line([[m[0] * 0 - u[0] * L, -u[1] * L, 0.02], [u[0] * L, u[1] * L, 0.02]], PAL.accent, 0.13); }
      const pr = AP.map(([x, y]) => { const d = x * u[0] + y * u[1]; return [d * u[0], d * u[1]]; });
      if (step >= 2) AP.forEach((p, i) => g.line([[...p, 0.02], [...pr[i], 0.02]], 'rgba(200,88,74,.7)', 0.035));
      byDepth(AP.map((p, i) => [lerp(p[0], pr[i][0], e), lerp(p[1], pr[i][1], e)])).forEach(([x, y]) => g.ball(x, y, 0.19, 0.19, PAL.sand));
      if (step >= 2) { const v = PCA.vr(A); g.plat(4.8, -1.4, 2.8, 2.8, 'Information', { f: f[2] }); g.box(5.4, -0.8, 0, 1.6, 1.6, 0.1 + v * 2.6, mix(PAL.red, PAL.green, v), { r: 0.15, top: Math.round(v * 100) + ' %', ts: 0.6 }); }
    }, { q: 'Que cherche l’ACP ?', a: ['L’axe où les données varient le plus', 'Le nombre de groupes', 'Les étiquettes manquantes'], ok: 0, why: 'Cet axe conserve le plus d’information quand on y projette les points.' });

  const IMG = ['..####..', '.#....#.', '.#.##.#.', '.#.##.#.', '.#....#.', '.#.##.#.', '.#....#.', '..####..'], px = (i, j) => IMG[i][j] === '#' ? 1 : 0.08;
  L('autoencodeur', 'L’autoencodeur', 'Un réseau obligé de résumer une image en quelques nombres, puis de la redessiner de mémoire.',
    ['Apprendre sans étiquette avec un réseau', 'Encodeur, code et décodeur', 'À quoi sert le code'], [
      S('L’idée', 'C', 'Copier, mais par un trou de serrure', p('On demande au réseau de recopier son entrée. Facile ? Non : au milieu, on le force à passer par très peu de neurones.') + p('Pour réussir, il doit découvrir ce qui compte vraiment. La bonne réponse est l’image elle-même : <b>aucune étiquette</b> n’est nécessaire.')),
      S('Encodeur', 'F', 'L’encodeur compresse', p('Des couches de plus en plus étroites résument les 64 pixels.') + fx('64 → 16 → 8 → 3 nombres') + p('Le détail inutile disparaît en route.')),
      S('Le code', 'F', 'Le code : un résumé', p('Les trois nombres du centre forment le <b>code</b>, aussi appelé représentation latente. Des images qui se ressemblent reçoivent des codes proches.')),
      S('Décodeur', 'F', 'Le décodeur reconstruit', p('Le chemin inverse élargit le code jusqu’à retrouver 64 pixels. La <b>perte</b> compare l’image rendue à l’originale.') + p('Le résultat est un peu flou : une partie du détail est perdue.')),
      S('Usages', 'R', 'À quoi ça sert ?', li('<b>Repérer une anomalie</b> : une pièce défectueuse est mal reconstruite', '<b>Nettoyer</b> une image bruitée', '<b>Compresser</b> avant un autre modèle') + p('Vous retrouverez cette idée dans les générateurs d’images : beaucoup travaillent sur un code compressé plutôt que sur les pixels.')),
    ], (g, s) => {
      const { f, t } = s, xs = [-2.6, -0.4, 1.6, 3.4], w = 0.42;
      g.pipe([[-3.4, 0, -0.2], [7.4, 0, -0.2]], { t, v: 0.2 });
      g.plat(-7.4, -2, 4, 4, 'Image', { f: f[1] }); g.grid(-7.15, -1.75, 8, 8, 0.44, px, { h: v => 0.08 + v * 0.3 });
      g.plat(-2.8, -2.6, 3.1, 5.2, 'Encodeur', { f: f[2] }); g.box(-2.4, -2.1, 0, 0.7, 4.2, 1.7, PAL.sand, { r: 0.1, right: '16' }); g.box(-1, -1.35, 0, 0.7, 2.7, 1.2, PAL.sand, { r: 0.1, right: '8' });
      g.plat(1.1, -1.7, 1.9, 3.4, 'Code', { f: f[3] }); [0.7, -0.3, 0.5].forEach((v, i) => g.ball(2.05, -1 + i * 1, 0.42, 0.42, PAL.accent, fr(v, 1), { ts: 0.36, glow: 0.3 + 0.3 * Math.sin(t * 2 + i) }));
      g.plat(3.8, -2.6, 3.1, 5.2, 'Décodeur', { f: f[4] }); g.box(4.2, -1.35, 0, 0.7, 2.7, 1.2, PAL.green, { r: 0.1, right: '8' }); g.box(5.6, -2.1, 0, 0.7, 4.2, 1.7, PAL.green, { r: 0.1, right: '16' });
      g.plat(7.6, -2, 4, 4, 'Reconstruction', { f: Math.max(f[4], f[5]) });
      const bl = (i, j) => { let a = 0, n = 0; for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) if (IMG[i + y] && IMG[i + y][j + x]) { const q = x || y ? 0.5 : 5; a += px(i + y, j + x) * q; n += q; } return a / n; }; g.grid(7.85, -1.75, 8, 8, 0.44, bl, { h: v => 0.08 + v * 0.3 });
    }, { q: 'Pourquoi l’autoencodeur n’a-t-il pas besoin d’étiquettes ?', a: ['Il devine au hasard', 'Sa cible est sa propre entrée', 'Il utilise un dictionnaire'], ok: 1, why: 'On compare la reconstruction à l’image d’origine.' });
})();
