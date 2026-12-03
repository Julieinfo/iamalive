# Le musée des rouilles de l’Humanité

Jeu de plateforme 2D statique pour la Nuit de l’Info 2026. Le musée imagine les inventions, la mémoire collective et les catastrophes évitées entre 2026 et 2046. Le pixel traverse une carte continue, répond à quatre défis puis rejoint la sortie, qui redirige vers Google.

## Lancer en local

Aucune installation ni compilation n’est nécessaire. Ouvrez `index.html` dans un navigateur récent. Le jeu démarre automatiquement. Si le navigateur restreint certaines fonctions de fichiers locaux, lancez un petit serveur statique, par exemple `python3 -m http.server 8000`, puis ouvrez `http://localhost:8000`.

Commandes : flèches gauche/droite (ou A/D) pour marcher, espace (ou flèche haut/W) pour sauter. Les défis s’ouvrent au contact des marqueurs. La progression est sauvegardée dans `localStorage`.

## Structure

- `index.html` : canvas plein écran, bouton plein écran et chargement des scripts dans l’ordre requis.
- `css/style.css` : reset plein écran, rendu pixelisé et composants des fenêtres de défi.
- `js/game.js` : démarrage immédiat, fonctions de dessin, caméra, HUD et boucle `requestAnimationFrame`.
- `js/player.js` : commandes, gravité, collisions AABB et animation du personnage.
- `js/level.js` : salles, plateformes, barrières, défis et sortie en coordonnées de carte.
- `js/challenges.js` : questions et déclenchement des défis au contact.
- `js/state.js` : sauvegarde, progression, ouverture de la sortie et redirection.
- `assets/` : sprites SVG de référence, PNG du spritesheet à ajouter et tuiles du musée.

## Comment le jeu est organisé

Les scripts sont chargés dans `index.html` dans cet ordre : état, niveau, joueur, défis, moteur du jeu. Chaque fichier expose un objet simple sur `window` pour que le suivant puisse l'utiliser.

À chaque frame, `game.js` calcule le temps écoulé, met à jour le joueur, vérifie les zones de défi, déplace la caméra puis dessine les salles et le personnage. `player.js` garde séparément les fonctions de déplacement, de gravité, de collision et de dessin. Les positions des objets se règlent dans `level.js`.

Pour ajouter une question, ajoutez une zone avec un identifiant dans `Level.challenges`, puis ajoutez une question portant le même identifiant dans `challengeData`, au début de `challenges.js`. La propriété `correctAnswer` correspond à l'index de la bonne réponse : `0` pour la première, `1` pour la deuxième, etc.

Le spritesheet attendu par `player.js` est `assets/i-am-alive-spritesheet.png` : 4 colonnes d'animation et 4 lignes d'état, en frames de 32 × 32 px. Tant que ce PNG n'est pas ajouté, le jeu dessine un pixel de secours. Pour une feuille 16 × 16, changez `frameWidth` et `frameHeight` au début de `player.js` ; le personnage reste affiché en 32 × 32 pixels de jeu.

## Personnaliser

Les dimensions et positions du monde sont exprimées en pixels dans `js/level.js`. Pour ajouter un défi, ajoutez-le à `Level.challenges`, puis renseignez son contenu dans `js/challenges.js`. Les collisions se font avec des rectangles AABB. Les barrières sont ouvertes quand les quatre défis sont réussis. Pour recommencer une partie, effacez la clé `pixel-eveille-v1` du stockage local du navigateur depuis ses outils de développement.

## Déployer sur GitHub Pages

1. Ajoutez ces fichiers à la branche `main` du dépôt GitHub.
2. Ouvrez **Settings > Pages**.
3. Dans **Build and deployment**, choisissez **Deploy from a branch**.
4. Sélectionnez **main** et le dossier **/(root)**, puis cliquez sur **Save**.

Le site sera publié à l’adresse Pages indiquée par GitHub. Tous les chemins du projet sont relatifs, sans étape de build.
