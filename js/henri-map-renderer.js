(function () {
  var map = window.HenriMapV2;
  var tileImages = {
    background: loadImage('assets/henri-map-v2/map/Tile_97.png'),
    frame: loadImage('assets/henri-map-v2/map/FrameMap.png'),
    tile32: loadImage('assets/henri-map-v2/map/Tile_32.png'),
    tile13: loadImage('assets/henri-map-v2/map/Tile_13.png'),
    museum: loadImage('assets/henri-map-v2/map/Museum_room_1_layer_2_32x32.png'),
    fallback: loadImage('assets/tileset.svg')
  };
  var mapCanvas = null;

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

  function getTileSource(gid) {
    if (gid === 8) {
      return { image: tileImages.background, column: 0, row: 0 };
    }
    if (gid >= 93 && gid <= 173) {
      return { image: tileImages.frame, column: (gid - 93) % 9, row: Math.floor((gid - 93) / 9) };
    }
    if (gid === 175) {
      return { image: tileImages.tile32, column: 0, row: 0 };
    }
    if (gid === 177) {
      return { image: tileImages.tile13, column: 0, row: 0 };
    }
    if (gid >= 178 && gid <= 517) {
      return { image: tileImages.museum, column: (gid - 178) % 20, row: Math.floor((gid - 178) / 20) };
    }
    if (gid === 1249) {
      // Le visuel original manque : une vignette d’archive du tileset du jeu le remplace.
      return { image: tileImages.fallback, sourceX: 160, sourceY: 0 };
    }

    return null;
  }

  function drawTile(context, rawGid, x, y) {
    var gid = rawGid & 0x1FFFFFFF;
    var tile = getTileSource(gid);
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

  function createMapCanvas() {
    var layerIndex;
    var tileIndex;
    var layer;
    var rawGid;
    var x;
    var y;
    var context;

    if (!map || !imagesAreReady()) {
      return;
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
        drawTile(context, rawGid, x, y);
      }
    }
  }

  function draw(context, cameraX, viewWidth) {
    var firstMapX;
    var mapX;

    if (!mapCanvas) {
      createMapCanvas();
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
  }

  window.HenriMapRenderer = {
    draw: draw
  };
})();
