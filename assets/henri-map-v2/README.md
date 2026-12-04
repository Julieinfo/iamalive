# Variante de carte Henri (Tiled)

Cet ensemble contient la carte Tiled `sans-titre.tmx` en 30 × 20 tuiles de 32 px et les images sources fournies dans `map/`.

Les données de la carte sont chargées par `js/henri-map-v2.js` sous le nom `window.HenriMapV2`. `js/henri-map-renderer.js` dessine ses couches visibles et répète la salle horizontalement pour couvrir le monde actuel.

Le rendu ne change pas `Level`, les collisions ni le personnage. Le GID 1249 du TMX pointe vers une image absente ; il est remplacé par la vignette d’archive du tileset déjà présent dans le jeu. Les autres GID visibles sont associés aux images fournies dans `map/`.
