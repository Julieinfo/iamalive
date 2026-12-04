



(function () {
  var canvas = document.getElementById('game-canvas');
  var context = canvas.getContext('2d');
  var screenWidth = 0;
  var screenHeight = 0;
  var worldScale = 1;
  var cameraX = 0;
  var previousFrameTime = 0;
  var player;
  var hud;
  var helpText;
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
      '<span class="game-progress" id="progress-label">0 / 4 SOUVENIRS</span>';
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
    worldScale = screenHeight / Level.height;
  }

  function drawTileRectangle(rectangle, viewWidth, fillColor) {
    var screenX = rectangle.x - cameraX;

    if (screenX + rectangle.w < 0 || screenX > viewWidth) {
      return;
    }

    // Les plateformes et portes gardent leur forme, avec un aplat sans motif de tuiles.
    context.fillStyle = fillColor;
    context.fillRect(screenX, rectangle.y, rectangle.w, rectangle.h);
    context.fillStyle = '#8dffd0';
    context.fillRect(screenX, rectangle.y, rectangle.w, 3);
  }

  function drawTilemap(viewWidth) {
    var platformIndex;
    var wallIndex;
    var platform;
    var wall;

    // La carte décorative d'Henri n'est plus dessinée : les collisions restent gérées par Level.tilemap.

    for (platformIndex = 0; platformIndex < Level.platforms.length; platformIndex += 1) {
      platform = Level.platforms[platformIndex];
      if (platform.x + platform.w >= cameraX && platform.x <= cameraX + viewWidth) {
        drawTileRectangle(platform, viewWidth, '#303943');
      }
    }

    for (wallIndex = 0; wallIndex < Level.walls.length; wallIndex += 1) {
      wall = Level.walls[wallIndex];
      if (wall.gate && !GameState.has(wall.unlockId) &&
          wall.x + wall.w >= cameraX && wall.x <= cameraX + viewWidth) {
        drawTileRectangle(wall, viewWidth, '#51447a');
      }
    }
  }

  
  function drawChallenges(viewWidth) {
    var challengeIndex;
    var challenge;
    var markerX;
    var isComplete;

    for (challengeIndex = 0; challengeIndex < Level.challenges.length; challengeIndex += 1) {
      challenge = Level.challenges[challengeIndex];
      markerX = challenge.x - cameraX;

      if (markerX < -60 || markerX > viewWidth + 60) {
        continue;
      }

      isComplete = GameState.has(challenge.id);
      if (museumTileset.complete && museumTileset.naturalWidth >= 224) {
        context.drawImage(museumTileset, 160, 0, 32, 32, markerX + 8, challenge.y + 15, 32, 32);
      }

      if (!isComplete) {
        context.fillStyle = '#ffffff';
        context.font = '9px monospace';
        context.textAlign = 'center';
        context.fillText('!', markerX + 24, challenge.y + 6);
      }
    }
  }


  // Les marqueurs d’archives reprennent la vignette du tileset du musée.
  function drawInventions(viewWidth) {
    var inventionIndex;
    var invention;
    var inventionX;

    for (inventionIndex = 0; inventionIndex < Level.inventions.length; inventionIndex += 1) {
      invention = Level.inventions[inventionIndex];
      inventionX = invention.x - cameraX;

      if (inventionX < -40 || inventionX > viewWidth + 40) {
        continue;
      }

      if (museumTileset.complete && museumTileset.naturalWidth >= 224) {
        context.drawImage(museumTileset, 160, 0, 32, 32, inventionX, invention.y, 36, 36);
      }

      context.fillStyle = '#d7cfff';
      context.font = '8px monospace';
      context.textAlign = 'center';
      context.fillText(String(invention.year), inventionX + 18, invention.y + 46);

      if (Inventions.nearby() === invention && !Inventions.isOpen()) {
        context.fillStyle = '#8dffd0';
        context.font = '9px monospace';
        context.fillText('[ E ]', inventionX + 18, invention.y - 8);
      }
    }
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

    drawTilemap(viewWidth);
    drawInventions(viewWidth);
    drawChallenges(viewWidth);
    drawExit();
    player.draw(context, cameraX);

    context.restore();
  }
  
  function updateCamera() {
    var viewWidth = screenWidth / worldScale;
    var desiredCameraX = player.x - viewWidth * 0.38;
    var maxCameraX = Level.width - viewWidth;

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

  
  function updateGameInterface() {
    var completedCount = GameState.count();
    var totalChallenges = Level.challenges.length;

    getElement('progress-label').textContent = completedCount + ' / ' + totalChallenges + ' SOUVENIRS';
    if (completedCount === totalChallenges) {
      helpText.textContent = 'SORTIE OUVERTE · CONTINUEZ VERS LA DROITE';
    } else {
      helpText.textContent = '← → / A D : BOUGER   ·   ESPACE / ↑ : SAUTER';
    }
  }


  function updateInteractionHint() {
    if (Inventions.isOpen()) {
      helpText.textContent = 'ÉCHAP : FERMER L’ARCHIVE';
    } else if (Challenges.isOpen()) {
      helpText.textContent = 'RÉPONDEZ AU DÉFI POUR CONTINUER';
    } else if (Inventions.nearby()) {
      helpText.textContent = 'E : EXAMINER L’INVENTION   ·   ← → : BOUGER';
    } else if (GameState.allDone()) {
      helpText.textContent = 'SORTIE OUVERTE · CONTINUEZ VERS LA DROITE';
    } else {
      helpText.textContent = '← → / A D : BOUGER   ·   ESPACE / ↑ : SAUTER';
    }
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

    if (!Challenges.isOpen() && !Inventions.isOpen()) {
      player.update(deltaTime);
    }
    if (!Challenges.isOpen()) {
      Inventions.check(player);
    }
    if (!Inventions.isOpen()) {
      Challenges.check(player);
    }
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
    window.addEventListener('progresschange', updateGameInterface);
    document.addEventListener('fullscreenchange', updateFullscreenLabel);
  }

  
  function startGame() {
    createGameInterface();
    MascotteCat.show('Salut ! Bienvenue dans le musée !', 'happy');
    addGameEventListeners();
    resizeCanvas();
    updateGameInterface();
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
