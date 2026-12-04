



(function () {
  var canvas = document.getElementById('game-canvas');
  var context = canvas.getContext('2d');
  var screenWidth = 0;
  var screenHeight = 0;
  var worldScale = 1;
  var cameraX = 0;
  var cameraY = 0;
  var previousFrameTime = 0;
  var zoom = 1.6;
  var player;
  var hud;
  var helpText;
  var currentMap = 'lobby';
  var museumTileset = new Image();
  museumTileset.src = 'assets/tileset.svg';

  
  function getElement(id) {
    return document.getElementById(id);
  }

  
  function createGameInterface() {
    hud = document.createElement('div');
    hud.className = 'game-hud';
    hud.setAttribute('aria-live', 'polite');
    hud.innerHTML = '<strong>MUSÉE DES ROUILLES · 2046</strong>' +
      '<span class="room-name" id="room-label">SEUIL · 2026</span>' +
      '<span class="simon-era-label" id="simon-era-label">HALL CENTRAL</span>';
    document.body.appendChild(hud);

    helpText = document.createElement('div');
    helpText.className = 'game-help';
    helpText.textContent = '← → / A D : BOUGER   ·   ESPACE / ↑ : SAUTER';
    document.body.appendChild(helpText);
  }

  
  function resizeCanvas() {
    var pixelRatio = window.devicePixelRatio || 1;

    if (pixelRatio > 2) {
      pixelRatio = 2;
    }

    screenWidth = window.innerWidth;
    screenHeight = window.innerHeight;
    canvas.width = Math.round(screenWidth * pixelRatio);
    canvas.height = Math.round(screenHeight * pixelRatio);
    canvas.style.width = screenWidth + 'px';
    canvas.style.height = screenHeight + 'px';
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    context.imageSmoothingEnabled = false;
    worldScale = screenHeight / Level.height * zoom;
  }

  function drawExit() {
    var exit = Level.exit;
    var exitX = exit.x - cameraX;
    var isOpen = GameState.allDone();

    if (museumTileset.complete && museumTileset.naturalWidth >= 224) {
      if (isOpen) {
        context.drawImage(museumTileset, 192, 0, 32, 32, exitX, exit.y, exit.w, exit.h);
      } else {
        context.drawImage(museumTileset, 64, 0, 32, 32, exitX, exit.y, exit.w, exit.h);
      }
    }
  }

  
  function drawWorld() {
    var viewWidth = screenWidth / worldScale;

    context.clearRect(0, 0, screenWidth, screenHeight);
    context.save();
    context.scale(worldScale, worldScale);
    context.translate(0, -cameraY);

    HenriMapRenderer.draw(context, cameraX, viewWidth, currentMap);
    drawExit();
    player.draw(context, cameraX);

    context.restore();
  }
  
  function updateCamera() {
    var viewWidth = screenWidth / worldScale;
    var viewHeight = screenHeight / worldScale;
    var desiredCameraX = player.x - viewWidth * 0.38;
    var desiredCameraY = player.y - viewHeight * 0.6;
    var maxCameraX = Level.width - viewWidth;
    var maxCameraY = Level.height - viewHeight;

    if (maxCameraX < 0) {
      maxCameraX = 0;
    }

    if (desiredCameraX < 0) {
      cameraX = 0;
    } else if (desiredCameraX > maxCameraX) {
      cameraX = maxCameraX;
    } else {
      cameraX = desiredCameraX;
    }

    if (maxCameraY < 0) {
      maxCameraY = 0;
    }

    if (desiredCameraY < 0) {
      cameraY = 0;
    } else if (desiredCameraY > maxCameraY) {
      cameraY = maxCameraY;
    } else {
      cameraY = desiredCameraY;
    }
  }

  
  function updateRoomLabel() {
    var roomIndex;
    var room;

    for (roomIndex = 0; roomIndex < Level.rooms.length; roomIndex += 1) {
      room = Level.rooms[roomIndex];
      if (player.x >= room.x && player.x < room.x + room.w) {
        getElement('room-label').textContent = room.name;
        return;
      }
    }
  }

  
  function updateInteractionHint() {
    var nearbyPortal;

    if (currentMap !== 'lobby') {
      helpText.textContent = '← → / A D : BOUGER   ·   ESPACE / ↑ : SAUTER   ·   E : RETOUR AU HALL';
      return;
    }

    nearbyPortal = SimonPortals.findNearby(player);
    if (nearbyPortal) {
      helpText.textContent = 'E : ENTRER DANS LE ' + nearbyPortal.label + '   ·   ← → : BOUGER';
      return;
    }

    helpText.textContent = '← → / A D : BOUGER   ·   ESPACE / ↑ : SAUTER   ·   SORTIE À DROITE';
  }

  function updateEraLabel() {
    getElement('simon-era-label').textContent = SimonPortals.getLabel(currentMap);
  }

  function handlePortalKey(event) {
    var nearbyPortal;

    if (event.key.toLowerCase() !== 'e' || event.repeat) {
      return;
    }

    if (currentMap === 'lobby') {
      nearbyPortal = SimonPortals.findNearby(player);
      if (!nearbyPortal) {
        return;
      }
      currentMap = nearbyPortal.map;
    } else {
      currentMap = 'lobby';
    }

    updateEraLabel();
    updateInteractionHint();
  }

  
  function checkMuseumExit() {
    if (GameState.allDone() && player.x + player.w >= Level.exit.x) {
      GameState.goToExit();
    }
  }

  
  function animationFrame(currentTime) {
    var deltaTime = (currentTime - previousFrameTime) / 1000;

    if (deltaTime > 0.033) {
      deltaTime = 0.033;
    }
    previousFrameTime = currentTime;

    player.update(deltaTime);
    updateCamera();
    updateRoomLabel();
    updateInteractionHint();
    checkMuseumExit();
    drawWorld();
    requestAnimationFrame(animationFrame);
  }

  
  function updateFullscreenLabel() {
    var fullscreenButton = getElement('fullscreen-button');
    var label = fullscreenButton.querySelector('span');

    if (document.fullscreenElement) {
      label.textContent = 'Quitter le plein écran';
      fullscreenButton.setAttribute('aria-label', 'Quitter le plein écran');
    } else {
      label.textContent = 'Plein écran';
      fullscreenButton.setAttribute('aria-label', 'Passer en plein écran');
    }

    resizeCanvas();
  }

  
  function showFullscreenError(error) {
    console.warn('Le mode plein écran n’est pas disponible dans ce navigateur.', error);
  }

  
  function toggleFullscreen() {
    var fullscreenRequest;

    if (!document.fullscreenElement) {
      if (document.documentElement.requestFullscreen) {
        fullscreenRequest = document.documentElement.requestFullscreen();
        fullscreenRequest.catch(showFullscreenError);
      }
    } else if (document.exitFullscreen) {
      document.exitFullscreen().catch(showFullscreenError);
    }
  }

  
  function addGameEventListeners() {
    getElement('fullscreen-button').addEventListener('click', toggleFullscreen);
    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('keydown', handlePortalKey);
    document.addEventListener('fullscreenchange', updateFullscreenLabel);
  }

  
  function startGame() {
    createGameInterface();
    MascotteCat.show('Salut ! Bienvenue dans le musée !', 'happy');
    addGameEventListeners();
    resizeCanvas();
    player = new Player();
    canvas.focus();
    previousFrameTime = performance.now();
    requestAnimationFrame(animationFrame);

    
    if (document.fullscreenEnabled && document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(function () {});
    }
  }

  startGame();
})();
