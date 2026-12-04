(function () {
  var mapWidth = 30 * 32;
  var portalHeight = 96;
  var portalTop = 334;
  var portals = [
    { x: 160, width: 64, map: 'past', label: 'PASSÉ · 2026' },
    { x: 448, width: 64, map: 'present', label: 'PRÉSENT · 2036' },
    { x: 736, width: 64, map: 'future', label: 'FUTUR · 2046' }
  ];

  function findNearby(player) {
    var cycle = Math.floor(player.x / mapWidth);
    var nearestPortal = null;
    var nearestDistance = Infinity;
    var cycleOffset;
    var portalIndex;
    var portal;
    var portalX;
    var playerCenterX;
    var distance;
    var overlapsHorizontally;
    var overlapsVertically;

    for (cycleOffset = cycle - 1; cycleOffset <= cycle + 1; cycleOffset += 1) {
      for (portalIndex = 0; portalIndex < portals.length; portalIndex += 1) {
        portal = portals[portalIndex];
        portalX = cycleOffset * mapWidth + portal.x;
        overlapsHorizontally = player.x + player.w > portalX - 28 &&
          player.x < portalX + portal.width + 28;
        overlapsVertically = player.y + player.h > portalTop &&
          player.y < portalTop + portalHeight;

        if (!overlapsHorizontally || !overlapsVertically) {
          continue;
        }

        playerCenterX = player.x + player.w / 2;
        distance = Math.abs(playerCenterX - (portalX + portal.width / 2));
        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearestPortal = {
            map: portal.map,
            label: portal.label
          };
        }
      }
    }

    return nearestPortal;
  }

  function getLabel(mapName) {
    var labels = {
      lobby: 'HALL CENTRAL',
      past: 'PASSÉ · 2026',
      present: 'PRÉSENT · 2036',
      future: 'FUTUR · 2046'
    };

    return labels[mapName] || labels.lobby;
  }

  function isNearReturnDoor(player, mapName) {
    var returnDoorX = 32;
    var returnDoorRight = returnDoorX + 64;
    var returnDoorBottom = portalTop + portalHeight;
    var overlapsHorizontally;
    var overlapsVertically;

    if (mapName === 'lobby') {
      return false;
    }

    overlapsHorizontally = player.x + player.w > returnDoorX - 28 &&
      player.x < returnDoorRight + 28;
    overlapsVertically = player.y + player.h > portalTop &&
      player.y < returnDoorBottom;

    // Le retour est autorisé uniquement si la hitbox du joueur touche la zone de cette porte.
    return overlapsHorizontally && overlapsVertically;
  }

  window.SimonPortals = {
    findNearby: findNearby,
    isNearReturnDoor: isNearReturnDoor,
    getLabel: getLabel
  };
})();
