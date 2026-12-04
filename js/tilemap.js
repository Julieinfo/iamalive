(function () {
  // Les valeurs de cette liste traversent le joueur sans collision.
  // La valeur 0 représente toujours une case vide.
  var TUILES_SANS_COLLISION = [0];
  var VALEUR_TERRAIN = 1;
  var VALEUR_PORTE = 2;
  var MATERIAU_SOL = 1;
  var MATERIAU_PLATEFORME = 2;
  var MATERIAU_PORTE = 3;

  function createEmptyGrid(columns, rows) {
    var grid = [];
    var rowIndex;
    var columnIndex;
    var row;

    for (rowIndex = 0; rowIndex < rows; rowIndex += 1) {
      row = [];
      for (columnIndex = 0; columnIndex < columns; columnIndex += 1) {
        row.push(0);
      }
      grid.push(row);
    }

    return grid;
  }

  function fillRectangle(grid, materials, origins, tileSize, rectangle, value, material) {
    var firstColumn = Math.floor(rectangle.x / tileSize);
    var lastColumn = Math.ceil((rectangle.x + rectangle.w) / tileSize);
    var firstRow = Math.floor(rectangle.y / tileSize);
    var lastRow = Math.ceil((rectangle.y + rectangle.h) / tileSize);
    var rowIndex;
    var columnIndex;

    for (rowIndex = firstRow; rowIndex < lastRow; rowIndex += 1) {
      for (columnIndex = firstColumn; columnIndex < lastColumn; columnIndex += 1) {
        if (grid[rowIndex] && columnIndex >= 0 && columnIndex < grid[rowIndex].length) {
          grid[rowIndex][columnIndex] = value;
          materials[rowIndex][columnIndex] = material;
          origins[rowIndex][columnIndex] = rectangle;
        }
      }
    }
  }

  function createFromLevel(width, height, platforms, walls, henriMap) {
    // Deux pixels par tuile gardent les bords exacts des plateformes actuelles.
    var tileSize = 2;
    var columns = Math.ceil(width / tileSize);
    var rows = Math.ceil(height / tileSize);
    var grid = createEmptyGrid(columns, rows);
    var materials = createEmptyGrid(columns, rows);
    var origins = createEmptyGrid(columns, rows);
    var platformIndex;
    var wallIndex;

    for (platformIndex = 0; platformIndex < platforms.length; platformIndex += 1) {
      if (platforms[platformIndex].y === height - platforms[platformIndex].h) {
        fillRectangle(
          grid,
          materials,
          origins,
          tileSize,
          platforms[platformIndex],
          VALEUR_TERRAIN,
          MATERIAU_SOL
        );
      } else {
        fillRectangle(
          grid,
          materials,
          origins,
          tileSize,
          platforms[platformIndex],
          VALEUR_TERRAIN,
          MATERIAU_PLATEFORME
        );
      }
    }

    for (wallIndex = 0; wallIndex < walls.length; wallIndex += 1) {
      if (walls[wallIndex].gate) {
        fillRectangle(
          grid,
          materials,
          origins,
          tileSize,
          walls[wallIndex],
          VALEUR_PORTE,
          MATERIAU_PORTE
        );
      }
    }

    return {
      tileSize: tileSize,
      columns: columns,
      rows: rows,
      data: grid,
      materials: materials,
      origins: origins,
      henriMap: henriMap
    };
  }

  function getTileValue(tilemap, column, row) {
    if (row < 0 || row >= tilemap.rows || column < 0 || column >= tilemap.columns) {
      return 0;
    }

    return tilemap.data[row][column];
  }

  function isTileTraversable(value) {
    return TUILES_SANS_COLLISION.indexOf(value) !== -1;
  }

  function isTileSolid(tilemap, column, row, walls) {
    var value = getTileValue(tilemap, column, row);
    var wallIndex;
    var wall;
    var worldX;
    var worldY;

    if (isTileTraversable(value)) {
      return false;
    }

    if (value === VALEUR_PORTE) {
      worldX = column * tilemap.tileSize;
      worldY = row * tilemap.tileSize;

      for (wallIndex = 0; wallIndex < walls.length; wallIndex += 1) {
        wall = walls[wallIndex];
        if (wall.gate && worldX >= wall.x && worldX < wall.x + wall.w &&
            worldY >= wall.y && worldY < wall.y + wall.h) {
          return !GameState.has(wall.unlockId);
        }
      }
    }

    return true;
  }

  window.TileMap = {
    TUILES_SANS_COLLISION: TUILES_SANS_COLLISION,
    createFromLevel: createFromLevel,
    getTileValue: getTileValue,
    isTileSolid: isTileSolid
  };
})();
