



(function () {
  var level = {
    width: 960,
    height: 560,
    floor: 430,

    rooms: [
      { x: 0, w: 960, name: 'HALL CENTRAL', color: '#1b2940' }
    ],

    platforms: [
      // Le sol reste la seule surface solide du niveau.
      { x: 0, y: 430, w: 960, h: 130 }
    ],

    walls: [],

    challenges: [],

    inventions: [],

    // Le niveau se limite au hall qui contient les trois portes.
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
