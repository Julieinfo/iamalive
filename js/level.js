



(function () {
  var level = {
    width: 3000,
    height: 560,
    floor: 430,

    rooms: [
      { x: 0, w: 600, name: 'SEUIL · 2026', color: '#1b2940' },
      { x: 600, w: 650, name: 'INVENTIONS DE DEMAIN', color: '#292343' },
      { x: 1250, w: 650, name: 'CATASTROPHES ÉVITÉES', color: '#20363a' },
      { x: 1900, w: 650, name: 'MÉMOIRE COLLECTIVE', color: '#3b2b35' },
      { x: 2550, w: 450, name: 'SORTIE · 2046', color: '#25313f' }
    ],

    platforms: [
      // Le sol reste la seule surface solide du niveau.
      { x: 0, y: 430, w: 3000, h: 130 }
    ],

    walls: [],

    challenges: [],

    inventions: [],

    exit: { x: 2860, y: 340, w: 60, h: 90 }
  };

  // La grille de collision est construite à partir des plateformes et portes existantes.
  // Les objets Level restent disponibles pour le dessin et les défis.
  level.tilemap = TileMap.createFromLevel(
    level.width,
    level.height,
    level.platforms,
    level.walls,
    window.HenriMap
  );

  window.Level = level;
})();
