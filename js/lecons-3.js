/* Chapitres 7 à 10 : images, texte, créer et agir, synthèse */
(function () {
  const { CH, L, S, p, fx, note, tip, li, tb, stat, sl, seg, sig, sgn } = IA, { PAL, mix, clamp, lerp, ease, fr, rng } = ISO;
  const soft = z => { const m = Math.max(...z), e = z.map(v => Math.exp(v - m)), T = e.reduce((a, b) => a + b); return e.map(v => v / T); };

  CH('images', 'Voir : les images', '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M4 18l5-4 4 3 3-3 5 4"/>');

  const SEPT = ['........', '.######.', '.....##.', '....##..', '...##...', '...##...', '...##...', '........'], sp = (i, j) => { let v = SEPT[i][j] === '#' ? 1 : 0; if (!v) [[0, 1], [0, -1], [1, 0], [-1, 0]].forEach(([a, b]) => { if (SEPT[i + a] && SEPT[i + a][j + b] === '#') v += 0.11; }); return Math.min(1, v); };
  /* Paysage fictif : ciel, soleil, colline */
  const PIC = (u, v) => { const sun = Math.hypot(u - 0.68, v - 0.32) < 0.17, hill = v > 0.66 + 0.13 * Math.sin(u * 5); return sun ? [0.98, 0.8, 0.3] : hill ? [0.3, 0.58 - v * 0.15, 0.32] : [0.45 + v * 0.45, 0.62 + v * 0.1, 0.86 - v * 0.25]; };
  const hx = c => '#' + c.map(v => Math.round(clamp(v) * 255).toString(16).padStart(2, '0')).join('');
  L('image-en-nombres', 'Comment une machine voit une image', 'Pour vous, un chiffre 7. Pour l’ordinateur, un tableau de nombres.',
    ['Pixels et valeurs', 'Les trois canaux de couleur', 'Pourquoi un réseau dense ne suffit pas'], [
      S('Des pixels', 'C', 'Une grille de petits carrés', p('Une image est une grille de <b>pixels</b>. Votre œil y voit un 7 d’un coup. La machine, elle, ne reçoit que la grille.') + p('Celle-ci mesure 8 × 8 : 64 pixels.')),
      S('Des nombres', 'F', 'Chaque pixel est un nombre', p('En niveaux de gris, une valeur va de <b>0</b> (noir) à <b>255</b> (blanc). La hauteur des blocs représente cette valeur.') + p('On divise souvent par 255 pour travailler entre 0 et 1 : l’entraînement est plus stable.')),
      S('Des couleurs', 'F', 'Trois grilles pour la couleur', p('Une image en couleur empile trois grilles : <b>rouge</b>, <b>vert</b>, <b>bleu</b>. Ce sont les <b>canaux</b>.') + fx('hauteur × largeur × 3') + stat('150 528', 'nombres pour une image couleur de 224 × 224 pixels')),
      S('Résolution', 'M', 'Plus de pixels, plus de détails', p('Changez la résolution. Moins de pixels, c’est moins de calcul, mais l’image perd son sens.'), { ctl: [sl('n', 'Pixels par côté', 3, 20, 1, 10, 0)] }),
      S('Le problème', 'T', 'Pourquoi pas un réseau dense ?', p('On pourrait aligner tous les pixels et les brancher sur un réseau dense. Deux ennuis :') + li('<b>Trop de poids</b> : 1 000 neurones sur une image de 224 × 224 en couleur, c’est 150 millions de poids.', '<b>Aucun sens de l’espace</b> : un 7 décalé de deux pixels devient un tout autre exemple.') + p('La réponse à ces deux ennuis est la <b>convolution</b>.')),
    ], (g, s) => {
      const { f, t, step, p: q } = s;
      if (step <= 2 || step === 5) {
        const e = step === 2 ? ease(t / 1.2) : step === 5 ? 0.4 : 0; g.plat(-3.9, -3.9, 7.8, 7.8, '8 × 8 pixels', { f: f[1] });
        g.grid(-3.6, -3.6, 8, 8, 0.9, sp, { h: v => 0.1 + v * 1.1 * e, lab: step === 2 ? v => String(Math.round(v * 255)) : null });
        g.fade(f[5], () => { g.plat(5.2, -5.6, 1.7, 11.2, 'À plat'); for (let i = 0; i < 16; i++) g.box(5.5, -5.3 + i * 0.67, 0, 1.1, 0.6, 0.2, mix('#3b3431', '#f2dccb', sp(Math.floor(i / 8) + 1, i % 8))); g.pipe([[3.9, 0, 0], [5.2, 0, 0]], { t }); g.tag(6, 0, 0.3, 3, 'le voisinage est perdu'); });
      } else {
        const n = step === 4 ? q.n : 10, D = 7, c = D / n;
        if (step === 3) { const e = ease(t / 1.5); [['Bleu', 2, [0.2, 0.45, 0.95]], ['Vert', 1, [0.25, 0.75, 0.35]], ['Rouge', 0, [0.95, 0.3, 0.25]]].forEach(([nm, ch, col], i) => { const z = i * 2.6 * e; if (i === 0) g.plat(-3.9, -3.9, 7.8, 7.8, '3 canaux', { f: 1 }); g.fade(i ? 0.93 : 1, () => { for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) { const v = PIC((b + 0.5) / n, (a + 0.5) / n)[ch], x = -3.5 + b * c, y = -3.5 + a * c; g.poly([[x, y, z + 0.06], [x + c, y, z + 0.06], [x + c, y + c, z + 0.06], [x, y + c, z + 0.06]], hx(col.map(k => k * v)), 'rgba(20,12,10,.5)', 0.02); } }); g.tag(3.3, -3.3, z + 0.1, 0.5, nm); }); }
        else { g.plat(-3.9, -3.9, 7.8, 7.8, n + ' × ' + n + ' × 3', { f: f[4] }); for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) g.box(-3.5 + b * c, -3.5 + a * c, 0, c * 0.96, c * 0.96, 0.14, hx(PIC((b + 0.5) / n, (a + 0.5) / n))); g.tag(0, -3.5, 0.2, 1.3, fr(n * n * 3, 0) + ' nombres'); }
      }
    }, { q: 'De quoi est faite une image couleur pour l’ordinateur ?', a: ['D’une liste de formes', 'De trois grilles de nombres', 'D’un seul nombre par pixel'], ok: 1, why: 'Une grille par canal : rouge, vert, bleu.' });

  const CI = ['.......', '.####..', '.####..', '.####..', '.####..', '.......', '.......'].map(r => [...r].map(c => c === '#' ? 1 : 0));
  const KER = [['Bords verticaux', [[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]], 1], ['Bords horizontaux', [[-1, -1, -1], [0, 0, 0], [1, 1, 1]], 1], ['Flou', [[1, 1, 1], [1, 1, 1], [1, 1, 1]], 1 / 9]];
  const conv = (K, i, j) => { let v = 0; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) v += CI[i + a][j + b] * K[1][a][b] * K[2]; return v; };
  L('convolution', 'La convolution', 'Un petit filtre glisse sur l’image et réagit quand il reconnaît son motif.',
    ['Ce qu’est un filtre', 'Le calcul à une position', 'La carte de caractéristiques', 'Des filtres appris, pas écrits'], [
      S('Le filtre', 'C', 'Une loupe de 3 × 3', p('Au lieu de regarder toute l’image, on utilise un petit tableau de poids, le <b>filtre</b> (ou noyau). Il ne voit que neuf pixels à la fois.') + p('Celui-ci cherche les <b>bords verticaux</b> : négatif à gauche, positif à droite.')),
      S('Le calcul', 'F', 'Multiplier, additionner', p('On pose le filtre sur l’image. Chaque poids multiplie le pixel situé dessous, et on additionne les neuf produits.') + p('Le total devient <b>une case</b> de la sortie. C’est une somme pondérée : un neurone qui ne regarde qu’un petit coin.')),
      S('Glisser', 'F', 'Puis on glisse partout', p('Le filtre avance d’une case et recommence. La grille obtenue est la <b>carte de caractéristiques</b> : orange là où le motif apparaît, bleue là où il apparaît inversé.') + stat('9 poids', 'réutilisés sur toute l’image, quelle que soit sa taille')),
      S('Filtres', 'M', 'Changez de filtre', p('Chaque filtre répond à une question différente. Comparez leurs cartes.'), { ctl: [seg('k', 'Filtre', KER.map(k => k[0]))] }),
      S('Bilan', 'R', 'Personne n’écrit ces filtres', p('Dans un vrai réseau, les poids des filtres partent au hasard et sont <b>appris</b> par rétropropagation. Une couche en contient des dizaines ou des centaines.') + li('Peu de poids, car ils sont partagés', 'Un motif est reconnu où qu’il soit', '<b>Pas</b> (stride) : de combien on avance', '<b>Marge</b> (padding) : bordure ajoutée pour garder la taille')),
    ], (g, s) => {
      const { k, f, t, step, p: q } = s, K = KER[q.k], n = step < 3 ? 6 : Math.floor(t * 3.2) % 34, idx = Math.min(24, n), r = step < 3 ? 1 : Math.floor(idx / 5), c = step < 3 ? 0 : idx % 5, all = step >= 4 || n >= 25, u = 0.92;
      g.pipe([[-0.6, 0, -0.2], [2.6, 0, -0.2]], { t });
      g.plat(-7.6, -3.6, 7, 7, 'Image', { f: f[1] * 0.7 });
      g.grid(-7.3, -3.3, 7, 7, u, (i, j) => 0.1 + CI[i][j] * 0.85, { lab: step === 2 ? (v, i, j) => String(CI[i][j]) : null });
      const z = step === 1 ? 1.5 + 0.12 * Math.sin(t * 2) : 0.75, X = -7.3 + c * u, Y = -3.3 + r * u;
      [[X, Y], [X + 3 * u, Y], [X, Y + 3 * u], [X + 3 * u, Y + 3 * u]].forEach(([a, b]) => g.line([[a, b, 0.12], [a, b, z]], PAL.accent, 0.04, [0.12, 0.09]));
      g.fade(0.94, () => K[1].forEach((row, i) => row.forEach((w, j) => g.box(X + j * u, Y + i * u, z, u * 0.95, u * 0.95, 0.16, w ? mix(sgn(w), '#ffffff', 0.12) : PAL.grey, { top: K[2] < 1 ? '1/9' : fr(w, 0), ts: 0.38 }))));
      g.plat(2.6, -2.6, 5.2, 5.2, 'Carte de caractéristiques', { f: Math.max(f[2], f[3], f[4]) });
      for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { const on = step === 1 ? 0 : step === 2 ? i === 1 && j === 0 && t > 1 : all || i * 5 + j <= idx, v = on ? conv(K, i, j) : 0, m = K[2] < 1 ? v : v / 3; g.box(2.9 + j * u, -2.3 + i * u, 0, u * 0.94, u * 0.94, on ? 0.1 + Math.abs(m) * 0.9 : 0.05, on ? (m >= 0 ? mix(PAL.white, PAL.coral, m) : mix(PAL.white, PAL.blue, -m)) : '#8f827a', on ? { top: fr(v, K[2] < 1 ? 1 : 0), ts: 0.38 } : {}); }
    }, { q: 'Pourquoi une convolution a-t-elle si peu de poids ?', a: ['Elle réutilise le même petit filtre partout', 'Elle ignore la couleur', 'Elle ne sert que sur de petites images'], ok: 0, why: 'Le partage des poids : neuf valeurs suffisent, quelle que soit la taille de l’image.' });

  const PO = [[1, 3, 2, 0], [5, 2, 1, 1], [0, 1, 7, 3], [2, 4, 2, 6]];
  L('dans-un-cnn', 'Dans un réseau convolutif', 'Convolution, réduction, encore et encore : des bords aux formes, des formes aux objets.',
    ['L’enchaînement des couches', 'Le pooling', 'Du simple au complexe', 'La décision finale'], [
      S('La chaîne', 'C', 'Une chaîne de couches', p('Un <b>réseau convolutif</b> (CNN) alterne deux gestes : repérer des motifs, puis réduire la taille.') + p('En avançant, les cartes deviennent plus <b>petites</b> mais plus <b>nombreuses</b> : moins de « où », plus de « quoi ».')),
      S('Pooling', 'F', 'Le pooling : garder le plus fort', p('Le <b>max pooling</b> découpe la carte en carrés de 2 × 2 et ne garde que la plus grande valeur.') + p('La carte est quatre fois plus légère, et un motif décalé d’un pixel donne presque le même résultat.')),
      S('Hiérarchie', 'F', 'Des bords aux objets', li('Premières couches : bords, taches de couleur', 'Couches du milieu : textures, coins, courbes', 'Dernières couches : œil, oreille, roue') + p('Personne n’a demandé cet ordre. Il apparaît de lui-même, car il aide à faire baisser la perte.')),
      S('Décider', 'F', 'La décision', p('Les dernières cartes sont mises à plat et passent dans une couche dense, puis <b>softmax</b> : chat 92 %, chien 6 %, oiseau 2 %.') + note('Valeurs d’exemple.')),
      S('Bilan', 'R', 'Au-delà de l’étiquette', tb(['Tâche', 'Sortie'], ['Classification', 'Une étiquette'], ['Détection', 'Des cadres autour des objets'], ['Segmentation', 'Une étiquette par pixel']) + tip('<b>Transfert</b> : repartez d’un réseau déjà entraîné et n’ajustez que la fin. Quelques centaines d’images peuvent alors suffire.')),
    ], (g, s) => {
      const { f, t } = s;
      g.pipe([[-8.4, 0, -0.2], [9.6, 0, -0.2]], { t, v: 0.16 });
      const map = (x, w, n, col, seed) => { for (let i = 0; i < n; i++) { const X = x + i * 0.42; g.box(X, -w / 2, 0, 0.26, w, w, mix(col, '#ffffff', i % 2 * 0.18)); const m = 4, c = w / m; for (let a = 0; a < m; a++) for (let b = 0; b < m; b++) if (i === n - 1) { const v = 0.5 + 0.5 * Math.sin(seed + a * 2.1 + b * 3.7 + t * 0.8); g.poly([[X + 0.26, w / 2 - b * c, a * c], [X + 0.26, w / 2 - (b + 1) * c, a * c], [X + 0.26, w / 2 - (b + 1) * c, (a + 1) * c], [X + 0.26, w / 2 - b * c, (a + 1) * c]], mix(mix(col, '#40241a', 0.35), '#fff2e6', v), 'rgba(40,24,18,.5)', 0.02); } } };
      g.plat(-9.4, -2.2, 2, 4.4, 'Image', { f: f[1] * 0.7 }); { const n = 9, w = 3.4, c = w / n; g.box(-8.6, -w / 2, 0, 0.26, w, w, PAL.dark); for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) g.poly([[-8.34, w / 2 - b * c, w - a * c], [-8.34, w / 2 - (b + 1) * c, w - a * c], [-8.34, w / 2 - (b + 1) * c, w - (a + 1) * c], [-8.34, w / 2 - b * c, w - (a + 1) * c]], hx(PIC((b + 0.5) / n, (a + 0.5) / n))); }
      g.plat(-6.6, -2.1, 2.6, 4.2, 'Convolution', { f: f[3] }); map(-6.2, 3, 3, PAL.coral, 1);
      g.plat(-3.3, -1.6, 2.6, 3.2, 'Pooling', { f: f[2] }); map(-2.9, 1.9, 3, PAL.sand, 2);
      g.plat(0, -1.6, 3.2, 3.2, 'Convolution', { f: f[3] }); map(0.35, 1.8, 5, PAL.coral, 3);
      g.plat(3.9, -1.2, 3.2, 2.4, 'Pooling', { f: f[2] }); map(4.25, 1.1, 5, PAL.sand, 4);
      g.plat(7.8, -2.2, 3.4, 4.4, 'Décision', { f: f[4] }); [['chat', 0.92], ['chien', 0.06], ['oiseau', 0.02]].forEach(([n, v], i) => g.box(8.3, -1.9 + i * 1.3, 0, 2.4, 1.1, 0.35 + v * 1.7, i ? PAL.grey : PAL.green, { r: 0.1 })); [['chat', 0.92], ['chien', 0.06], ['oiseau', 0.02]].forEach(([n, v], i) => g.txt('flat', n + ' ' + Math.round(v * 100) + ' %', 9.5, -1.35 + i * 1.3, 0.35 + v * 1.7, 0.42, { max: 2.1 }));
      g.fade(f[2], () => { g.plat(-3.6, 3.4, 8.4, 4.6, 'Max pooling 2 × 2', { f: 1 }); const w = Math.floor(t) % 4; PO.forEach((r, i) => r.forEach((v, j) => { const z = Math.floor(i / 2) * 2 + Math.floor(j / 2), on = z === w, M = Math.max(...[0, 1, 2, 3].map(q => PO[(z >> 1) * 2 + (q >> 1)][(z & 1) * 2 + (q & 1)])); g.box(-3.3 + j * 0.98, 3.7 + i * 0.98, 0, 0.92, 0.92, 0.12 + (on ? 0.25 : 0), on ? (v === M ? PAL.coral : PAL.sand) : PAL.grey, { top: String(v), ts: 0.45 }); })); g.txt('flat', '→', 1.3, 5.6, 0, 0.8);[5, 2, 4, 7].forEach((v, z) => g.box(2.1 + (z & 1) * 1.2, 4.5 + (z >> 1) * 1.2, 0, 1.1, 1.1, 0.12 + (z === w ? 0.25 : 0), z === w ? PAL.coral : PAL.grey, { top: String(v), ts: 0.5 })); });
      g.fade(f[3], () => { g.tag(-5.4, 0, 3, 0.9, 'bords'); g.tag(1.4, 0, 1.8, 1.5, 'textures, formes'); g.tag(5.2, 0, 1.1, 2.1, 'parties d’objets'); });
    }, { q: 'Que fait un max pooling 2 × 2 ?', a: ['Il garde la plus grande valeur de chaque carré', 'Il ajoute des pixels', 'Il choisit la classe finale'], ok: 0, why: 'La carte devient quatre fois plus petite en gardant les réponses les plus fortes.' });

  CH('texte', 'Lire : le texte', '<path d="M4 6V4h16v2M12 4v16M9 20h6"/>');

  const TK = ['Le', 'chat', 'dort', 'sur', 'le', 'can', 'apé'], ID = [412, 5021, 8730, 97, 38, 611, 2954], EMB = Array.from({ length: 7 }, (_, i) => { const r = rng(40 + i); return Array.from({ length: 5 }, () => r() * 2 - 1); });
  L('tokens-et-embeddings', 'Tokens et embeddings', 'Un réseau ne lit pas des mots, seulement des nombres. Il faut donc traduire, sans perdre le sens.',
    ['Découper un texte en tokens', 'Donner un vecteur à chaque token', 'Une carte où la distance a un sens'], [
      S('Découper', 'C', 'Le texte devient des tokens', p('On découpe la phrase en morceaux, les <b>tokens</b>. Un mot courant en forme un seul ; un mot rare est coupé en plusieurs, comme « can » + « apé ».') + p('Ainsi, un vocabulaire limité peut écrire n’importe quel mot, même inventé.')),
      S('Numéroter', 'F', 'Chaque token a un numéro', p('Le vocabulaire est une liste fixe, souvent de 30 000 à plus de 200 000 tokens. Chacun y a sa place, son <b>identifiant</b>.') + p('Mais ce numéro ne dit rien du sens : 5021 n’est pas « plus » que 97.') + note('Le découpage et les numéros de la scène sont des exemples : chaque modèle a les siens.')),
      S('Vecteurs', 'F', 'Le numéro devient un vecteur', p('Chaque token est remplacé par une liste de nombres apprise : son <b>embedding</b>. Des centaines, parfois des milliers de valeurs.') + p('Au départ, elles sont au hasard. L’entraînement les ajuste comme n’importe quels poids.')),
      S('Le sens', 'E', 'Une carte du sens', p('Les mots utilisés dans des contextes proches finissent <b>proches</b> sur la carte. Les animaux d’un côté, les villes de l’autre.') + p('Certaines directions prennent même un sens :') + fx('roi − homme + femme ≈ reine') + note('Carte simplifiée en deux dimensions, positions illustratives.')),
      S('Bilan', 'R', 'Ce qu’il faut retenir', li('Texte → tokens → identifiants → vecteurs', 'Proximité sur la carte = usage semblable', 'L’<b>ordre</b> des mots est ajouté à part : c’est l’encodage de position') + p('Un problème demeure : « avocat » a le même vecteur au tribunal et dans une salade. L’<b>attention</b> va régler cela.')),
    ], (g, s) => {
      const { k, f, t, step } = s;
      if (step === 4) {
        const M = [['chat', -2.4, -1.9, 0], ['chien', -1.2, -2.6, 0], ['lion', -2.8, -0.6, 0], ['Dakar', 2.4, -2.4, 1], ['Paris', 1.4, -1.3, 1], ['Lima', 2.8, -0.9, 1], ['homme', -2, 1.2, 2], ['femme', -2, 2.8, 2], ['roi', 1.2, 1.2, 2], ['reine', 1.2, 2.8, 2]], e = ease((t - 0.6) / 1.2);
        g.plat(-3.8, -3.6, 7.6, 7.2, 'Espace des sens', { f: 1 }); [[-2.1, -1.7, 1.45], [2.2, -1.5, 1.35]].forEach(([x, y, r]) => g.ring(x, y, r, PAL.accent, 0.05, [0.18, 0.13]));
        const ar = (a, b) => { const q = [lerp(a[0], b[0], e), lerp(a[1], b[1], e), 0.03]; g.line([[...a, 0.03], q], PAL.ink, 0.08); g.dot(q, 0.1, PAL.accent); }; ar([-2, 1.2], [-2, 2.6]); ar([1.2, 1.2], [1.2, 2.6]);
        M.sort((a, b) => a[1] + a[2] - b[1] - b[2]).forEach(([n, x, y, c]) => { g.ball(x, y, 0.24, 0.24, [PAL.coral, PAL.blue, PAL.sand][c]); g.tag(x, y, 0.45, 0.3, n, { s: 0.27 }); }); return;
      }
      g.plat(-1.2, -5.2, 2.6, 10.4, 'Tokens', { f: f[1] }); g.fade(k[2], () => g.plat(2.6, -5.2, 2.6, 10.4, 'Identifiants', { f: f[2] })); g.fade(k[3], () => g.plat(6.4, -5.2, 4.6, 10.4, 'Embeddings', { f: f[3] }));
      const gap = step === 1 ? 0.1 + 0.3 * ease(t / 1.2) : 0.4;
      TK.map((w, i) => [w, i]).reverse().forEach(([w, i]) => { const y = -0.6 + (3 - i) * (1.02 + gap), c = [PAL.sand, PAL.coral, PAL.green, PAL.grey, PAL.sand, PAL.blue, PAL.blue][i];
        g.box(-0.7, y, 0, 1.6, 1.15, 0.45, c, { r: 0.12, top: w, ts: 0.5 });
        g.fade(k[2], () => { g.line([[1.4, y + 0.55, 0], [2.6, y + 0.55, 0]], PAL.accent, 0.07); g.box(3.1, y, 0, 1.6, 1.15, 0.3, PAL.grey, { r: 0.12, top: String(ID[i]), ts: 0.46 }); });
        g.fade(k[3], () => { g.line([[5.2, y + 0.55, 0], [6.4, y + 0.55, 0]], PAL.accent, 0.07); EMB[i].forEach((v, j) => g.box(6.7 + j * 0.82, y + 0.1, 0, 0.74, 0.95, 0.12 + Math.abs(v) * 0.75 * (step === 3 ? ease(t - j * 0.12) : 1), sgn(v), { top: fr(v, 1), ts: 0.27 })); });
      });
    }, { q: 'Que signifie la proximité de deux embeddings ?', a: ['Les mots ont la même longueur', 'Les mots s’emploient dans des contextes proches', 'Les mots se suivent dans l’alphabet'], ok: 1, why: 'Les vecteurs sont appris à partir de l’usage des mots.' });

  const AT = ['Le', 'chat', 'dort', 'car', 'il', 'est', 'fatigué'], AS = [[2, 1.6, 0, 0, 0, 0, 0], [1.1, 2, 1.3, 0, 0.6, 0, 0.9], [0, 2, 1.6, 0.3, 0.2, 0, 1.2], [0, 0.4, 1.4, 1.2, 0.2, 0.5, 1], [0, 3, 1.1, 0.2, 0.9, 0.3, 0.6], [0, 0.6, 0, 0.3, 1.8, 1.2, 1.7], [0, 2, 1.3, 0.2, 1.2, 0.9, 1.6]], AW = AS.map(soft);
  L('attention', 'L’attention', 'Chaque mot regarde les autres et décide lesquels comptent pour comprendre son propre sens.',
    ['Pourquoi le contexte est nécessaire', 'Requête, clé et valeur', 'Lire une carte d’attention', 'Plusieurs têtes en parallèle'], [
      S('Le contexte', 'C', 'Qui est « il » ?', p('« Le chat dort car <b>il</b> est fatigué. » Vous savez que « il » désigne le chat. Pour la machine, « il » n’est qu’un vecteur, le même dans toutes les phrases.') + p('L’<b>attention</b> permet à chaque mot de puiser du sens dans les autres.')),
      S('Q, K, V', 'F', 'Requête, clé, valeur', p('Chaque mot produit trois vecteurs :') + li('<b>Requête</b> : ce que je cherche', '<b>Clé</b> : ce que je propose', '<b>Valeur</b> : ce que je transmets si l’on me choisit') + p('Comme dans une bibliothèque : votre question, l’étiquette au dos des livres, puis leur contenu.')),
      S('Les scores', 'F', 'Comparer, puis mélanger', p('La requête de « il » est comparée à toutes les clés. <b>Softmax</b> transforme les scores en poids. Le nouveau vecteur de « il » est le mélange des valeurs selon ces poids.') + fx('attention = softmax(Q·Kᵀ / √d) · V') + p('Ici, « il » se tourne surtout vers <b>chat</b>.')),
      S('La carte', 'M', 'La carte complète', p('Tous les mots font ce calcul en même temps. Choisissez le mot qui regarde : chaque ligne totalise 100 %.') + note('Les poids sont des valeurs d’exemple, choisies pour être lisibles.'), { ctl: [seg('w', 'Mot qui regarde', AT, 4)] }),
      S('Plusieurs têtes', 'R', 'Plusieurs regards à la fois', p('Une couche fait ce calcul plusieurs fois en parallèle, avec des poids différents : ce sont les <b>têtes</b>. L’une peut suivre la grammaire, une autre les pronoms, une autre les mots voisins.') + p('Quand le modèle écrit, on lui <b>masque</b> les mots suivants : il ne peut regarder que vers la gauche.')),
    ], (g, s) => {
      const { f, t, step, p: q } = s, w = step === 4 ? q.w : 4, P = i => [-0.65, (3 - i) * 1.7, 0];
      if (step === 4) {
        g.plat(-4.4, -4.4, 8.6, 8.6, 'Qui regarde qui', { f: 1 });
        AT.forEach((n, i) => { g.txt('flat', n === 'il' ? '« il »' : n, -3.75, -3.45 + i * 1.15, 0, 0.36, { max: 1.05, c: i === w ? '#9c4526' : PAL.ink }); g.txt('top', n, -2.62 + i * 1.0, 4.95, -0.5, 0.4, { al: 'center', c: g.dark ? '#f0e8e2' : '#3a2e28' }); });
        AW.forEach((r, i) => r.forEach((v, j) => g.box(-3.1 + j * 1.0, -4 + i * 1.15, 0, 0.92, 1.05, 0.06 + v * 1.7 * ease(t * 1.2 - j * 0.1), i === w ? mix(PAL.sand, PAL.accent, v * 1.6) : mix('#b9aca3', PAL.coral, v * 0.8), i === w ? { top: String(Math.round(v * 100)), ts: 0.4 } : {}))); return;
      }
      const nh = step === 5 ? 3 : 1; g.plat(-1.6, -6.4, 3.2, 12.8, 'La phrase', { f: f[1] * 0.6 });
      const arc = (j, a, c, h) => { if (j === w) return; const A = P(w), B = P(j), pts = Array.from({ length: 25 }, (_, i) => { const u = i / 24; return [lerp(A[0], B[0], u) + 0.65, lerp(A[1], B[1], u), 0.6 + Math.sin(u * Math.PI) * h * (0.6 + Math.abs(j - w) * 0.42)]; }); g.line(pts, mix(c, '#1c1310', 0.5), a * 0.5 + 0.07); g.line(pts, c, a * 0.5 + 0.02); const u = (t * 0.5 + j * 0.13) % 1; g.dot(g.along(pts.slice().reverse(), u), 0.05 + a * 0.16, PAL.white); };
      AT.map((n, i) => [n, i]).reverse().forEach(([n, i]) => { const [x, y] = P(i), hot = i === w ? 1 : step >= 3 ? AW[w][i] * 1.3 : 0; g.box(x - 0.45, y - 0.7, 0, 2.2, 1.4, 0.5 + hot * 0.3, i === w ? PAL.accent : mix(PAL.grey, PAL.coral, hot), { r: 0.14, top: n, ts: 0.52 }); });
      if (step === 1) { arc(1, 0.3, PAL.accent, 1); g.tag(-0.2, P(4)[1], 0.9, 1.9, 'je désigne qui ?'); }
      if (step === 2) { g.tag(-0.2, P(4)[1], 0.9, 1.9, 'Requête : un nom masculin ?', { c: '#f6d3cc' }); g.tag(-0.2, P(1)[1], 0.6, 1.4, 'Clé : nom, masculin', { c: '#f3e2b9' }); g.tag(-0.2, P(1)[1], 0.6, 2.2, 'Valeur : animal, vivant', { c: '#d8eadb' }); }
      if (step === 3) AT.forEach((_, j) => { arc(j, AW[w][j], PAL.accent, 1); if (AW[w][j] > 0.05 && j !== w) g.tag(P(j)[0], P(j)[1], 0.6, 0.4, Math.round(AW[w][j] * 100) + ' %', { s: 0.27 }); });
      if (step === 5) [PAL.accent, PAL.blue, PAL.green].slice(0, nh).forEach((c, h) => AT.forEach((_, j) => { const v = soft(AS[w].map((a, i) => h === 0 ? a : h === 1 ? -Math.abs(i - w + 1) * 1.6 : (i > 4 ? 2.4 : 0)))[j]; if (v > 0.07) arc(j, v * 0.8, c, 0.7 + h * 0.45); }));
    }, { q: 'Dans l’attention, à quoi servent les poids obtenus par softmax ?', a: ['À trier les mots', 'À doser le mélange des valeurs', 'À supprimer des mots'], ok: 1, why: 'Le nouveau vecteur est une moyenne des valeurs, pondérée par l’attention.' });

  L('transformer', 'Le transformer', 'L’attention, un petit réseau, et on recommence. Cette pile est au cœur des grands modèles de langage.',
    ['Les étages d’un transformer', 'Attention puis réflexion', 'Pourquoi il a remplacé les anciens modèles'], [
      S('La pile', 'C', 'Une pile de blocs identiques', p('Le <b>transformer</b>, présenté en 2017, empile des blocs identiques. Les vecteurs entrent en bas et ressortent en haut, enrichis à chaque étage.') + p('Leur nombre et leur taille ne changent pas : un vecteur par token, du début à la fin.')),
      S('Attention', 'F', 'Étape 1 : communiquer', p('La couche d’<b>attention</b> fait circuler l’information <b>entre</b> les tokens. « il » apprend qu’il désigne le chat.')),
      S('Réseau', 'F', 'Étape 2 : réfléchir', p('Un petit réseau dense traite ensuite chaque token <b>séparément</b>. Il digère ce que l’attention vient d’apporter.') + p('Une grande partie des paramètres du modèle se trouve ici.')),
      S('Raccourcis', 'F', 'Les raccourcis', p('Autour de chaque étape, un <b>raccourci</b> ajoute l’entrée à la sortie. Chaque bloc n’apprend qu’une petite correction.') + fx('sortie = entrée + bloc(entrée)') + p('Grâce à lui, le gradient redescend sans s’éteindre, même à travers des dizaines de blocs.')),
      S('Bilan', 'R', 'Pourquoi il a tout changé', tb(['Avant : réseaux récurrents', 'Transformer'], ['Lit mot après mot', 'Lit tout en parallèle'], ['Oublie le début', 'Relie deux mots éloignés']) + p('Le parallélisme a permis d’entraîner sur d’immenses quantités de texte. La même architecture sert aujourd’hui aux images, au son et aux protéines.')),
    ], (g, s) => {
      const { f, t, step } = s, o = Math.max(f[2], f[3], f[4]), G = 1.05 + o * 0.55; g.plat(-2.9, -2.9, 5.8, 5.8, 'Embeddings + position', { f: f[1] });
      const lay = [['Attention', PAL.coral, 2], ['Réseau dense', PAL.sand, 3], ['Attention', PAL.coral, 2], ['Réseau dense', PAL.sand, 3], ['Attention', PAL.coral, 2], ['Réseau dense', PAL.sand, 3]], H = lay.length * G + 0.9, col = (z0, z1) => [-1.6, -0.55, 0.5, 1.55].forEach(y => g.line([[2.5, y, z0], [2.5, y, z1]], PAL.accent, 0.08));
      for (let i = 0; i < 4; i++) g.box(-2.2 + i * 1.12, -1.6, 0, 0.95, 3.2, 0.3, [PAL.grey, PAL.blue, PAL.green, PAL.grey][i], { r: 0.1 });
      lay.forEach(([n, c, st], i) => { const z = 0.75 + i * G, hot = f[st]; g.box(-2.3, -2.3, z, 4.6, 4.6, 0.62, mix(hot ? mix(c, '#ffffff', 0.14 * hot * (1 + Math.sin(t * 3))) : c, '#8d8079', st === 2 ? f[3] * 0.75 : f[2] * 0.75), { r: 0.25, left: n, ls: 0.4 }); });
      g.box(-2.3, -2.3, 0.75 + lay.length * G, 4.6, 4.6, 0.5, PAL.green, { r: 0.25, left: 'Mot suivant', ls: 0.36 });
      const up = (t * 0.35) % 1; [-1.5, -0.5, 0.5, 1.5].forEach((v, i) => g.dot([2.42, v, 0.3 + up * H], 0.1, [PAL.white, PAL.blue, PAL.green, PAL.white][i]));
      g.fade(f[4], () => { for (let i = 0; i < 6; i++) { const z = 0.75 + i * G, pts = [[2.3, -2.1, z - 0.2], [3.3, -2.1, z - 0.2], [3.3, -2.1, z + G - 0.35], [2.3, -2.1, z + G - 0.35]]; g.pipe(pts, { w: 0.09, t: t + i * 0.2 }); } });
      g.fade(f[2], () => g.tag(0, -2.2, 0.75 + 5 * G, 1.6 + G, 'les tokens communiquent', { s: 0.42 })); g.fade(f[3], () => g.tag(0, -2.2, 0.75 + 6 * G, 1.2, 'chacun est traité seul', { s: 0.42 })); g.fade(f[1], () => g.tag(2.3, -2.3, 3.5, 0.9, '× N blocs')); g.fade(f[5], () => g.tag(0, -2.2, 0.75 + 6 * G, 1.2, 'tout est lu en parallèle', { s: 0.42 }));
    }, { q: 'Quel est le rôle de l’attention dans un bloc de transformer ?', a: ['Faire communiquer les tokens entre eux', 'Compresser le texte', 'Choisir la langue'], ok: 0, why: 'Le réseau dense qui suit traite, lui, chaque token séparément.' });

  const NX = [['canapé', 2.6], ['lit', 2.1], ['tapis', 1.9], ['toit', 1.2], ['frigo', -0.6], ['nuage', -1.4]], GEN = [['Le chat dort sur le', 0], ['Le chat dort sur le canapé', 1], ['Le chat dort sur le canapé du', 2], ['Le chat dort sur le canapé du salon', 3], ['Le chat dort sur le canapé du salon.', 4]];
  L('comment-ecrit-un-llm', 'Comment écrit un LLM', 'Un grand modèle de langage devine le mot suivant. Puis il recommence, un token à la fois.',
    ['Prédire le token suivant', 'Régler la température', 'D’un prédicteur à un assistant', 'Pourquoi il se trompe avec aplomb'], [
      S('Deviner', 'C', 'Deviner la suite', p('Un <b>LLM</b> (grand modèle de langage) reçoit un texte et donne une probabilité à chaque token du vocabulaire pour la place suivante.') + p('Pour bien deviner, il a dû apprendre la grammaire, des faits, des styles. La bonne réponse est le texte lui-même : c’est de l’apprentissage <b>auto-supervisé</b>.')),
      S('Température', 'M', 'Réglez la température', p('Le modèle tire un token au sort selon ces probabilités. La <b>température</b> règle l’audace du tirage.') + li('Basse : presque toujours le favori', 'Haute : des choix surprenants, parfois absurdes'), { ctl: [sl('T', 'Température', 0.1, 3, 0.1, 1, 1)] }),
      S('Répéter', 'F', 'Un token après l’autre', p('Le token choisi est ajouté au texte, et tout le texte repasse dans le modèle. Le paragraphe entier s’écrit ainsi.') + p('La quantité de texte qu’il peut relire est sa <b>fenêtre de contexte</b>. Ce qui en sort est oublié.')),
      S('Assistant', 'F', 'Du prédicteur à l’assistant', li('<b>Pré-entraînement</b> : deviner la suite d’immenses quantités de texte', '<b>Ajustement</b> : imiter de bons exemples de réponses', '<b>Renforcement</b> : préférer les réponses jugées meilleures') + p('Sans les deux dernières étapes, une question pourrait simplement être suivie… d’une autre question.')),
      S('Limites', 'T', 'Plausible n’est pas vrai', p('Le modèle cherche une suite <b>vraisemblable</b>. Quand il ne sait pas, il peut inventer un fait, une date ou une source avec aplomb : c’est une <b>hallucination</b>.') + tip('Vérifiez les faits importants. Donnez-lui des documents fiables à consulter : cette méthode s’appelle le RAG.')),
    ], (g, s) => {
      const { f, t, step, p: q } = s, P = soft(NX.map(n => n[1] / (step === 2 ? q.T : 1))), gi = step === 3 ? Math.min(4, Math.floor((t * 0.8) % 6.5)) : 0;
      g.pipe([[-3.4, 0, -0.2], [-1.6, 0, -0.2]], { t }); g.pipe([[1.6, 0, -0.2], [3.6, 0, -0.2]], { t: t + 0.5 });
      if (step === 3) g.pipe([[5, 3.6, -0.2], [5, 5.4, -0.2], [-5, 5.4, -0.2], [-5, 1.6, -0.2]], { t, v: 0.25 });
      g.plat(-8.6, -1.6, 5.2, 3.2, 'Texte', { f: Math.max(f[1], f[3]) }); g.box(-8.2, -0.4, 0, 4.4, 0.3, 1.9, PAL.white); { const W = GEN[gi][0].split(' '), rows = []; W.forEach(w => { const l = rows[rows.length - 1]; if (l && (l + ' ' + w).length < 16) rows[rows.length - 1] = l + ' ' + w; else rows.push(w); }); rows.forEach((r, i) => g.txt('left', r, -7.95, -0.1, 1.5 - i * 0.5, 0.42, { al: 'left', c: i === rows.length - 1 && gi ? '#a5481d' : PAL.ink })); }
      g.plat(-1.6, -1.6, 3.2, 3.2, 'LLM', { f: f[4] }); for (let i = 0; i < 4; i++) g.box(-1.1, -1.1, i * 0.55, 2.2, 2.2, 0.42, i % 2 ? PAL.sand : PAL.coral, { r: 0.18 });
      g.plat(3.6, -3.6, 3, 7.2, 'Token suivant', { f: Math.max(f[1], f[2]) }); const G2 = [null, ['du', 'de', 'et', 'rouge', 'qui', 'vert'], ['salon', 'voisin', 'bureau', 'coin', 'hall', 'train'], ['.', ',', 'et', 'bleu', 'où', 'car'], ['fin', '', '', '', '', '']][gi];
      NX.forEach(([n], i) => { const v = gi === 4 ? (i ? 0 : 1) : P[i], lab = G2 ? G2[i] : n; g.box(4.1, -3.25 + i * 1.12, 0, 1.5, 0.98, 0.08 + v * 3.2, i === 0 ? PAL.accent : PAL.grey, { r: 0.1, top: v < 0.005 ? '' : Math.round(v * 100) + ' %', ts: 0.38 }); g.txt('top', lab, 6.12, -2.76 + i * 1.12, 0, 0.3, { max: 1.05 }); });
      g.fade(f[4], () => ['Pré-entraînement', 'Ajustement', 'Renforcement'].forEach((n, i) => g.tag(0, 0, 2.1, 0.6 + (2 - i) * 0.75, (i + 1) + '  ' + n)));
      g.fade(f[5], () => g.tag(0, 0, 2.1, 1.1, 'vraisemblable ≠ vrai', { s: 0.38 }));
    }, { q: 'Que fait une température très basse ?', a: ['Le modèle choisit presque toujours le token favori', 'Le modèle répond plus vite', 'Le modèle devient plus créatif'], ok: 0, why: 'Les écarts entre probabilités se creusent en faveur du premier.' });

  CH('creer-agir', 'Créer et agir', '<path d="M12 3l1.900 5.600L19.500 10.500l-5.600 1.900L12 18l-1.900-5.600L4.500 10.500l5.600-1.900z"/><path d="M19 16v4M17 18h4"/>');

  const NZ = (() => { const r = rng(77); return Array.from({ length: 144 }, () => [r(), r(), r()]); })();
  L('modeles-de-diffusion', 'Créer des images : la diffusion', 'On apprend à une machine à nettoyer du bruit. Puis on lui donne du bruit pur, et une image apparaît.',
    ['Détruire une image avec du bruit', 'Apprendre à débruiter', 'Générer depuis le hasard', 'Guider avec du texte'], [
      S('Le bruit', 'M', 'Détruire est facile', p('On prend une image et on y ajoute du <b>bruit</b>, un peu plus à chaque étape. À la fin, il ne reste que du hasard.') + p('Faites glisser le curseur : à partir de quand ne reconnaissez-vous plus rien ?'), { ctl: [sl('n', 'Bruit (%)', 0, 100, 1, 35, 0)] }),
      S('Débruiter', 'F', 'Apprendre à revenir', p('On montre au réseau une image bruitée et on lui demande : <b>quel bruit a été ajouté ?</b>') + p('Comme c’est nous qui l’avons ajouté, nous connaissons la réponse. La perte compare le bruit deviné au vrai bruit, sur un très grand nombre d’images.')),
      S('Générer', 'F', 'Partir du hasard', p('On donne du bruit pur au réseau entraîné. Il en retire un peu, puis encore un peu. En quelques dizaines d’étapes, une image <b>nouvelle</b> se dessine.') + p('Un autre bruit de départ donnera une autre image.') + note('La scène mélange une image connue et du bruit pour montrer l’idée. Aucun vrai modèle ne tourne ici.')),
      S('Le texte', 'F', 'Guidé par vos mots', p('Le texte est transformé en vecteurs, puis relié à l’image par de l’<b>attention</b>. À chaque étape, le débruitage est poussé vers ce que décrit la phrase.') + p('Beaucoup de modèles travaillent sur un <b>code compressé</b>, comme celui de l’autoencodeur : c’est bien plus rapide.')),
      S('Bilan', 'R', 'Ce qu’il faut retenir', li('Entraînement : ajouter du bruit, apprendre à le reconnaître', 'Génération : partir du bruit, le retirer pas à pas', 'Le texte oriente chaque étape') + tip('Une image générée peut sembler être une photo. Signalez-la comme telle quand vous la partagez.')),
    ], (g, s) => {
      const { f, t, step, p: q } = s, N = 12, pic = (x, y, sz, a, z = 0, h = 0.14) => { const c = sz / N; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const b = PIC((j + 0.5) / N, (i + 0.5) / N), r = NZ[i * N + j]; g.box(x + j * c, y + i * c, z, c * 0.97, c * 0.97, h + a * r[0] * 0.35, hx(b.map((v, k) => lerp(v, r[k], a)))); } };
      if (step === 1) { g.plat(-3.7, -3.7, 7.4, 7.4, 'Bruit : ' + q.n + ' %', { f: 1 }); pic(-3.4, -3.4, 6.8, q.n / 100); return; }
      if (step === 2) { g.pipe([[-3, 0, -0.2], [4, 0, -0.2]], { t }); g.plat(-7, -2, 4, 4, 'Image bruitée'); pic(-6.7, -1.7, 3.4, 0.6); g.plat(-1.8, -1.8, 3.6, 3.6, 'Réseau', { f: 1 }); g.net({ L: [3, 2, 3], x: -1.1, y: 0, dx: 1.1, dy: 0.95, r: 0.27, col: l => [PAL.sand, PAL.coral, PAL.green][l], pulse: (t * 0.9) % 2.3 }); g.plat(3, -2, 4, 4, 'Bruit deviné'); { const c = 3.4 / N; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const r = NZ[i * N + j]; g.box(3.3 + j * c, -1.7 + i * c, 0, c * 0.97, c * 0.97, 0.1 + r[0] * 0.3, hx(r)); } } return; }
      const c = Math.min(1, (t % 7) / 5), a = step === 5 ? 0 : 1 - ease(c);
      if (step < 5) { g.plat(-3.4, -3.4, 6.8, 6.8, 'Étape ' + Math.round(c * 30) + ' / 30', { f: f[3] }); pic(-3.1, -3.1, 6.2, a); }
      else { [1, 0.66, 0.33, 0].forEach((v, i) => { if (i) g.pipe([[-8 + i * 4.3 - 0.9, 0, -0.2], [-8 + i * 4.3, 0, -0.2]], { t }); g.plat(-8 + i * 4.3, -1.75, 3.4, 3.5, ['Bruit pur', '', '', 'Image'][i], { f: i === 3 ? 1 : 0 }); pic(-7.75 + i * 4.3, -1.5, 3, v); }); }
      g.fade(f[4], () => { g.pipe([[-5.2, 0, -0.2], [-3.4, 0, -0.2]], { t }); g.plat(-9.4, -1.4, 4.2, 2.8, 'Votre texte', { f: 1 }); ['coucher', 'de soleil', 'colline'].forEach((w, i) => g.box(-9 + i * 1.2, -0.9, 0, 1.05, 1.8, 0.35, [PAL.coral, PAL.sand, PAL.green][i], { r: 0.1, top: w, ts: 0.42 })); });
    }, { q: 'Que prédit le réseau d’un modèle de diffusion pendant l’entraînement ?', a: ['Le bruit ajouté à l’image', 'Le nom de l’image', 'La taille de l’image'], ok: 0, why: 'Savoir reconnaître le bruit permet ensuite de le retirer.' });

  const RW = 5, RH = 4, GOAL = [0, 4], TRAP = [[1, 3], [2, 1]], isT = (i, j) => TRAP.some(a => a[0] === i && a[1] === j), DIR = [[0, 1, '→'], [-1, 0, '↑'], [1, 0, '↓'], [0, -1, '←']];
  const VI = (() => { let V = Array.from({ length: RH }, () => Array(RW).fill(0)); const H = [V]; const st = (i, j, [a, b]) => { const y = clamp(i + a, 0, RH - 1), x = clamp(j + b, 0, RW - 1); return [y, x, y === GOAL[0] && x === GOAL[1] ? 1 : isT(y, x) ? -1 : 0]; }; const end = (i, j) => (i === GOAL[0] && j === GOAL[1]) || isT(i, j); for (let n = 0; n < 14; n++) { V = V.map((r, i) => r.map((_, j) => end(i, j) ? 0 : Math.max(...DIR.map(d => { const [y, x, w] = st(i, j, d); return w + (end(y, x) ? 0 : 0.9 * H[n][y][x]); })))); H.push(V); } const best = (i, j) => DIR.map(d => { const [y, x, w] = st(i, j, d); return [w + (end(y, x) ? 0 : 0.9 * V[y][x]), d, y, x]; }).reduce((a, b) => b[0] > a[0] + 1e-9 ? b : a); let c = [3, 0]; const path = [c]; while (!end(...c) && path.length < 20) { const b = best(...c); c = [b[2], b[3]]; path.push(c); } return { H, best, end, path }; })();
  const WALK = [[3, 0], [3, 1], [3, 0], [2, 0], [1, 0], [1, 1], [1, 2], [0, 2], [1, 2], [1, 3]];
  L('apprentissage-par-renforcement', 'L’apprentissage par renforcement', 'Pas de réponses, juste des conséquences. L’agent essaie, se trompe, et finit par trouver le bon chemin.',
    ['Agent, action et récompense', 'Explorer ou exploiter', 'La valeur d’une case', 'La politique apprise'], [
      S('L’agent', 'C', 'Un agent dans un monde', p('L’<b>agent</b> (la bille) se trouve dans une case, son <b>état</b>. Il choisit une <b>action</b> : haut, bas, gauche, droite. Le monde lui répond.') + li('+1 sur la case verte : gagné', '−1 sur une case rouge : perdu', '0 ailleurs') + p('Au début, il avance au hasard.')),
      S('Explorer', 'T', 'Explorer ou exploiter ?', p('Reprendre un chemin qui marche, c’est <b>exploiter</b>. Tenter autre chose, c’est <b>explorer</b>.') + p('Trop exploiter fait rater un meilleur chemin. Trop explorer fait perdre du temps.') + fx('ε = 10 % du temps : au hasard\nsinon : la meilleure action connue')),
      S('Valeurs', 'F', 'Chaque case prend de la valeur', p('La récompense se propage de proche en proche. Une case voisine du but vaut presque autant que lui ; une case lointaine, un peu moins.') + fx('valeur = récompense + 0,9 × valeur suivante') + p('Le facteur 0,9 traduit une préférence : mieux vaut gagner vite que tard.')),
      S('Politique', 'F', 'La politique : quoi faire, où', p('Il suffit maintenant d’aller vers la case voisine de plus grande valeur. Ces flèches forment la <b>politique</b>, le comportement appris.') + p('L’agent contourne les pièges sans qu’on lui ait jamais montré le chemin.')),
      S('Bilan', 'R', 'Au-delà de la grille', p('Avec trop d’états pour un tableau, un <b>réseau de neurones</b> estime les valeurs ou la politique. C’est l’idée derrière AlphaGo, des robots, et l’affinage des assistants.') + tip('Attention à la récompense : l’agent optimise ce que vous mesurez, pas ce que vous vouliez dire.')),
    ], (g, s) => {
      const { f, t, step } = s, n = step === 3 ? Math.min(14, Math.floor(t * 1.4)) : step > 3 ? 14 : 0, V = VI.H[n], u = 1.45, X = j => -3.6 + j * u, Y = i => -2.9 + i * u, hh = (i, j) => VI.end(i, j) ? 0.2 : 0.2 + (step >= 3 ? Math.max(0, V[i][j]) * (step === 3 ? 0.9 : 0.55) : 0);
      g.plat(-3.95, -3.25, 7.9, 6.45, 'Environnement', { f: f[1] });
      const path = step <= 2 ? (step === 2 && Math.floor(t / 6) % 2 ? VI.path : WALK) : VI.path, q = (t % 6) * 1.9, i0 = Math.min(path.length - 1, Math.floor(q)), i1 = Math.min(path.length - 1, i0 + 1), e = ease((q - i0) * 1.4), a = path[i0], b = path[i1];
      const ag = [lerp(a[0], b[0], e), lerp(a[1], b[1], e)], cell = [Math.round(ag[0]), Math.round(ag[1])];
      for (let i = 0; i < RH; i++) for (let j = 0; j < RW; j++) { const go = i === GOAL[0] && j === GOAL[1], tr = isT(i, j), v = V[i][j], arrow = step >= 4 && !go && !tr; g.box(X(j), Y(i), 0, u * 0.94, u * 0.94, hh(i, j), go ? PAL.green : tr ? PAL.red : step >= 3 ? mix(PAL.grey, PAL.accent, v) : PAL.grey, { r: 0.1 }); g.txt('flat', go ? '+1' : tr ? '−1' : arrow ? VI.best(i, j)[1][2] : step === 3 ? fr(v, 2) : '', X(j) + u * 0.47, Y(i) + u * 0.47, hh(i, j), arrow ? 0.75 : 0.44);
        if (step !== 3 && i === cell[0] && j === cell[1]) g.ball(X(ag[1]) + u * 0.47, Y(ag[0]) + u * 0.47, lerp(hh(...a), hh(...b), e) + 0.36, 0.36, PAL.accent, null, { glow: 0.6 }); }
      if (step === 2) g.tag(0, -3.1, 0.2, 1.5, path === WALK ? 'il explore' : 'il exploite', { s: 0.36 });
      if (step === 3) g.tag(0, -3.1, 0.2, 1.7, 'passage ' + n, { s: 0.34 });
    }, { q: 'Que signifie « explorer » pour un agent ?', a: ['Suivre le meilleur chemin connu', 'Essayer des actions dont il ignore l’intérêt', 'Arrêter d’apprendre'], ok: 1, why: 'Sans exploration, il pourrait ne jamais découvrir un meilleur chemin.' });

  CH('assembler', 'Tout assembler', '<circle cx="6" cy="6" r="3"/><circle cx="18" cy="18" r="3"/><path d="M9 6h6a3 3 0 0 1 0 6H9a3 3 0 0 0 0 6h6"/>');

  const chain = (g, s, N, map) => { const { f, t } = s; N.forEach(([n, draw], i) => { const c = i % 3, r = Math.floor(i / 3), x = -6.6 + (r % 2 ? 2 - c : c) * 5.7, y = -2.6 + r * 5.7, nx = i + 1; if (nx < N.length) { const c2 = nx % 3, r2 = Math.floor(nx / 3), x2 = -6.6 + (r2 % 2 ? 2 - c2 : c2) * 5.7, y2 = -2.6 + r2 * 5.7; g.pipe([[x + 1.7, y + 1.7, -0.25], [x2 + 1.7, y2 + 1.7, -0.25]], { t: t + i * 0.3 }); } }); [0, 1, 2, 5, 4, 3].filter(i => N[i]).forEach(i => { const c = i % 3, r = Math.floor(i / 3), x = -6.6 + (r % 2 ? 2 - c : c) * 5.7, y = -2.6 + r * 5.7; g.plat(x, y, 3.4, 3.4, N[i][0], { f: map(i, f) }); N[i][1](x, y, t); }); };
  L('la-vie-d-un-modele', 'La vie d’un modèle', 'De la première donnée collectée au modèle utilisé chaque jour : six étapes, puis on recommence.',
    ['Les étapes d’un projet d’IA', 'Ce qui se joue avant l’entraînement', 'Ce qui se joue après'], [
      S('Le trajet', 'C', 'Un projet en six étapes', p('Vous connaissez maintenant toutes les pièces. Suivons un modèle qui reconnaît des maladies sur des feuilles de manioc.') + p('L’entraînement n’est qu’<b>une</b> étape sur six, et rarement la plus longue.')),
      S('Avant', 'F', 'Collecter et préparer', li('<b>Collecter</b> : photos de feuilles saines et malades, prises dans plusieurs champs', '<b>Préparer</b> : étiqueter avec des spécialistes, retirer les doublons, séparer entraînement, validation et test') + p('Si toutes les photos malades sont prises le soir, le modèle apprendra… la lumière du soir.')),
      S('Entraîner', 'F', 'Entraîner et évaluer', li('<b>Entraîner</b> : partir d’un CNN existant et l’ajuster', '<b>Évaluer</b> : mesurer précision et rappel sur le jeu de test') + p('Regardez aussi les résultats par groupe : par région, par type de téléphone. Une bonne moyenne peut cacher un échec local.')),
      S('Après', 'F', 'Déployer et surveiller', li('<b>Déployer</b> : intégrer le modèle dans une application, rapide et légère', '<b>Surveiller</b> : comparer ses réponses à la réalité') + p('Le monde change : nouvelle saison, nouvelle maladie. Le modèle perd peu à peu en qualité. C’est la <b>dérive</b>.')),
      S('La boucle', 'R', 'Et on recommence', p('Les cas ratés deviennent de nouvelles données, et le cycle repart. Avant de commencer, posez-vous ces questions :') + li('A-t-on le droit d’utiliser ces données ?', 'Qui est touché si le modèle se trompe ?', 'Un humain peut-il corriger la décision ?', 'Une règle simple suffirait-elle ?')),
    ], (g, s) => {
      if (s.k[5] > 0.02) g.fade(s.k[5], () => g.pipe([[-4.9, 5.1, -0.25], [-4.9, 0.4, -0.25]], { t: s.t }));
      chain(g, s, [
        ['1  Collecter', (x, y) => { g.db(x + 1.1, y + 1.1, 0, 0.7, PAL.green); g.db(x + 2.3, y + 2.2, 0, 0.6, PAL.sand); }],
        ['2  Préparer', (x, y, t) => { for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) g.box(x + 0.4 + j * 0.9, y + 0.4 + i * 0.9, 0, 0.8, 0.8, 0.2, [PAL.green, PAL.coral, PAL.grey][(i * 2 + j) % 3], { r: 0.06, top: (i * 2 + j) % 3 === 2 ? '?' : '✓', ts: 0.4 }); }],
        ['3  Entraîner', (x, y, t) => g.net({ L: [3, 3, 2], x: x + 0.6, y: y + 1.7, dx: 1.1, dy: 0.95, r: 0.28, pulse: (t * 0.9) % 2.4, col: l => [PAL.sand, PAL.coral, PAL.green][l] })],
        ['4  Évaluer', (x, y) => [[0.9, PAL.green], [0.3, PAL.red], [0.25, PAL.red], [1.1, PAL.green]].forEach(([h, c], i) => g.box(x + 0.5 + (i % 2) * 1.25, y + 0.5 + (i >> 1) * 1.25, 0, 1.1, 1.1, h, c, { r: 0.08 }))],
        ['5  Déployer', (x, y) => { g.box(x + 1, y + 1.5, 0, 1.4, 0.22, 2.3, PAL.dark); g.poly([[x + 1.1, y + 1.73, 0.25], [x + 2.3, y + 1.73, 0.25], [x + 2.3, y + 1.73, 2.15], [x + 1.1, y + 1.73, 2.15]], PAL.green); g.txt('left', 'saine', x + 1.7, y + 1.74, 1.2, 0.4); }],
        ['6  Surveiller', (x, y, t) => g.screen(x + 0.4, y + 1.3, 2.7, 2, 'Qualité', [0, 10, 0, 1], w => { const e = Math.min(10, t * 2); w.line(Array.from({ length: 40 }, (_, i) => [e * i / 39, 0.92 - 0.004 * (e * i / 39) ** 2 - 0.03 * Math.sin(i)]), PAL.accent, 0.08); })],
      ], (i, f) => Math.max(f[2] * (i < 2), f[3] * (i === 2 || i === 3), f[4] * (i > 3), f[1] * (Math.floor(s.t) % 6 === i)));
    }, { q: 'Qu’est-ce que la dérive d’un modèle ?', a: ['Ses poids changent tout seuls', 'Le monde change et ses réponses deviennent moins justes', 'Il est trop lent'], ok: 1, why: 'Le modèle ne bouge pas ; c’est la réalité qui s’éloigne de ses données d’entraînement.' });

  L('poser-une-question-a-une-ia', 'Ce qui se passe quand vous posez une question à une IA', 'Vous appuyez sur Entrée. Voici tout ce que vous avez appris, en action, dans les secondes qui suivent.',
    ['Relier tous les chapitres', 'Suivre une question de bout en bout', 'Continuer à apprendre'], [
      S('Entrée', 'E', 'Vous appuyez sur Entrée', p('Vous écrivez : « Pourquoi le ciel est-il bleu ? » Le texte part vers un serveur équipé de puces spécialisées, où attend un modèle <b>déjà entraîné</b>.') + p('Aucun poids ne changera : c’est de l’<b>inférence</b>.')),
      S('Traduire', 'F', 'Du texte aux vecteurs', p('La question est découpée en <b>tokens</b>, chaque token reçoit son <b>embedding</b>, et sa position est ajoutée.') + p('Des mots, il ne reste que des nombres. <i>Chapitre 8.</i>')),
      S('Traverser', 'F', 'La traversée des blocs', p('Les vecteurs montent la pile du <b>transformer</b>. À chaque bloc, l’attention relie « ciel » et « bleu », puis un réseau dense digère le résultat.') + p('Partout, la même brique : somme pondérée, activation. <i>Chapitres 2, 3 et 8.</i>')),
      S('Choisir', 'F', 'Un token est tiré', p('<b>Softmax</b> transforme les scores en probabilités, et la température règle le tirage. Le premier token s’affiche, rejoint le texte, et tout recommence pour le suivant.') + p('C’est pourquoi la réponse apparaît petit à petit.')),
      S('Bravo', 'R', 'Vous savez lire une IA', p('D’une simple multiplication à une réponse complète, rien n’était magique :') + li('Des nombres traversent des <b>couches</b>', 'Une <b>perte</b> a mesuré les erreurs', 'La <b>rétropropagation</b> a corrigé les poids', 'Répété des milliards de fois') + tip('Passez aux exercices pour vérifier vos acquis, ou au bac à sable pour entraîner votre propre réseau.')),
    ], (g, s) => {
      chain(g, s, [
        ['Votre question', (x, y) => { g.box(x + 0.3, y + 1.4, 0, 2.8, 0.25, 1.7, PAL.white); ['Pourquoi le ciel', 'est-il bleu ?'].forEach((r, i) => g.txt('left', r, x + 0.5, y + 1.66, 1.15 - i * 0.5, 0.36, { al: 'left', max: 2.4 })); }],
        ['Tokens', (x, y) => ['Pourquoi', 'le', 'ciel', 'est', '-il', 'bleu'].forEach((w, i) => g.box(x + 0.35 + (i % 2) * 1.4, y + 0.3 + (i >> 1) * 1, 0, 1.3, 0.88, 0.35, [PAL.sand, PAL.grey, PAL.blue, PAL.green, PAL.grey, PAL.coral][i], { r: 0.1, top: w, ts: 0.4 }))],
        ['Embeddings', (x, y, t) => { for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) { const v = Math.sin(i * 3.1 + j * 1.7); g.box(x + 0.35 + j * 0.55, y + 0.3 + i * 0.49, 0, 0.5, 0.44, 0.1 + Math.abs(v) * 0.6, sgn(v)); } }],
        ['Transformer', (x, y, t) => { for (let i = 0; i < 6; i++) g.box(x + 0.6, y + 0.6, i * 0.34, 2.2, 2.2, 0.26, Math.floor(t * 3) % 6 === i ? PAL.accent : i % 2 ? PAL.sand : PAL.coral, { r: 0.18 }); }],
        ['Probabilités', (x, y) => [0.7, 0.2, 0.1].forEach((v, i) => g.box(x + 0.7, y + 0.35 + i * 0.95, 0, 1.9, 0.82, 0.15 + v * 2.4, i ? PAL.grey : PAL.accent, { r: 0.08, top: ['La', 'Le', 'Car'][i], ts: 0.42 }))],
        ['Réponse', (x, y, t) => { g.box(x + 0.3, y + 1.4, 0, 2.8, 0.25, 2, PAL.white); const W = 'La lumière bleue est plus diffusée par l’air.'.split(' '), n = s.step >= 4 ? Math.min(W.length, 1 + Math.floor((t * 2) % 14)) : 0, L = [W.slice(0, 2), W.slice(2, 5), W.slice(5)]; let c = 0; L.forEach((r, i) => { const v = r.filter(() => c++ < n).join(' '); v && g.txt('left', v, x + 0.5, y + 1.66, 1.6 - i * 0.5, 0.34, { al: 'left', max: 2.45 }); }); }],
      ], (i, f) => Math.max(f[1] * (i === 0), f[2] * (i === 1 || i === 2), f[3] * (i === 3), f[4] * (i > 3), f[5] * (Math.floor(s.t) % 6 === i)));
    }, { q: 'Pendant qu’une IA vous répond, ses poids…', a: ['sont corrigés à chaque mot', 'ne changent pas', 'sont effacés'], ok: 1, why: 'Répondre est de l’inférence. L’apprentissage a eu lieu avant.' });
})();
