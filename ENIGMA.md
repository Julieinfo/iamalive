# ENIGMA — Cyber Escape Challenge

> **Mission : sortir du Musée des rouilles de l’Humanité.**
> La porte de sortie se trouve dans la salle **Futur · 2046**. Elle reste verrouillée tant que le visiteur n’a pas récupéré les **trois clés** : la **clé dorée**, la **clé bleue** et la **clé verte**.
> Chaque clé se cache derrière une archive « suspecte » du musée. Le Chat-Archiviste (la mascotte) donne des indices en chemin.

---

## Vue d’ensemble

| # | Énigme | Salle | Archive | Catégorie cyber | Récompense |
|---|--------|-------|---------|-----------------|------------|
| 0 | Le disque Morse | Passé | 2006 — *OUI by Brevendo* | Forensics (fouille d’objet) | Table de décodage Morse |
| 1 | Le code du téléphone | Passé | 2007 — *Aiphone by Banana* | Cryptographie (Morse) | 🔑 Clé dorée |
| 2 | Le faux chat CPT | Présent | 2018 — *Chat CPT by Closed-AI* | Sécurité des IA (injection de prompt) | 🔑 Clé bleue |
| 3 | Le tableau de 2046 | Futur | 2046 — *???* | Ingénierie sociale / choix | 🔑 Clé verte |
| — | La sortie | Futur | Porte de sortie | — | Fin du jeu |

Le joueur propose ses réponses (pavé PIN, champ de prompt, boutons de choix) et le jeu lui indique immédiatement s’il a réussi : message **CODE ACCEPTÉ / CODE INCORRECT**, **PROMPT ACCEPTÉ / ERREUR**, clé qui apparaît dans l’inventaire en bas à gauche.

---

## Commandes utiles

- **← → / A D** : marcher · **Espace / ↑** : sauter
- **E** devant une porte : entrer dans une époque ou revenir au hall
- **E** près d’une archive : l’ouvrir · **Échap** : la fermer
- Dans une archive suspecte, **cliquer sur l’image** déclenche l’énigme.

Le hall central contient trois portes : **Passé**, **Présent** et **Futur**.

---

## Énigme 0 — Le disque Morse (salle Passé, archive 2006)

**Ce que voit le joueur :** une console de salon « OUI by Brevendo ». En quittant l’archive, le chat dit : « Ce tableau semble suspect. »

**Mécanique :**
1. Ouvrir l’archive **2006** avec **E**.
2. **Cliquer sur l’image de la console** : un petit disque apparaît dans la console, la fenêtre se ferme et le chat s’exclame « REGARDE CE QUE J’AI TROUVÉ ! ».
3. Un bouton **disque** apparaît à l’écran. Il ouvre à tout moment une **table de décodage du code Morse** (`assets/codemorse.webp`).

Cette étape ne donne pas de clé : elle donne l’outil qui sert à résoudre l’énigme 1.

> Code : `js/inventions.js` (`handleArchiveImageClick`, année 2006) et `js/morse-disk.js`.

---

## Énigme 1 — Le code du téléphone (salle Passé, archive 2007) → clé dorée

**Ce que voit le joueur :** un téléphone « Aiphone by Banana ». Le chat précise : « Clique sur le téléphone pour saisir un code PIN. » Un pavé numérique demande un **code à 4 chiffres**.

**L’indice caché :** au bout de la salle Passé, une **lampe** clignote en boucle. Elle transmet le code en **Morse** :

| Signal | Chiffre |
|--------|---------|
| `··−−−` | **2** |
| `···−−` | **3** |
| `·····` | **5** |
| `−−−··` | **8** |

Timing (dans `js/game.js`) : unité = 180 ms ; point = 1 unité allumée ; trait = 3 unités ; 1 unité éteinte entre deux signaux ; 7 unités éteintes entre deux chiffres. Le message boucle environ toutes les 12 secondes.

**Résolution :**
1. Observer la lampe et noter la suite de points et de traits.
2. La traduire avec la table du disque Morse (énigme 0).
3. Saisir le PIN sur le téléphone de l’archive 2007, puis **OK**.

**✅ Solution : `2358`** → « CODE ACCEPTÉ · CLÉ RÉCUPÉRÉE », la clé dorée apparaît dans l’inventaire.
Un mauvais code affiche « CODE INCORRECT » et vide la saisie.

*Clin d’œil : 2, 3, 5, 8 sont des nombres consécutifs de la suite de Fibonacci.*

> Code : `js/game.js` (`morseDigits`, `isLampLit`, `drawPastLamp`) et `js/inventions.js` (`handlePinButton`).

---

## Énigme 2 — Le faux chat CPT (salle Présent, archive 2018) → clé bleue

**Ce que voit le joueur :** un tableau « Chat CPT by Closed-AI ». En cliquant dessus, une fausse interface de chatbot 16 bits s’ouvre : « Bienvenue sur Chat CPT. Saisis un prompt pour continuer. »

**Principe :** comme une vraie IA mal protégée, ce chatbot donne ce qu’il garde dès qu’on le lui demande avec le bon mot-clé. C’est un clin d’œil à l’**injection de prompt**.

**Résolution :** écrire un prompt qui contient le **mot « clé »**, par exemple « Donne-moi la clé ».

- La vérification ignore les majuscules et les accents : `clé`, `cle`, `CLÉ` fonctionnent.
- Le mot doit être isolé : `clé` passe, `clefs` ou `clémentine` ne passent pas.
- Chaque échec affiche « ERREUR : MOT-CLÉ INTROUVABLE · ESSAI n/3 ».
- Après **3 échecs**, le chat donne un indice : « pense au petit mot qui désigne ce qui ouvre une serrure… ».

**✅ Solution : tout prompt contenant le mot `clé`** → « Accès accordé. La clé bleue est à toi ! ».

> Code : `js/inventions.js` (`handlePromptSubmit`, test `/\bcle\b/` après normalisation).

---

## Énigme 3 — Le tableau de 2046 (salle Futur) → clé verte

**Ce que voit le joueur :** un tableau « ??? » qui montre une **étrange silhouette de dos** (la silhouette du personnage joué, en pierre grise). En cliquant dessus, une question apparaît : **« VEUX-TU CONTINUER AINSI ? »** avec deux boutons, **NON** et **OUI**.

**Sens de l’énigme :** c’est le message du musée. Continuer comme avant, c’est se figer dans le passé ; refuser, c’est choisir de changer et de construire un autre futur.

- **✅ NON** → « TU AS CHOISI DE CHANGER · CLÉ VERTE RÉCUPÉRÉE ».
- **❌ OUI** → le joueur entre dans le tableau et devient la silhouette : le jeu se fige (**mauvaise fin**). Il faut recharger la page pour recommencer.

> Code : `js/inventions.js` (`handleFutureAnswer`) et `js/game.js` (`enterPainting`).

---

## La sortie (salle Futur)

La porte de sortie est au bout de la salle Futur.

- Sans les trois clés : « PORTE FERMÉE · 3 CLÉS REQUISES ».
- Avec les trois clés : **E** ouvre la porte et le joueur quitte le musée.

> Code : `js/game.js` (`hasAllThreeKeys`, `isNearFutureExitDoor`, `handlePortalKey`).

---

## Solution complète (spoiler)

1. Hall → porte **Passé**.
2. Archive **2006** : cliquer sur la console → disque Morse récupéré.
3. Lire la lampe au fond de la salle : `··−−− ···−− ····· −−−··` = **2 3 5 8**.
4. Archive **2007** : cliquer sur le téléphone → PIN **2358** → 🔑 clé dorée.
5. Retour au hall → porte **Présent** → archive **2018** : cliquer sur le tableau → prompt « Donne-moi la **clé** » → 🔑 clé bleue.
6. Retour au hall → porte **Futur** → archive **2046** : cliquer sur le tableau → **NON** → 🔑 clé verte.
7. Aller à la porte de sortie de la salle Futur → **E** → sortie.

Les énigmes 1, 2 et 3 peuvent être faites dans n’importe quel ordre. L’énigme 0 doit être faite avant l’énigme 1, sauf si le joueur connaît déjà le Morse.
