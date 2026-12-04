(function () {
  var tileImages = {
    background: loadImage('assets/henri-map-v2/map/Tile_97.png'),
    frame: loadImage('assets/henri-map-v2/map/FrameMap.png'),
    tile32: loadImage('assets/henri-map-v2/map/Tile_32.png'),
    tile13: loadImage('assets/henri-map-v2/map/Tile_13.png'),
    museum: loadImage('assets/henri-map-v2/map/Museum_room_1_layer_2_32x32.png'),
    fallback: loadImage('assets/tileset.svg'),
    pastPortal: loadImage('assets/simon/portals/porte-passe.png'),
    presentPortal: loadImage('assets/simon/portals/porte-present.png'),
    futurePortal: loadImage('assets/simon/portals/porte-futur.png')
  };
  var mapCanvases = {};

  function loadImage(path) {
    var image = new Image();
    image.src = path;
    return image;
  }

  function imagesAreReady() {
    var imageNames = Object.keys(tileImages);
    var imageIndex;
    var image;

    for (imageIndex = 0; imageIndex < imageNames.length; imageIndex += 1) {
      image = tileImages[imageNames[imageIndex]];
      if (!image.complete || image.naturalWidth === 0) {
        return false;
      }
    }

    return true;
  }

  function getTileSource(gid, mapName) {
    var tileNumber;

    // Les exports Tiled partagent ces plages de GID, adaptées aux images déjà présentes.
    if (gid === 1) {
      return { image: tileImages.background, column: 0, row: 0 };
    }
    if (gid >= 2 && gid <= 82) {
      tileNumber = gid - 2;
      return { image: tileImages.frame, column: tileNumber % 9, row: Math.floor(tileNumber / 9) };
    }
    if (gid >= 83 && gid <= 422) {
      tileNumber = gid - 83;
      return { image: tileImages.museum, column: tileNumber % 20, row: Math.floor(tileNumber / 20) };
    }
    if (gid === 423) {
      return { image: tileImages.tile32, column: 0, row: 0 };
    }
    if (gid === 424) {
      return { image: tileImages.tile13, column: 0, row: 0 };
    }

    if (mapName === 'lobby' && gid >= 425 && gid <= 432) {
      tileNumber = gid - 425;
      return { image: tileImages.pastPortal, column: tileNumber % 2, row: Math.floor(tileNumber / 2) };
    }
    if (mapName === 'lobby' && gid >= 433 && gid <= 440) {
      tileNumber = gid - 433;
      return { image: tileImages.presentPortal, column: tileNumber % 2, row: Math.floor(tileNumber / 2) };
    }
    if (mapName === 'lobby' && gid >= 441 && gid <= 448) {
      tileNumber = gid - 441;
      return { image: tileImages.futurePortal, column: tileNumber % 2, row: Math.floor(tileNumber / 2) };
    }
    if (mapName === 'present' && gid >= 433 && gid <= 440) {
      tileNumber = gid - 433;
      return { image: tileImages.presentPortal, column: tileNumber % 2, row: Math.floor(tileNumber / 2) };
    }
    if (mapName === 'future' && gid >= 425 && gid <= 432) {
      tileNumber = gid - 425;
      return { image: tileImages.futurePortal, column: tileNumber % 2, row: Math.floor(tileNumber / 2) };
    }

    return null;
  }

  function drawTile(context, rawGid, x, y, mapName) {
    var gid = rawGid & 0x1FFFFFFF;
    var tile = getTileSource(gid, mapName);
    var sourceX;
    var sourceY;

    if (!tile) {
      return;
    }

    sourceX = tile.sourceX;
    sourceY = tile.sourceY;
    if (sourceX === undefined) {
      sourceX = tile.column * 32;
      sourceY = tile.row * 32;
    }

    context.save();
    context.translate(x + 16, y + 16);
    context.scale((rawGid & 0x80000000) ? -1 : 1, (rawGid & 0x40000000) ? -1 : 1);
    if (rawGid & 0x20000000) {
      context.transform(0, 1, 1, 0, 0, 0);
    }
    context.drawImage(tile.image, sourceX, sourceY, 32, 32, -16, -16, 32, 32);
    context.restore();
  }

  function createMapCanvas(mapName) {
    var map = window.SimonMaps[mapName];
    var mapCanvas;
    var layerIndex;
    var tileIndex;
    var layer;
    var rawGid;
    var x;
    var y;
    var context;

    if (!map || !imagesAreReady()) {
      return null;
    }

    mapCanvas = document.createElement('canvas');
    mapCanvas.width = map.width * map.tilewidth;
    mapCanvas.height = map.height * map.tileheight;
    context = mapCanvas.getContext('2d');
    context.imageSmoothingEnabled = false;

    for (layerIndex = 0; layerIndex < map.layers.length; layerIndex += 1) {
      layer = map.layers[layerIndex];
      if (!layer.visible || layer.type !== 'tilelayer') {
        continue;
      }

      for (tileIndex = 0; tileIndex < layer.data.length; tileIndex += 1) {
        rawGid = layer.data[tileIndex];
        if (!rawGid) {
          continue;
        }

        x = (tileIndex % layer.width) * map.tilewidth;
        y = Math.floor(tileIndex / layer.width) * map.tileheight;
        drawTile(context, rawGid, x, y, mapName);
      }
    }

    mapCanvases[mapName] = mapCanvas;
    return mapCanvas;
  }

  function drawReturnDoor(context, cameraX, mapName) {
    var doorImage;

    if (mapName === 'past') {
      doorImage = tileImages.pastPortal;
    } else if (mapName === 'present') {
      doorImage = tileImages.presentPortal;
    } else if (mapName === 'future') {
      doorImage = tileImages.futurePortal;
    } else {
      return;
    }

    // La porte d’entrée reste visible au même endroit pour permettre le retour au hall.
    context.drawImage(doorImage, 0, 32, 64, 96, 32 - cameraX, 334, 64, 96);
  }

  function draw(context, cameraX, viewWidth, mapName) {
    var mapCanvas = mapCanvases[mapName];
    var firstMapX;
    var mapX;

    if (!mapCanvas) {
      mapCanvas = createMapCanvas(mapName);
    }
    if (!mapCanvas) {
      return;
    }

    firstMapX = Math.floor(cameraX / mapCanvas.width) * mapCanvas.width;
    mapX = firstMapX;
    while (mapX < cameraX + viewWidth) {
      // La carte est répétée dans le monde continu et alignée sur le sol du niveau.
      context.drawImage(mapCanvas, mapX - cameraX, -18);
      mapX += mapCanvas.width;
    }

    drawReturnDoor(context, cameraX, mapName);
  }

  window.HenriMapRenderer = {
    draw: draw
  };
})();
