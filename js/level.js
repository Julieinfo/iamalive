



(function () {
  var level = {
    width: 960,
    height: 560,
    floor: 430,

    rooms: [
      { x: 0, w: 960, name: 'HALL CENTRAL', color: '#1b2940' }
    ],

    pastLamp: { x: 900, y: 314, height: 116 },
    futureExitDoor: { x: 877, y: 328, w: 55, h: 102 },

    platforms: [
      // Le sol reste la seule surface solide du niveau.
      { x: 0, y: 430, w: 960, h: 130 }
    ],

    walls: [],

    challenges: [],

    inventions: [
      { year: 2006, title: 'OUI — BY BREVENDO', info: 'Une excellente console familiale : les humains agitaient les bras et appelaient ça « faire du sport ».', expression: 'happy', image: 'assets/inventions/2006.png', x: 128, y: 270, w: 128, h: 96 },
      { year: 2007, title: 'AIPHONE — BY BANANA', info: 'Les humains ont une capacité fascinante à payer chaque année pour la même chose.', expression: 'shocked', image: 'assets/inventions/2007.png', x: 416, y: 270, w: 128, h: 96 },
      { year: 2013, title: 'GAMESTATION 4 — BY PONY', info: 'La même console que la Gamestation 3, à part qu’il fallait payer pour jouer en ligne.', expression: 'angry', image: 'assets/inventions/2013.png', x: 704, y: 270, w: 128, h: 96 }
    ],

    presentInventions: [
      { year: 2018, title: 'CHAT CPT - BY CLOSED-AI', info: 'ET DIRE QUE DES GENS ONT ENTREPRIT DES ÉTUDES POUR APPRENDRE À PROGRAMMER', expression: 'stars', image: 'assets/inventions/2018.png', x: 128, y: 270, w: 128, h: 96 },
      { year: 2024, title: 'PREMIER IMPLANT CEREBRAL - BY VOID-S', info: 'AVANT ÇA LES JOUEURS D\'ÉCHECS UTILISAIENT UN AUTRE TYPE D\'IMPLANT POUR TRICHER... ', expression: 'eyes', image: 'assets/inventions/2024.png', x: 416, y: 270, w: 128, h: 96 },
      { year: 2026, title: 'LITTLE THEFT MOTOR - BY POPSTAR', info: 'TOUT CES COUPLES BRISÉS', expression: 'sad', image: 'assets/inventions/2026.png', x: 704, y: 270, w: 128, h: 96 }
    ],

    futureInventions: [
      { year: 2046, title: '???', info: ' ÉTRANGE SILHOUETTE DE DOS', expression: 'normal', image: 'assets/inventions/2046.png', x: 416, y: 270, w: 128, h: 96 }
    ],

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
