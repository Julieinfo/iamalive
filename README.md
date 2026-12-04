# Le musée des rouilles de l’Humanité

Jeu de plateforme 2D statique pour la Nuit de l’Info 2026. Le musée imagine les inventions, la mémoire collective et les catastrophes évitées entre 2026 et 2046. Le pixel traverse une carte continue, répond à quatre défis puis rejoint la sortie, qui redirige vers Google.

## Lancer en local

Aucune installation ni compilation n’est nécessaire. Ouvrez `index.html` dans un navigateur récent. Le jeu démarre automatiquement. Si le navigateur restreint certaines fonctions de fichiers locaux, lancez un petit serveur statique, par exemple `python3 -m http.server 8000`, puis ouvrez `http://localhost:8000`.

Commandes : flèches gauche/droite (ou Q/D ou A/D) pour marcher, espace (ou flèche haut/W) pour sauter. Les défis s’ouvrent au contact des marqueurs. Près d’une archive, appuyez sur E pour la consulter et sur Échap pour la fermer. La progression reste en mémoire pendant la session et repart de zéro après un rechargement.

## Structure

- `index.html` : canvas plein écran, bouton plein écran et chargement des scripts dans l’ordre requis.
- `css/style.css` : reset plein écran, rendu pixelisé et composants des fenêtres de défi.
- `js/game.js` : démarrage immédiat, fonctions de dessin, caméra, HUD et boucle `requestAnimationFrame`.
- `js/tilemap.js` : grille de tuiles de collision et règles qui indiquent les tuiles traversables.
- `js/henri-map.js` : données de la couche de `map1.js` d’Henri, avec ses GID Tiled d’origine.
- `js/player.js` : commandes, gravité, collisions avec les tuiles et animation du personnage.
- `js/level.js` : salles, plateformes, barrières, défis, sortie et construction de la grille de collision.
- `js/challenges.js` : questions et déclenchement des défis au contact.
- `js/inventions.js` : consultation des archives, ouverture de la modale avec E et fermeture avec Échap.
- `js/cat-mascot.js` : affichage de la mascotte, ses réactions et son mode d’accompagnement des archives.
- `js/state.js` : progression de la session, ouverture de la sortie et redirection.
- `assets/` : animations PNG du personnage, expressions PNG de la mascotte, images d’archives, tileset SVG et source TMX d’Henri.

## Comment le jeu est organisé

Les scripts sont chargés dans `index.html` dans cet ordre : état, tilemap, carte Henri, niveau, joueur, défis, mascotte, archives, moteur du jeu. Chaque fichier expose un objet simple sur `window` pour que le suivant puisse l'utiliser.

La grille de collision est construite dans `level.js` à partir des plateformes et des portes déjà définies. Les cases font 2 × 2 pixels afin de conserver les bords précis du niveau. Dans `tilemap.js`, la liste `TUILES_SANS_COLLISION` contient les valeurs traversables : `0` y figure toujours pour les cases vides. Ajouter une autre valeur à cette liste rend toutes les tuiles portant cette valeur traversables ; la retirer les rend solides. Les portes utilisent la valeur `2` et restent solides tant que leur défi associé n’est pas réussi.

Le décor de `game.js` s’appuie sur la carte `HenriMap` : ses 100 × 20 cases sont remises à l’échelle de 3000 × 560 pixels (30 × 28 pixels par case). Les GID Tiled qui n’ont pas d’image disponible sont associés aux motifs de remplacement du `assets/tileset.svg`. Le sol et les plateformes sont dessinés depuis les mêmes rectangles que ceux qui construisent la grille de collision ; les portes sont dessinées depuis les mêmes zones `Level.walls`. La carte TMX originale est conservée dans `assets/henri-map.tmx` pour référence, mais ses tilesets externes ne sont pas requis par le jeu.

À chaque frame, `game.js` calcule le temps écoulé, met à jour le joueur, vérifie les zones de défi, déplace la caméra puis dessine les salles et le personnage. `player.js` garde séparément les fonctions de déplacement, de gravité, de collision et de dessin. Les positions des objets se règlent dans `level.js`.

Pour ajouter une question, ajoutez une zone avec un identifiant dans `Level.challenges`, puis ajoutez une question portant le même identifiant dans `challengeData`, au début de `challenges.js`. La propriété `correctAnswer` correspond à l'index de la bonne réponse : `0` pour la première, `1` pour la deuxième, etc.

Les archives consultables se configurent dans `Level.inventions` : chaque entrée associe une année, une position dans le niveau, un titre, un texte et une expression de la mascotte. Les images correspondantes sont rangées dans `assets/inventions/` sous le nom de l’année, par exemple `2006.png`.

Le personnage utilise les images `assets/player/Punk_idle.png`, `Punk_run.png` et `Punk_jump.png`. Chaque frame source mesure 48 × 48 pixels ; son affichage et ses animations sont gérés dans `player.js`.

## Personnaliser

Les dimensions et positions du monde sont exprimées en pixels dans `js/level.js`. Pour ajouter un défi, ajoutez-le à `Level.challenges`, puis renseignez son contenu dans `js/challenges.js`. Les barrières sont ouvertes quand les quatre défis sont réussis. Pour ajouter une plateforme, renseignez-la dans `Level.platforms` : elle sera incluse à la création de la grille.

## Déployer sur GitHub Pages

1. Ajoutez ces fichiers à la branche `main` du dépôt GitHub.
2. Ouvrez **Settings > Pages**.
3. Dans **Build and deployment**, choisissez **Deploy from a branch**.
4. Sélectionnez **main** et le dossier **/(root)**, puis cliquez sur **Save**.

Le site sera publié à l’adresse Pages indiquée par GitHub. Tous les chemins du projet sont relatifs, sans étape de build.


## Défi CESI — Mascotte

Le **Chat-Archiviste** accompagne le pixel avec des conseils écrits, sans son. Il réagit à l’arrivée au hall ou dans une époque, à une tentative d’utiliser E loin d’une porte et à environ 30 secondes d’inactivité. Ces situations se testent en entrant dans une époque, en pressant E loin d’une porte, puis en laissant le jeu sans action.

Le menu **Niveau d’aide** propose Discrète, Équilibrée, Bavarde et le bonus **Mode Clippy (insistant)**. **Masquer** ferme temporairement sa bulle ; **Couper** désactive ses interventions. Le bouton **Rappeler le guide** permet de le rappeler ou de le réactiver. Le niveau d’aide et l’activation sont mémorisés dans `localStorage` sous `museum-guide-preferences-v1`. Le contenu est textuel, accessible au clavier et les animations respectent `prefers-reduced-motion`.
