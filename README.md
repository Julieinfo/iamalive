# Le musée numérique

<p align="center">
  <img src="groupe.png" alt="Photo de l’équipe" width="700">
</p>

Jeu de plateforme 2D réalisé pour la **Nuit de l’Info 2026**, sur le sujet national **« Le musée des réussites de l’Humanité (2006 → 2046) »**.

De retour de 2046, le visiteur parcourt un musée en pixel art qui porte un regard ironique sur vingt ans d’« inventions » humaines. Il traverse trois salles (**Passé**, **Présent**, **Futur**), consulte les archives et doit récupérer **trois clés** pour sortir du musée.
  
- 🐳 **Image Docker :** `ghcr.io/julieinfo/iamalive:latest`
- 🧩 **Énigmes et solutions :** [ENIGMA.md](ENIGMA.md)

---

## Jouer 🎮

### En ligne
`https://www.i-am-alive.tech/` 
### En local
```bash
git clone https://github.com/Julieinfo/iamalive.git
cd iamalive
python3 -m http.server 8000
# puis ouvrir http://localhost:8000
```

### Avec Docker
```bash
docker run --rm -p 8080:8080 ghcr.io/julieinfo/iamalive:latest
# puis ouvrir http://localhost:8080
```

### Commandes
| Touche | Action |
|--------|--------|
| ← → / A D | Marcher |
| Espace / ↑ | Sauter |
| E devant une porte | Entrer dans une époque / revenir au hall |
| E près d’une archive | Ouvrir l’archive |
| Échap | Fermer une fenêtre |

L’introduction vidéo peut être passée avec le bouton prévu. La musique démarre au premier clic ou à la première touche si le navigateur bloque la lecture automatique.

---

## Le musée

| Salle | Archives exposées |
|-------|-------------------|
| **Passé** | 2006 *OUI by Brevendo* · 2007 *Aiphone by Banana* · 2013 *Gamestation 4 by Pony* |
| **Présent** | 2018 *Chat CPT by Closed-AI* · 2024 *Premier implant cérébral by Void-S* · 2026 *Little Theft Motor by Popstar* |
| **Futur** | 2046 *???* |

Chaque archive s’ouvre dans une fenêtre avec son illustration et le commentaire du Chat-Archiviste. La musique change selon la salle.

---

## Défis relevés

### 🏛️ Défi national — Le musée des réussites de l’Humanité
Un musée jouable organisé en salles thématiques (Passé / Présent / Futur), avec une visite guidée par une mascotte et un parcours de 2006 à 2046.

### 🔐 Cyber Escape Challenge — AMAN Technologies
Un mini escape game intégré au musée : trois énigmes pour récupérer trois clés et ouvrir la porte de sortie.
- **Cryptographie** : un code PIN transmis en Morse par une lampe.
- **Sécurité des IA** : un faux chatbot à faire parler (injection de prompt).
- **Choix final** : une question qui décide de la fin.

Le joueur saisit ses réponses (pavé PIN, prompt, boutons) et le jeu vérifie s’il a réussi. Détail et solutions : [ENIGMA.md](ENIGMA.md).

### 🐱 Faire revenir une mascotte d’antan — CESI Arras
Le **Chat-Archiviste** accompagne le visiteur avec des bulles de texte, sans son.
- **Contexte** : il réagit à l’arrivée dans une salle, à une touche E pressée loin d’une porte, à l’ouverture d’une archive, à une clé trouvée, à trois prompts ratés et à 30 secondes d’inactivité.
- **Aide utile** : il explique les commandes, rappelle comment entrer et sortir des salles et donne un indice dans l’énigme du chat CPT.
- **Contrôle** : menu **Niveau d’aide** (Discrète, Équilibrée, Bavarde et le bonus **Mode Clippy (insistant)**), bouton **Masquer**, bouton **Couper**, bouton **Rappeler le guide**. Les réglages sont mémorisés dans `localStorage`.
- **Accessibilité** : utilisable au clavier, contenu entièrement textuel, animations désactivées avec `prefers-reduced-motion`.

### 🐳 Le dRAMe de la pénurie — DO IT Montpellier
Image Docker la plus petite possible, publiée sur GHCR : `ghcr.io/julieinfo/iamalive:latest`.
- **Serveur** : [asmttpd](https://github.com/nemasu/asmttpd), un serveur web en assembleur x86-64 d’environ 7 Ko, relié sans padding.
- **Site** : CSS et JS minifiés et intégrés à la page, puis la page entière compressée avec zopfli (`g.bin`) et décompressée par le navigateur (`DecompressionStream`).
- **Médias** : PNG en WebP, images redimensionnées, vidéo réencodée, petites images intégrées en data URI, musique remplacée par 1 s de silence (`--build-arg MUSIC=1` pour la remettre).
- **Image finale** : `FROM scratch`, une seule couche, utilisateur non root, aucun téléchargement à l’exécution.
- **Taille sur disque :** `___ Ko` *(à compléter)*

```bash
docker build -t iamalive .
docker image ls iamalive
```

La publication est automatique à chaque push sur `main` (`.github/workflows/docker-publish.yml`).

### 🎤 Pitch — SI4P
Présentation de 3 minutes du sujet national : se trouve directement dans le site

---

## Structure du projet

```
index.html                    canvas, introduction, inventaire, fenêtre Morse
css/style.css                 affichage, archives, inventaire, mascotte
js/game.js                    boucle de jeu, caméra, audio, portes, lampe Morse, sortie
js/player.js                  personnage, commandes, gravité, collisions
js/level.js                   géométrie du musée et liste des archives
js/inventions.js              archives et énigmes (PIN, chat CPT, tableau 2046)
js/morse-disk.js              disque Morse
js/state.js                   clés récupérées
js/cat-mascot.js              Chat-Archiviste
js/simon-portals.js           portes du hall
js/henri-map*.js, tilemap.js  cartes et rendu
assets/                       sprites, archives, musiques, vidéo
Dockerfile, build-site.mjs    image Docker minimale
```

