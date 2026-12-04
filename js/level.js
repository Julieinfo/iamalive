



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
      { x: 0, y: 430, w: 3000, h: 130 },
      { x: 360, y: 350, w: 100, h: 18 },
      { x: 510, y: 300, w: 100, h: 18 },
      { x: 790, y: 365, w: 110, h: 18 },
      { x: 980, y: 315, w: 110, h: 18 },
      { x: 1160, y: 360, w: 90, h: 18 },
      { x: 1390, y: 360, w: 110, h: 18 },
      { x: 1580, y: 300, w: 130, h: 18 },
      { x: 1760, y: 350, w: 110, h: 18 },
      { x: 2040, y: 370, w: 100, h: 18 },
      { x: 2210, y: 310, w: 120, h: 18 },
      { x: 2390, y: 355, w: 100, h: 18 }
    ],

    walls: [
      { x: 1250, y: 260, w: 24, h: 170, gate: true, unlockId: 'memory' },
      { x: 1900, y: 260, w: 24, h: 170, gate: true, unlockId: 'signal' },
      { x: 2550, y: 260, w: 24, h: 170, gate: true, unlockId: 'echo' }
    ],

    challenges: [
      { id: 'palette', x: 470, y: 365, w: 48, h: 65, title: 'Invention — énergie partagée' },
      { id: 'memory', x: 1085, y: 365, w: 48, h: 65, title: 'Invention — mémoire durable' },
      { id: 'signal', x: 1740, y: 365, w: 48, h: 65, title: 'Exposition — catastrophe évitée' },
      { id: 'echo', x: 2350, y: 365, w: 48, h: 65, title: 'Exposition — mémoire collective' }
    ],

    inventions: [
      {
        year: 2006,
        x: 690,
        y: 370,
        title: 'UNE IDÉE PREND FORME',
        info: 'Archive 2006. Une première invention ouvre une nouvelle période de l’histoire.',
        expression: 'happy'
      },
      {
        year: 2011,
        x: 820,
        y: 370,
        title: 'LE QUOTIDIEN ÉVOLUE',
        info: 'Archive 2011. Les usages changent et les inventions entrent dans le quotidien.',
        expression: 'hmm'
      },
      {
        year: 2016,
        x: 950,
        y: 370,
        title: 'NOUVELLES POSSIBILITÉS',
        info: 'Archive 2016. De nouvelles idées transforment les façons de communiquer.',
        expression: 'shocked'
      },
      {
        year: 2021,
        x: 1080,
        y: 370,
        title: 'LE FUTUR SE DESSINE',
        info: 'Archive 2021. Ces archives aident le musée à imaginer la suite.',
        expression: 'love'
      }
    ],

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
