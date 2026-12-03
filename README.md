# Le musée des rouilles de l’Humanité

Jeu de plateforme 2D statique pour la Nuit de l’Info 2026. Le musée imagine les inventions, la mémoire collective et les catastrophes évitées entre 2026 et 2046. Le pixel traverse une carte continue, répond à quatre défis puis rejoint la sortie, qui redirige vers Google.

## Lancer en local

Aucune installation ni compilation n’est nécessaire. Ouvrez `index.html` dans un navigateur récent. Le jeu démarre automatiquement. Si le navigateur restreint certaines fonctions de fichiers locaux, lancez un petit serveur statique, par exemple `python3 -m http.server 8000`, puis ouvrez `http://localhost:8000`.

Commandes : flèches gauche/droite (ou A/D) pour marcher, espace (ou flèche haut/W) pour sauter. Les défis s’ouvrent au contact des marqueurs. La progression est sauvegardée dans `localStorage`.

## Structure

- `index.html` : canvas plein écran, bouton plein écran et chargement des scripts dans l’ordre requis.
- `css/style.css` : reset plein écran, rendu pixelisé et composants des fenêtres de défi.
- `js/game.js` : démarrage immédiat, boucle `requestAnimationFrame`, rendu du monde, caméra et HUD.
- `js/player.js` : contrôles, gravité, collisions et apparence évolutive.
- `js/level.js` : salles, plateformes, barrières, défis et sortie en coordonnées de carte.
- `js/challenges.js` : questions et déclenchement des défis au contact.
- `js/state.js` : sauvegarde, progression, ouverture de la sortie et redirection.
- `assets/` : sources SVG simples pour le pixel et les tuiles, à utiliser comme base pour enrichir les graphismes.

## Personnaliser

Les dimensions et positions du monde sont exprimées en pixels dans `js/level.js`. Pour ajouter un défi, ajoutez-le à `Level.challenges`, puis renseignez son contenu dans `js/challenges.js`. Les collisions se font avec des rectangles AABB. Les barrières sont ouvertes quand les quatre défis sont réussis. Pour recommencer une partie, effacez la clé `pixel-eveille-v1` du stockage local du navigateur depuis ses outils de développement.

## Déployer sur GitHub Pages

1. Ajoutez ces fichiers à la branche `main` du dépôt GitHub.
2. Ouvrez **Settings > Pages**.
3. Dans **Build and deployment**, choisissez **Deploy from a branch**.
4. Sélectionnez **main** et le dossier **/(root)**, puis cliquez sur **Save**.

Le site sera publié à l’adresse Pages indiquée par GitHub. Tous les chemins du projet sont relatifs, sans étape de build.
