# Le musée des rouilles de l’Humanité

Jeu de plateforme 2D statique pour la Nuit de l’Info 2026. Le visiteur explore les salles du passé, du présent et du futur, consulte leurs archives et cherche les trois clés nécessaires à la sortie.

## Jouer en local

Ouvre `index.html` dans un navigateur récent. Si les médias locaux ne se chargent pas avec `file://`, lance un serveur statique, par exemple `python3 -m http.server 8000`, puis visite `http://localhost:8000`.

- Flèches ou A/D : marcher ; Espace ou flèche haut : sauter.
- E devant une porte : entrer dans une époque ou revenir au hall.
- E près d’une archive : l’ouvrir ; Échap : la fermer.
- Passe l’introduction avec le bouton prévu. La musique démarre au premier clic ou à la première touche si la lecture automatique est bloquée.

## Fonctionnalités de la version finale

- Les archives du passé, du présent et du futur proposent des interactions distinctes : le PIN `2358` sur le téléphone de 2007 donne une clé ; le faux chat CPT de 2018 donne une autre clé avec le mot « clé » ou « cle » ; le tableau 2046 permet de choisir une voie et de récupérer la troisième clé.
- La console 2006 révèle un disque Morse. Le bouton du disque permet ensuite de consulter le code.
- La sortie du futur ne s’ouvre qu’après récupération des trois clés.
- La musique varie selon la salle. Les pistes et la vidéo d’introduction sont des fichiers locaux dans `assets/`.

## Structure

- `index.html` : canvas, introduction, inventaire et fenêtres Morse.
- `css/style.css` : affichage plein écran, archives, introduction, inventaire et mascotte.
- `js/game.js` : boucle de jeu, caméra, audio, portes, fin et introduction.
- `js/player.js` : personnage, commandes, gravité et collisions.
- `js/level.js` : géométrie du musée et position des archives.
- `js/inventions.js` : consultation des archives, PIN, faux chat, choix du futur.
- `js/morse-disk.js` : collecte et consultation du disque Morse.
- `js/state.js` : progression des clés pendant la session.
- `assets/` : sprites, archives, tileset et médias audio/vidéo locaux.

## Défi CESI — Mascotte

Le **Chat-Archiviste** accompagne le pixel avec des conseils écrits, sans son. Il réagit à l’entrée dans une salle, à une tentative d’utiliser E loin d’une porte et après environ 30 secondes d’inactivité. Ces situations se testent en entrant dans une époque, en pressant E loin d’une porte, puis en laissant le jeu sans action.

Le menu **Niveau d’aide** propose Discrète, Équilibrée, Bavarde et le bonus **Mode Clippy (insistant)**. **Masquer** ferme temporairement sa bulle ; **Couper** désactive ses interventions. Le bouton **Rappeler le guide** permet de le rappeler ou de le réactiver. Les réglages sont mémorisés dans `localStorage`. Le contenu est textuel, accessible au clavier et les animations respectent `prefers-reduced-motion`.

## Déploiement GitHub Pages

Pousse les fichiers sur GitHub, puis choisis **Settings > Pages > Deploy from a branch**, la branche `main` et le dossier `/(root)`. Les médias du jeu sont locaux, sans CDN.
