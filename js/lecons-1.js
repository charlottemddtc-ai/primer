/* Chapitres 1 à 3 : fondamentaux, neurone, réseaux */
(function () {
  const { CH, L, S, p, fx, note, tip, li, tb, stat, sl, seg } = IA, { PAL, mix, clamp, lerp, ease, fr, rng } = ISO;
  const sig = z => 1 / (1 + Math.exp(-z)), relu = z => Math.max(0, z);
  const sgn = w => w >= 0 ? PAL.coral : PAL.blue;
  Object.assign(IA, { sig, relu, sgn });

  CH('fondamentaux', 'Fondamentaux', '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>');

  L('qu-est-ce-que-l-ia', 'Qu’est-ce que l’intelligence artificielle ?', 'Un programme qui apprend à partir d’exemples au lieu de suivre des règles écrites à la main.',
    ['Ce que fait un système d’IA', 'La différence entre règles et exemples', 'IA, machine learning et deep learning', 'La carte de ce cours'], [
      S('L’IA', 'C', 'Faites connaissance avec l’IA', p('Reconnaître un visage, traduire une phrase, recommander un film : personne ne sait écrire toutes les règles de ces tâches.') + p('Un système d’<b>intelligence artificielle</b> les accomplit en combinant trois ingrédients : des <b>données</b>, un <b>modèle</b> et du <b>calcul</b>. Il en sort une <b>prédiction</b>.') + note('Le terme date de 1956. L’essor actuel vient surtout de la rencontre entre beaucoup de données et beaucoup de calcul.')),
      S('Règles ou exemples', 'F', 'Des règles, ou des exemples ?', p('Un programme classique reçoit des <b>règles</b> : « si le message contient “gratuit”, alors spam ». Les cas oubliés le mettent en échec.') + p('Un programme qui apprend reçoit des <b>exemples</b> avec les réponses, et trouve lui-même les règles.') + tb(['Approche', 'On fournit', 'On obtient'], ['Classique', 'Règles + données', 'Réponses'], ['Apprentissage', 'Données + réponses', 'Règles'])),
      S('Trois mots', 'C', 'IA, machine learning, deep learning', p('Ces trois mots s’emboîtent :') + li('L’<b>IA</b> : toute technique qui imite une capacité intelligente.', 'Le <b>machine learning</b> : l’IA qui apprend à partir de données.', 'Le <b>deep learning</b> : le machine learning fait avec des réseaux de neurones à plusieurs couches.') + p('Ce cours se concentre sur les deux derniers.')),
      S('Au quotidien', 'E', 'Où la croise-t-on ?', p('Le même principe se cache derrière des outils très différents. Seules changent l’entrée et la sortie.') + tb(['Entrée', 'Sortie', 'Exemple'], ['Image', 'Étiquette', 'Tri de photos'], ['Son', 'Texte', 'Dictée vocale'], ['Texte', 'Texte', 'Traduction'])),
      S('Votre carte', 'R', 'Votre carte du cours', p('Chaque partie de la scène a son chapitre, indiqué par une étiquette. Suivez-les dans l’ordre : chacun prépare le suivant.') + li('Le neurone, puis le réseau', 'Comment il apprend de ses erreurs', 'Avec ou sans réponses fournies', 'Les images, le texte et la création')),
    ], (g, s) => {
      const { k, f, t } = s, e = f[3];
      g.pipe([[-3, 0], [-1, 0]], { t }); g.pipe([[0, -4.1], [0, -1]], { t: t + 0.7 }); g.pipe([[1, 0], [3, 0]], { t: t + 0.3 }); g.pipe([[0, 3], [0, 1]], { t: t + 1.2 });
      g.plat(-6.6, -1.7, 3.6, 3.4, 'Données', { f: f[2] }); g.db(-5.7, -0.6, 0, 0.62, PAL.grey); g.db(-4.2, 0.3, 0, 0.62, PAL.sand);
      g.plat(-1.7, -7.5, 3.4, 3.4, 'Calcul'); g.chip(-0.9, -6.7, 0, 1.8, 'GPU');
      g.plat(-1.7, -1.7, 3.4, 3.4);
      ['#dfcec1', '#dd8768', '#ece0d5'].forEach((c, i) => { const q = 1.35 - e * i * 0.18, z = i * (0.5 + e * 1.15); g.box(-q, -q, z, 2 * q, 2 * q, 0.5, c, { r: 0.22, top: i === 2 && e < 0.5 ? 'IA' : null, ts: 1.05 }); g.fade(e, () => g.txt('left', ['IA', 'Machine learning', 'Deep learning'][i], 0, q, z + 0.25, 0.32, { max: 2 * q - 0.3 })); });
      g.plat(3, -1.7, 3.6, 3.4, 'Prédictions');
      g.screen(3.5, -0.6, 2.5, 1.7, '', [0, 1, 0, 1], q => { const b = [0.92, 0.35, 0.14]; ['chat', 'chien', 'oiseau'].forEach((n, i) => { const y = 0.88 - i * 0.36; q.line([[0, y], [b[i] * ease(t / 1.2) * 0.6, y]], i ? '#7d6a5f' : PAL.accent, 0.16); q.text(n, 0.66, y, 0.24); }); });
      g.plat(-1.7, 3, 3.4, 3.6, 'Modèle', { f: f[2] });
      g.net({ L: [2, 3, 1], x: -1.1, y: 4.8, dx: 1.1, dy: 0.95, r: 0.27, pulse: (t * 0.9) % 2.4, col: l => [PAL.sand, PAL.coral, PAL.green][l] });
      g.fade(f[2], () => { g.tag(-5, -0.6, 1.2, 1.1, 'Des exemples'); g.tag(0, 4.8, 0.6, 1.5, 'Des règles apprises'); });
      g.fade(f[4], () => { g.plat(3, 3, 3.6, 3.6, 'Au quotidien', { f: 1 }); [['Photo', PAL.coral], ['Voix', PAL.sand], ['Texte', PAL.blue]].forEach(([n, c], i) => g.box(3.4 + i * 0.5, 3.5 + i * 1, 0, 1.9, 0.26, 1.3, c, { left: n, ls: 0.45 })); });
      g.fade(f[5], () => [[-5, -0.6, 1.2, '6  Sans réponses'], [0, -5.8, 0.6, '4  Entraînement'], [4.8, -0.4, 1.7, '5  Avec réponses'], [0, 4.8, 0.6, '2 et 3  Réseaux'], [0, 0, 1.5, '7 à 9  Images, texte, création']].forEach(([x, y, z, n]) => g.tag(x, y, z, x || y ? 0.8 : 1.7, n)));
    }, { q: 'Qu’est-ce qui distingue l’apprentissage automatique d’un programme classique ?', a: ['Il est toujours plus rapide', 'Il trouve ses règles à partir d’exemples', 'Il n’a pas besoin de données'], ok: 1, why: 'On fournit les données et les réponses ; le modèle en tire les règles.' });

  const maisons = [[45, 2, 90], [70, 3, 135], [30, 1, 62], [95, 4, 190], [60, 2, 118], [110, 5, 215]];
  L('des-donnees-au-modele', 'Des données au modèle', 'Tout part d’un tableau d’exemples. On en cache une partie pour vérifier que le modèle a vraiment compris.',
    ['Ce qu’est un exemple', 'Caractéristiques et étiquette', 'Pourquoi on met des données de côté', 'Ce qui fait de bonnes données'], [
      S('Un exemple', 'C', 'Une ligne, un exemple', p('On veut prédire le prix d’un logement. Chaque logement déjà vendu devient une <b>ligne</b> du tableau : c’est un <b>exemple</b>.') + p('L’ensemble des lignes s’appelle le <b>jeu de données</b>. Ici il en a six ; dans la réalité, on en compte des milliers, voire des milliards.')),
      S('Colonnes', 'C', 'Caractéristiques et étiquette', p('Les premières colonnes décrivent le logement : surface, nombre de pièces. Ce sont les <b>caractéristiques</b> (features), l’entrée du modèle.') + p('La dernière, le prix, est la réponse à trouver : l’<b>étiquette</b> (label).') + fx('modèle(surface, pièces) → prix')),
      S('Séparer', 'F', 'Entraînement et test', p('On coupe le tableau en deux. Le modèle apprend sur le jeu d’<b>entraînement</b>. Le jeu de <b>test</b> reste caché jusqu’à la fin.') + p('C’est comme un examen : si l’élève a déjà vu les questions, la note ne prouve rien.') + stat('80 / 20', 'une répartition courante entre entraînement et test')),
      S('Apprendre', 'F', 'Du tableau au modèle', p('Les lignes d’entraînement passent dans le modèle, encore et encore. À chaque passage, il ajuste ses <b>paramètres</b>, des nombres internes, pour que ses réponses se rapprochent des étiquettes.') + note('Un modèle entraîné n’est rien d’autre qu’une formule, plus les valeurs de ses paramètres.')),
      S('Qualité', 'R', 'De bonnes données d’abord', p('Un modèle ne connaît que ce qu’on lui montre. Des données fausses, trop rares ou déséquilibrées donnent un modèle faux ou injuste.') + li('Assez d’exemples, et variés', 'Des étiquettes justes', 'Un jeu de test jamais vu', 'Des données qui ressemblent au monde réel')),
    ], (g, s) => {
      const { k, f, t } = s, sp = k[3];
      g.fade(k[4], () => g.pipe([[2.6, 0.6], [4.8, 0.6]], { t }));
      g.plat(-3.4, -3.4, 6, 7.4 - 2.9 * sp, sp > 0.5 ? 'Entraînement' : 'Jeu de données', { f: Math.max(f[1], f[4]) });
      ['surface', 'pièces', 'prix'].forEach((n, j) => g.txt('flat', n, -2.35 + j * 1.95, -2.98, 0, 0.36, { c: j === 2 ? '#9c4526' : PAL.ink }));
      const row = (i, dy) => maisons[i].forEach((v, j) => {
        const lab = j === 2, up = 0.16 + (lab ? f[2] * 0.1 : 0) + (f[1] > 0 && i === Math.floor(t) % 6 ? 0.22 * f[1] : 0);
        g.box(-3.05 + j * 1.95, -2.55 + i * 1.02 + dy, 0, 1.75, 0.82, up, lab ? PAL.coral : k[2] > 0.5 ? PAL.sand : PAL.grey, { r: 0.1 });
        g.txt('flat', j === 0 ? v + ' m²' : j === 2 ? v + ' k€' : String(v), -2.17 + j * 1.95, -2.14 + i * 1.02 + dy, up, 0.4);
      });
      for (let i = 0; i < 4; i++) row(i, 0);
      if (sp > 0.02) g.fade(sp, () => g.plat(-3.4, 2.05 + sp * 0.4, 6, 2.6, 'Test (caché)', { f: f[3] }));
      row(4, sp * 0.95); row(5, sp * 0.95);
      g.fade(k[4], () => { g.plat(4.8, -1.2, 3.6, 3.6, 'Modèle', { f: f[4] }); g.box(5.6, -0.4, 0, 2, 2, 1.1 + 0.08 * Math.sin(t * 4), PAL.coral, { r: 0.25, top: 'f(x)', ts: 0.8 }); });
      g.fade(f[5], () => { g.tag(-0.4, -1.5, 0.2, 1.7, 'Variées et justes'); g.tag(-0.4, 3.9, 0.2, 0.9, 'Jamais vu'); });
    }, { q: 'À quoi sert le jeu de test ?', a: ['À entraîner plus vite', 'À vérifier le modèle sur des exemples jamais vus', 'À corriger les étiquettes'], ok: 1, why: 'Sans exemples cachés, on ne sait pas si le modèle a compris ou s’il a appris par cœur.' });

  L('trois-facons-d-apprendre', 'Trois façons d’apprendre', 'Avec des réponses, sans réponses, ou par essais et erreurs : trois familles pour trois types de problèmes.',
    ['L’apprentissage supervisé', 'L’apprentissage non supervisé', 'L’apprentissage par renforcement', 'Laquelle choisir'], [
      S('Trois familles', 'C', 'Avec quoi apprend-on ?', p('Tous les modèles apprennent à partir de données, mais pas du même <b>signal</b>. Une seule question les sépare : qui dit au modèle s’il a raison ?') + li('Des réponses fournies : <b>supervisé</b>', 'Personne : <b>non supervisé</b>', 'Une récompense : <b>par renforcement</b>')),
      S('Supervisé', 'F', 'Apprendre avec les réponses', p('Chaque exemple porte son étiquette. Le modèle propose une réponse, on la compare à la bonne, il se corrige.') + p('Dans la scène, la couleur est l’étiquette et la ligne est la frontière apprise.') + note('Exemples : détecter un spam, lire une radio, estimer un prix.'), { cam: [-5.2, 0, 1.75] }),
      S('Non supervisé', 'F', 'Apprendre sans réponses', p('Aucune étiquette : tous les points sont gris. Le modèle cherche seul une <b>structure</b>, ici trois groupes de points proches.') + p('Il ne sait pas nommer ces groupes. C’est à vous de les interpréter.') + note('Exemples : regrouper des clients, repérer une anomalie.'), { cam: [0, 0, 1.75] }),
      S('Renforcement', 'F', 'Apprendre par essais et erreurs', p('Un <b>agent</b> agit dans un environnement. Il reçoit une <b>récompense</b> quand il réussit, une pénalité quand il échoue.') + p('À force d’essais, il découvre la suite d’actions qui rapporte le plus.') + note('Exemples : jouer aux échecs, piloter un robot.'), { cam: [5.2, 0, 1.75] }),
      S('Choisir', 'R', 'Laquelle choisir ?', tb(['Vous avez…', 'Famille'], ['Des exemples avec réponses', 'Supervisé'], ['Des données brutes', 'Non supervisé'], ['Un environnement et un but', 'Renforcement']) + p('Les grands modèles de langage combinent plusieurs de ces familles : ils apprennent d’abord à prédire le mot suivant, puis sont affinés avec des exemples et des récompenses.')),
    ], (g, s) => {
      const { f, t, memo } = s, pts = memo('p', () => { const r = rng(4); return Array.from({ length: 24 }, () => [r(), r()]); });
      const path = [[0, 3], [0, 2], [1, 2], [2, 2], [2, 1], [3, 1], [3, 0]];
      g.plat(-7.2, -2.2, 4, 4.4, 'Supervisé', { f: f[2] });
      g.line([[-6.9, 1.7, 0.01], [-3.5, -1.8, 0.01]], PAL.accent, 0.09);
      pts.slice(0, 16).map(([a, b], i) => { const c = i % 2; return [-6.8 + a * 1.5 + c * 1.6, -1.8 + b * 1.5 + c * 2, c]; }).sort((a, b) => a[0] + a[1] - b[0] - b[1]).forEach(([x, y, c]) => g.ball(x, y, 0.2, 0.2, c ? PAL.sand : PAL.coral));
      g.plat(-2, -2.2, 4, 4.4, 'Non supervisé', { f: f[3] });
      const cs = [[-1, -1.1], [1, -0.4], [-0.7, 1.2]], q = f[3] * ease((t - 1) / 1.2);
      cs.forEach(([x, y]) => g.fade(0.25 + q * 0.75, () => g.ring(x, y, 0.85, PAL.accent, 0.06, [0.2, 0.14])));
      pts.slice(0, 21).map(([a, b], i) => [cs[i % 3][0] + (a - 0.5) * 1.15, cs[i % 3][1] + (b - 0.5) * 1.15, i % 3]).sort((a, b) => a[0] + a[1] - b[0] - b[1]).forEach(([x, y]) => g.ball(x, y, 0.18, 0.18, PAL.grey));
      g.plat(3.2, -2.2, 4, 4.4, 'Renforcement', { f: f[4] });
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const goal = i === 0 && j === 3, bad = i === 1 && j === 1; g.box(3.4 + j * 0.92, -1.9 + i * 0.98, 0, 0.84, 0.9, 0.12, goal ? PAL.green : bad ? PAL.red : PAL.grey, { top: goal ? '+1' : bad ? '−1' : null, r: 0.08 }); }
      const w = g.along(path.map(([a, b]) => [3.82 + a * 0.92, -1.45 + b * 0.98, 0.42]), ease((t % 5) / 3.6)); g.ball(...w, 0.28, PAL.accent);
    }, { q: 'Regrouper des clients sans catégories connues à l’avance, c’est…', a: ['du supervisé', 'du non supervisé', 'du renforcement'], ok: 1, why: 'Il n’y a ni étiquette ni récompense : le modèle cherche une structure tout seul.' });

  CH('neurone', 'Le neurone', '<circle cx="12" cy="12" r="4"/><path d="M12 8V3M12 21v-5M8 12H3M21 12h-5"/>');

  L('neurone-artificiel', 'Le neurone artificiel', 'Il multiplie, il additionne, il décide. Toute l’IA moderne est bâtie sur cette petite brique.',
    ['Entrées et poids', 'La somme pondérée et le biais', 'Le rôle de l’activation', 'Régler un neurone soi-même'], [
      S('L’idée', 'C', 'Une petite machine à décider', p('Un neurone biologique reçoit des signaux et s’active si leur total est assez fort. Le <b>neurone artificiel</b> reprend cette idée, avec des nombres.') + p('Des nombres entrent à gauche, un seul nombre sort à droite.') + note('La ressemblance avec le cerveau s’arrête à peu près là : c’est une formule de calcul, pas une cellule.')),
      S('Poids', 'F', 'Chaque entrée a un poids', p('Chaque liaison porte un <b>poids</b> qui dit combien l’entrée compte. Positif (orange), il pousse vers le oui. Négatif (bleu), il pousse vers le non. Proche de zéro, l’entrée est ignorée.') + fx('1 × 0,8 = 0,8\n0,5 × (−0,4) = −0,2')),
      S('Somme', 'F', 'Additionner, puis décaler', p('Le neurone additionne ces produits, puis ajoute un <b>biais</b> : un nombre qui rend l’activation plus facile ou plus difficile, quelles que soient les entrées.') + fx('z = 0,8 − 0,2 + 0,1 = 0,7')),
      S('Activation', 'F', 'Transformer le total', p('Le total z passe dans une <b>fonction d’activation</b>. Ici la sigmoïde σ, qui ramène tout nombre entre 0 et 1.') + fx('sortie = σ(0,7) ≈ 0,67') + p('On peut lire cette sortie comme un degré de confiance : 67 %.')),
      S('À vous', 'M', 'Réglez le neurone', p('Bougez les poids et le biais. Cherchez une sortie proche de 1, puis proche de 0.'), { ctl: [sl('w1', 'Poids 1', -3, 3, 0.1, 0.8, 1), sl('w2', 'Poids 2', -3, 3, 0.1, -0.4, 1), sl('b', 'Biais', -3, 3, 0.1, 0.1, 1)] }),
      S('Bilan', 'R', 'Ce qu’il faut retenir', fx('sortie = σ(w₁x₁ + w₂x₂ + b)') + li('Les <b>entrées</b> viennent des données', 'Les <b>poids</b> et le <b>biais</b> sont appris', 'L’<b>activation</b> façonne la sortie') + p('Apprendre, c’est trouver de bons poids et de bons biais. Rien d’autre.')),
    ], (g, s) => {
      const { k, f, t, p: q } = s, X = [1, 0.5], W = [q.w1, q.w2], z = X[0] * W[0] + X[1] * W[1] + q.b, out = sig(z);
      g.plat(-7.4, -2.8, 2.6, 5.6, 'Entrées', { f: f[1] * 0.7 });
      [0, 1].forEach(i => { const y = i ? 1.4 : -1.4, on = k[2]; g.pipe([[-5.2, y, 0.3], [-1.2, y * 0.35, 0.3]], { t: t + i * 0.4, c: on > 0.5 ? sgn(W[i]) : '#9c8579', w: 0.1 + on * Math.abs(W[i]) * 0.09 }); });
      [0, 1].forEach(i => { const y = i ? 1.4 : -1.4; g.box(-6.9, y - 0.75, 0, 1.5, 1.5, 0.7, PAL.sand, { r: 0.18, top: fr(X[i], 1), left: 'x' + '₁₂'[i], ts: 0.7 }); });
      g.pipe([[1.4, 0, 0.3], [4.4, 0, 0.3]], { t: t + 0.9 });
      g.plat(-1.7, -1.9, 3.6, 3.8, 'Neurone', { f: Math.max(f[3], f[4]) });
      g.cyl(0.1, 0, 0, 1.35, 0.75, PAL.coral, { top: k[3] > 0.5 ? null : 'Σ', ts: 1.3 });
      g.fade(k[3] * (1 - k[4] * 0.999), () => g.txt('top', 'z = ' + fr(z, 2), 0.1, 0, 0.75, 0.62));
      g.fade(k[4], () => { const lift = 0.75 + f[4] * 0.7; g.cyl(0.1, 0, lift, 1.1, 0.35, PAL.white, { top: 'σ', ts: 1.15 }); });
      g.plat(4.4, -1.5, 3, 3, 'Sortie', { f: f[5] });
      const h = 0.25 + 2 * (k[4] > 0.5 ? out : 0.4); g.box(5, -0.8, 0, 1.7, 1.6, h, mix(PAL.blue, PAL.coral, k[4] > 0.5 ? out : 0.5), { r: 0.15, top: k[4] > 0.5 ? fr(out, 2) : '?', ts: 0.72 });
      g.fade(k[2], () => [0, 1].forEach(i => { const y = i ? 1.4 : -1.4; g.tag(-3.2, y * 0.68, 0.35, 0.75, 'w' + '₁₂'[i] + ' = ' + fr(W[i], 1), { c: mix(sgn(W[i]), '#ffffff', 0.55) }); }));
      g.fade(k[3], () => g.tag(0.1, -0.9, 1.1, 1.5, 'biais ' + fr(q.b, 1)));
    }, { q: 'Dans un neurone, qu’est-ce qui est appris pendant l’entraînement ?', a: ['Les entrées', 'Les poids et le biais', 'Le nombre de sorties'], ok: 1, why: 'Les entrées viennent des données ; seuls les poids et les biais sont ajustés.' });

  const ACT = [['Linéaire', z => z, PAL.grey], ['Sigmoïde', sig, PAL.sand], ['Tanh', Math.tanh, PAL.green], ['ReLU', relu, PAL.coral]];
  L('fonctions-d-activation', 'Les fonctions d’activation', 'Une petite courbe après chaque somme, et le réseau devient capable d’apprendre autre chose que des droites.',
    ['Pourquoi la non-linéarité est indispensable', 'Sigmoïde et tanh', 'ReLU, le choix par défaut', 'Bien choisir'], [
      S('Pourquoi', 'C', 'Sans courbe, pas de profondeur', p('Une somme pondérée est <b>linéaire</b>. Empilez-en cent : le résultat se réduit encore à une seule somme pondérée.') + p('Il faut glisser une fonction <b>non linéaire</b> entre les couches pour que les empiler serve à quelque chose.') + fx('a(bx) = (ab)x   → toujours une droite')),
      S('Sigmoïde', 'F', 'La sigmoïde : entre 0 et 1', p('Elle écrase tout nombre entre 0 et 1. Idéale pour exprimer une probabilité en sortie.') + p('Son défaut : aux extrémités, la courbe est presque plate. Le neurone n’y apprend presque plus.')),
      S('Tanh', 'F', 'Tanh : entre −1 et 1', p('Même forme en S, mais centrée sur zéro. Les valeurs négatives restent négatives, ce qui facilite souvent l’apprentissage.') + p('Elle s’aplatit elle aussi aux extrémités.')),
      S('ReLU', 'F', 'ReLU : simple et efficace', p('Négatif ? La sortie vaut 0. Positif ? Le nombre passe tel quel.') + fx('ReLU(z) = max(0, z)') + p('Très rapide à calculer, elle ne s’aplatit pas du côté positif. C’est le choix courant dans les couches cachées.') + note('Un neurone toujours négatif ne s’active plus jamais : on parle de neurone mort. Des variantes comme GELU adoucissent l’angle.')),
      S('Comparer', 'M', 'Comparez-les', p('Déplacez l’entrée z et observez les quatre réponses.'), { ctl: [sl('z', 'Entrée z', -4, 4, 0.1, 1, 1)] }),
      S('Choisir', 'R', 'Laquelle choisir ?', tb(['Fonction', 'Où'], ['ReLU, GELU', 'Couches cachées'], ['Sigmoïde', 'Sortie oui / non'], ['Softmax', 'Sortie à plusieurs classes'], ['Aucune', 'Sortie numérique, comme un prix'])),
    ], (g, s) => {
      const { f, t, step, p: q } = s, z = step === 5 ? q.z : Math.sin(t * 0.9) * 3.2, foc = [f[1], f[2], f[3], f[4]];
      g.plat(-6.6, -1.3, 13.4, 2.6, 'Fonctions d’activation');
      ACT.forEach(([n, fn, c], i) => {
        const x = -6.2 + i * 3.25, up = foc[i] * 0.7, lin = i === 1;
        g.box(x, -0.7, 0, 2.9, 1, 0.12 + up, c, { r: 0.12 });
        g.screen(x + 0.1, -0.3, 2.7, 4.1, n, lin ? [-4, 4, -0.3, 1.3] : i === 2 ? [-4, 4, -1.5, 1.5] : [-4, 4, -4, 4], w => { w.line(fn, c === PAL.grey ? '#d9d2cc' : c, 0.08); w.dot(z, fn(z), PAL.white, 0.13); }, { z: 0.12 + up });
        g.txt('flat', fr(fn(z), 2), x + 1.45, 0.86, 0, 0.42);
      });
    }, { q: 'Pourquoi ajoute-t-on une fonction non linéaire entre les couches ?', a: ['Pour réduire la mémoire', 'Sinon toutes les couches se réduisent à une seule', 'Pour trier les données'], ok: 1, why: 'Un empilement de fonctions linéaires reste linéaire.' });

  const PORTE = [['ET', [0, 0, 0, 1]], ['OU', [0, 1, 1, 1]], ['OU exclusif', [0, 1, 1, 0]]], COINS = [[0, 0], [1, 0], [0, 1], [1, 1]];
  L('limites-du-neurone', 'Les limites d’un seul neurone', 'Un neurone trace une droite. Certains problèmes très simples n’ont pas de droite qui convienne.',
    ['Ce qu’un neurone sait séparer', 'Le problème du OU exclusif', 'Pourquoi il faut plusieurs neurones'], [
      S('Une droite', 'C', 'Un neurone trace une droite', p('Avec deux entrées, chaque exemple est un point sur un plan. Le neurone dit oui d’un côté d’une <b>droite</b>, non de l’autre.') + p('Les poids orientent la droite, le biais la déplace. Ici, la porte logique <b>ET</b> : oui seulement si les deux entrées valent 1.')),
      S('Ça marche', 'E', 'Le OU : aucun problème', p('Pour la porte <b>OU</b>, il suffit de décaler la droite vers l’autre coin. Les points orange restent d’un côté, le bleu de l’autre.') + p('On dit que ces données sont <b>linéairement séparables</b>.')),
      S('Ça coince', 'M', 'Le OU exclusif résiste', p('Le <b>OU exclusif</b> dit oui quand les deux entrées sont différentes. Essayez de séparer les couleurs avec une seule droite.'), { ctl: [sl('a', 'Orientation (degrés)', 0, 180, 5, 45, 0), sl('d', 'Position', -0.9, 0.9, 0.05, 0, 2)] }),
      S('Deux droites', 'F', 'La solution : s’y mettre à plusieurs', p('Trois points sur quatre, impossible de faire mieux avec une droite. Mais <b>deux neurones</b> tracent deux droites, et un troisième combine leurs réponses : oui, si le point est <b>entre</b> les deux.') + p('Vous venez de construire un réseau de neurones.')),
      S('Bilan', 'R', 'Ce qu’il faut retenir', li('Un neurone = une frontière droite', 'Beaucoup de problèmes ne sont pas séparables ainsi', 'Plusieurs neurones combinés dessinent des frontières complexes') + note('En 1969, Minsky et Papert ont analysé ces limites dans le livre <i>Perceptrons</i>. L’intérêt pour les réseaux de neurones a ensuite nettement reculé pendant des années.')),
    ], (g, s) => {
      const { k, f, t, step, p: q } = s, D = 5, gate = step === 1 ? 0 : step === 2 ? 1 : 2, W = (a, b, z = 0) => [-D / 2 + a * D, -D / 2 + b * D, z];
      g.plat(-3.9, -3.9, 7.8, 7.8, 'Porte ' + PORTE[gate][0], { f: f[3] });
      const col = v => v ? PAL.coral : PAL.blue; let ok = 0;
      const seg1 = (a, d) => { const A = a * Math.PI / 180, n = [Math.cos(A), Math.sin(A)], P = [n[0] * d * 2.6, n[1] * d * 2.6], T = [-n[1], n[0]]; let lo = -9, hi = 9; [0, 1].forEach(i => { if (Math.abs(T[i]) > 1e-6) { const u = (-3.6 - P[i]) / T[i], v = (3.6 - P[i]) / T[i]; lo = Math.max(lo, Math.min(u, v)); hi = Math.min(hi, Math.max(u, v)); } }); return lo < hi ? [[P[0] + T[0] * lo, P[1] + T[1] * lo, 0.02], [P[0] + T[0] * hi, P[1] + T[1] * hi, 0.02]] : null; };
      const wall = l => { if (!l) return; g.poly([l[0], l[1], [l[1][0], l[1][1], 0.7], [l[0][0], l[0][1], 0.7]], 'rgba(220,122,76,.35)', PAL.accent, 0.05); };
      const cfg = step === 1 ? [45, 0.62 + 0.05 * Math.sin(t * 2)] : step === 2 ? [45, -0.62 + 0.05 * Math.sin(t * 2)] : [q.a, q.d];
      if (step >= 4) g.poly([[-3.6, 1.5, 0.01], [-3.6, 3.6, 0.01], [-1.5, 3.6, 0.01], [3.6, -1.5, 0.01], [3.6, -3.6, 0.01], [1.5, -3.6, 0.01]], 'rgba(221,135,104,.4)');
      const line = step >= 4 ? null : seg1(...cfg);
      if (step >= 4) wall([[-3.6, 1.5, 0], [1.5, -3.6, 0]]);
      const A = cfg[0] * Math.PI / 180; let n1 = 0; COINS.forEach(([a, b], i) => { const w = W(a, b), side = w[0] * Math.cos(A) + w[1] * Math.sin(A) > cfg[1] * 2.6; if (+side === PORTE[gate][1][i]) n1++; }); ok = Math.max(n1, 4 - n1);
      const pt = i => { const [a, b] = COINS[i], w = W(a, b), v = PORTE[gate][1][i]; g.cyl(w[0], w[1], 0, 0.62, 0.45, col(v), { top: a + ' ' + b, ts: 0.44 }); };
      pt(0); if (step < 4) { pt(1); pt(2); wall(line); } else { pt(1); pt(2); wall([[-1.5, 3.6, 0], [3.6, -1.5, 0]]); } pt(3);
      g.fade(1 - k[4] * 0.999, () => g.tag(0, -3.6, 0, 1.2, ok + ' points sur 4 bien classés', { s: 0.36 }));
      g.fade(k[4], () => { g.tag(-1.05, -1.05, 0.7, 1.6, 'neurone 1'); g.tag(1.05, 1.05, 0.7, 0.7, 'neurone 2'); });
      
    }, { q: 'Pourquoi un seul neurone échoue-t-il sur le OU exclusif ?', a: ['Il manque de données', 'Aucune droite ne sépare les deux classes', 'Le biais est interdit'], ok: 1, why: 'Au mieux, une droite classe correctement trois points sur quatre.' });

  CH('reseaux', 'Les réseaux', '<circle cx="5" cy="6" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="19" cy="12" r="2"/><path d="M7 7l10 4M7 17l10-4"/>');

  const cN = [PAL.sand, PAL.coral, PAL.coral, PAL.green];
  L('couches-de-neurones', 'Des couches de neurones', 'Rangez les neurones en couches, reliez chacune à la suivante : vous obtenez un réseau.',
    ['Comment s’organise un réseau', 'Le rôle de chaque couche', 'Ce que veut dire « profond »', 'Compter les paramètres'], [
      S('Empiler', 'C', 'Du neurone au réseau', p('Un <b>réseau de neurones</b> est une suite de couches. Chaque neurone reçoit les sorties de toute la couche précédente et envoie la sienne à toute la suivante.') + p('On parle de couches <b>denses</b>, ou entièrement connectées.')),
      S('Entrée', 'F', 'La couche d’entrée', p('Elle ne calcule rien : elle porte les données. Une valeur par neurone.') + p('Trois caractéristiques, trois neurones. Une image de 28 × 28 pixels en demande 784.')),
      S('Cachées', 'F', 'Les couches cachées', p('C’est ici que le réseau construit ses propres notions. La première couche repère des motifs simples, la suivante les combine en motifs plus riches.') + p('Un réseau est dit <b>profond</b> quand il empile plusieurs couches cachées : c’est le <i>deep</i> de deep learning.')),
      S('Sortie', 'F', 'La couche de sortie', p('Sa taille dépend de la question :') + tb(['Question', 'Neurones'], ['Quel prix ?', '1'], ['Oui ou non ?', '1'], ['Chat, chien ou oiseau ?', '3'])),
      S('Paramètres', 'M', 'Combien de paramètres ?', p('Chaque liaison a un poids, chaque neurone (hors entrée) a un biais. Agrandissez les couches cachées et regardez le total grimper.') + stat('Milliards', 'l’ordre de grandeur des paramètres d’un grand modèle de langage'), { ctl: [sl('n', 'Neurones par couche cachée', 2, 6, 1, 4, 0)] }),
    ], (g, s) => {
      const { f, t, p: q } = s, n = q.n, Ls = [3, n, n, 2], foc = [f[2], f[3], f[3], f[4]], x = -4.8, dx = 3.2;
      ['Entrée', 'Cachée 1', 'Cachée 2', 'Sortie'].forEach((lab, l) => { const h = Math.max(3.4, Ls[l] * 1.15 + 0.6); g.plat(x + l * dx - 0.95, -h / 2, 1.9, h, lab, { f: foc[l] }); });
      g.net({ L: Ls, x, y: 0, dx, dy: 1.15, r: 0.4, pulse: (t * 1.1) % 4, col: l => cN[l], edge: (l, i, j) => { const w = Math.sin(l * 7 + i * 3 + j * 5); return { c: sgn(w), w: 0.03 + Math.abs(w) * 0.04, a: 0.8 }; } });
      const P = 3 * n + n + n * n + n + n * 2 + 2;
      g.fade(f[5], () => g.tag(0, 0, 0.8, 3, P + ' paramètres', { s: 0.42 }));
    }, { q: 'Que signifie « profond » dans apprentissage profond ?', a: ['Beaucoup de données', 'Plusieurs couches cachées', 'Des poids très grands'], ok: 1, why: 'La profondeur est le nombre de couches empilées.' });

  const FX = [1, 0.5], FW = [[0.6, -0.2], [0.4, 0.9], [-0.5, 0.3]], FV = [1, 0.8, -0.6];
  const FH = FW.map(w => relu(w[0] * FX[0] + w[1] * FX[1])), FZ = FH.reduce((a, h, i) => a + h * FV[i], 0);
  L('propagation-avant', 'La propagation avant', 'Les nombres entrent, traversent le réseau couche après couche, et une prédiction sort.',
    ['Suivre un calcul de bout en bout', 'L’effet de ReLU sur un neurone', 'Pourquoi on parle de matrices'], [
      S('Entrées', 'C', 'Les données entrent', p('On place un exemple sur la couche d’entrée : 1 et 0,5. Le réseau a déjà des poids ; on suit maintenant le calcul de gauche à droite.') + p('Ce trajet s’appelle la <b>propagation avant</b> (forward pass).')),
      S('Cachée', 'F', 'La couche cachée calcule', p('Chaque neurone fait sa somme pondérée, puis applique ReLU :') + fx('h₁ = ReLU(0,6·1 − 0,2·0,5) = 0,5\nh₂ = ReLU(0,4·1 + 0,9·0,5) = 0,85\nh₃ = ReLU(−0,5·1 + 0,3·0,5) = 0') + p('Le troisième total est négatif : ReLU l’éteint.')),
      S('Sortie', 'F', 'La prédiction sort', p('Le neurone de sortie recommence avec les trois valeurs cachées, puis applique la sigmoïde :') + fx('z = 1·0,5 + 0,8·0,85 − 0,6·0 = 1,18\nŷ = σ(1,18) ≈ 0,76') + p('Le réseau répond « oui » avec 76 % de confiance.')),
      S('Matrices', 'F', 'Tout d’un coup, avec des matrices', p('Tous les poids entre deux couches tiennent dans un tableau, une <b>matrice</b>. Calculer une couche revient à multiplier cette matrice par les entrées.') + fx('h = ReLU(W · x + b)') + note('Les cartes graphiques (GPU) excellent dans ce calcul : des milliers de multiplications en parallèle. D’où leur rôle central en IA.')),
      S('Bilan', 'R', 'Ce qu’il faut retenir', li('L’information va toujours de l’entrée vers la sortie', 'À chaque couche : somme pondérée, puis activation', 'Utiliser un modèle entraîné, c’est faire une propagation avant : on parle d’<b>inférence</b>')),
    ], (g, s) => {
      const { k, f, t, step } = s, ph = step === 1 ? 0 : step === 2 ? Math.min(1, t * 0.6) : step === 3 ? 1 + Math.min(1, t * 0.6) : (t * 0.6) % 2.8;
      const v = [FX, FH, [sig(FZ)]], rev = l => step > l + 1 || (step === l + 1 && (l === 0 || ph >= l)) || step > 3;
      [['Entrée', 2], ['Cachée', 3], ['Sortie', 1]].forEach(([n, c], l) => g.plat(-4.6 + l * 4.2 - 1.1, -Math.max(1.4, c * 0.85 + 0.35), 2.2, 2 * Math.max(1.4, c * 0.85 + 0.35), n, { f: f[l + 1] }));
      const at = g.net({ L: [2, 3, 1], x: -4.6, y: 0, dx: 4.2, dy: 1.7, r: 0.62, pulse: ph, ts: 0.44, col: (l, i) => rev(l) ? (v[l][i] === 0 ? '#8d8079' : [PAL.sand, PAL.coral, PAL.green][l]) : PAL.grey, val: (l, i) => rev(l) ? fr(v[l][i], l === 0 ? 1 : 2) : '', glow: (l, i) => rev(l) ? v[l][i] * 0.5 : 0, edge: (l, i, j) => { const w = l ? FV[i] : FW[j][i]; return { c: sgn(w), w: 0.04 + Math.abs(w) * 0.09 }; } });
      g.fade(k[4], () => { g.plat(-3.6, 4.1, 7.4, 3.5, 'h = ReLU(W · x)', { f: f[4] }); FW.forEach((r, i) => r.forEach((w, j) => { g.box(-3.1 + j * 1.15, 4.35 + i * 0.95, 0, 1.05, 0.85, 0.18, mix(sgn(w), '#ffffff', 0.25), { r: 0.08 }); g.txt('flat', fr(w, 1), -2.58 + j * 1.15, 4.78 + i * 0.95, 0.18, 0.4); })); g.txt('flat', '×', -0.45, 5.7, 0, 0.6); FX.forEach((w, i) => { g.box(-0.1, 4.8 + i * 0.95, 0, 1.05, 0.85, 0.18, PAL.sand, { r: 0.08 }); g.txt('flat', fr(w, 1), 0.42, 5.23 + i * 0.95, 0.18, 0.4); }); g.txt('flat', '→', 1.5, 5.7, 0, 0.6); FH.forEach((w, i) => { g.box(2.1, 4.35 + i * 0.95, 0, 1.2, 0.85, 0.18, PAL.coral, { r: 0.08 }); g.txt('flat', fr(w, 2), 2.7, 4.78 + i * 0.95, 0.18, 0.4); }); });
    }, { q: 'Comment appelle-t-on l’utilisation d’un modèle déjà entraîné ?', a: ['L’inférence', 'La rétropropagation', 'L’étiquetage'], ok: 0, why: 'L’inférence est une simple propagation avant : aucun poids ne change.' });

  const CL = ['chat', 'chien', 'oiseau'], CC = [PAL.coral, PAL.sand, PAL.blue];
  L('softmax', 'Des scores aux probabilités', 'Le réseau sort des scores bruts. Softmax les transforme en pourcentages qui totalisent 100 %.',
    ['Ce qu’est un score brut', 'Comment softmax le transforme', 'Lire une confiance avec prudence'], [
      S('Scores', 'C', 'Des scores difficiles à lire', p('Pour une photo, la dernière couche donne un score par classe : 2 pour chat, 1 pour chien, 0,1 pour oiseau.') + p('Ces scores, les <b>logits</b>, peuvent être négatifs ou très grands. On sait qui gagne, mais pas de combien.')),
      S('Exponentielle', 'F', 'Étape 1 : l’exponentielle', p('On applique l’exponentielle à chaque score. Tout devient positif, et les écarts se creusent en faveur du premier.') + fx('e² ≈ 7,39\ne¹ ≈ 2,72\ne⁰·¹ ≈ 1,11')),
      S('Normaliser', 'F', 'Étape 2 : diviser par le total', p('On divise chaque valeur par la somme des trois, 11,21. Le total fait désormais 1 : ce sont des <b>probabilités</b>.') + fx('chat 66 %   chien 24 %   oiseau 10 %')),
      S('À vous', 'M', 'Changez les scores', p('Montez le score du chien. Les autres probabilités baissent, même si leurs scores ne bougent pas : le total reste 100 %.'), { ctl: [sl('a', 'Score chat', -3, 5, 0.1, 2, 1), sl('b', 'Score chien', -3, 5, 0.1, 1, 1), sl('c', 'Score oiseau', -3, 5, 0.1, 0.1, 1)] }),
      S('Prudence', 'T', 'Confiant ne veut pas dire juste', p('Softmax répartit toujours 100 % entre les classes connues. Montrez une voiture à ce réseau : il répondra quand même chat, chien ou oiseau.') + p('Et un modèle peut afficher 99 % et se tromper.') + tip('Prévoyez une classe « autre », ou un seuil sous lequel le modèle s’abstient.')),
    ], (g, s) => {
      const { k, f, t, p: q } = s, z = [q.a, q.b, q.c], e = z.map(Math.exp), T = e.reduce((a, b) => a + b), pr = e.map(v => v / T), gr = ease(t / 0.9 + (s.step > 3 ? 1 : 0));
      const bars = (x, vals, lab, name, fo, hs) => { g.plat(x, -2.7, 2.6, 5.4, name, { f: fo }); vals.forEach((v, i) => { const h = clamp(v * hs, 0.06, 4); g.box(x + 0.55, -2.3 + i * 1.65, 0, 1.4, 1.3, h, CC[i], { r: 0.12, top: lab(v), ts: 0.46 }); }); };
      g.pipe([[-3.6, 0], [-1.3, 0]], { t: k[2] > 0.5 ? t : null }); g.pipe([[1.3, 0], [3.6, 0]], { t: k[3] > 0.5 ? t : null });
      bars(-6.2, z, v => fr(v, 1), 'Scores', f[1], 0.6);
      CL.forEach((n, i) => g.txt('flat', n, -7.1, -1.65 + i * 1.65, 0, 0.42, { c: g.dark ? '#f0e8e2' : '#3a2e28' }));
      g.fade(0.2 + 0.8 * k[2], () => bars(-1.3, e, v => k[2] > 0.5 ? fr(v, v > 99 ? 0 : 2) : '', 'Exponentielle', f[2], k[2] > 0.5 ? 0.32 * (s.step === 2 ? gr : 1) : 0.01));
      g.fade(0.2 + 0.8 * k[3], () => bars(3.6, pr, v => k[3] > 0.5 ? Math.round(v * 100) + ' %' : '', 'Probabilités', Math.max(f[3], f[4]), k[3] > 0.5 ? 3.4 * (s.step === 3 ? gr : 1) : 0.01));
      g.fade(f[5], () => g.tag(4.9, -1.6, pr[0] * 3.4, 0.8, 'sûr de lui, mais juste ?'));
    }, { q: 'Que garantit softmax ?', a: ['Que la réponse est juste', 'Que les sorties sont positives et totalisent 1', 'Que les scores sont égaux'], ok: 1, why: 'Softmax normalise ; il ne dit rien de la justesse de la réponse.' });
})();
