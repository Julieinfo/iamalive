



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
    worldScale = screenHeight / Level.height;
  }
  
  function drawBackground(viewWidth) {
    var sky = context.createLinearGradient(0, 0, 0, Level.height);
    var starIndex;
    var starX;
    var starY;

    sky.addColorStop(0, '#111a30');
    sky.addColorStop(1, '#17202b');
    context.fillStyle = sky;
    context.fillRect(0, 0, viewWidth, Level.height);

    for (starIndex = 0; starIndex < 80; starIndex += 1) {
      starX = (starIndex * 173 + 31) % Level.width;
      starY = (starIndex * 71 + 29) % 300;

      if (starX >= cameraX - 3 && starX <= cameraX + viewWidth + 3) {
        if (starIndex % 4 === 0) {
          context.fillStyle = '#d2caff88';
        } else {
          context.fillStyle = '#c6daf044';
        }
        context.fillRect(starX - cameraX, starY, 2, 2);
      }
    }
  }

  
  function drawRooms() {
    var roomIndex;
    var room;
    var roomX;

    for (roomIndex = 0; roomIndex < Level.rooms.length; roomIndex += 1) {
      room = Level.rooms[roomIndex];
      roomX = room.x - cameraX;
      context.fillStyle = room.color + '66';
      context.fillRect(roomX, 80, room.w, Level.floor - 80);
      context.strokeStyle = '#ffffff12';
      context.lineWidth = 2;
      context.strokeRect(roomX + 45, 125, room.w - 90, 180);
      context.fillStyle = '#ffffff18';
      context.fillRect(roomX + room.w / 2 - 2, 130, 4, 170);
      context.fillStyle = '#ffffff22';
      context.font = '10px monospace';
      context.textAlign = 'center';
      context.fillText(room.name, roomX + room.w / 2, 115);
    }
  }

  
  function drawPlatforms(viewWidth) {
    var platformIndex;
    var platform;
    var platformX;
    var tileX;

    for (platformIndex = 0; platformIndex < Level.platforms.length; platformIndex += 1) {
      platform = Level.platforms[platformIndex];
      platformX = platform.x - cameraX;

      if (platformX + platform.w < 0 || platformX > viewWidth) {
        continue;
      }

      if (platform.y === Level.floor) {
        context.fillStyle = '#303a47';
      } else {
        context.fillStyle = '#42445b';
      }
      context.fillRect(platformX, platform.y, platform.w, platform.h);
      context.fillStyle = '#98ffd077';
      context.fillRect(platformX, platform.y, platform.w, 3);
      context.fillStyle = '#ffffff0d';

      for (tileX = 10; tileX < platform.w; tileX += 28) {
        context.fillRect(platformX + tileX, platform.y + 5, 2, platform.h - 5);
      }
    }
  }

  
  function drawWalls(viewWidth) {
    var wallIndex;
    var wall;
    var wallX;
    var barY;

    for (wallIndex = 0; wallIndex < Level.walls.length; wallIndex += 1) {
      wall = Level.walls[wallIndex];
      wallX = wall.x - cameraX;

      if (wallX + wall.w < 0 || wallX > viewWidth) {
        continue;
      }

      if (wall.gate && !GameState.has(wall.unlockId)) {
        context.fillStyle = '#a86876';
        context.fillRect(wallX, wall.y, wall.w, wall.h);
        context.fillStyle = '#ffd2a0';
        for (barY = wall.y + 8; barY < wall.y + wall.h; barY += 20) {
          context.fillRect(wallX + 7, barY, 10, 5);
        }
      } else {
        context.fillStyle = '#8dffd088';
        context.fillRect(wallX, wall.y, wall.w, wall.h);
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
      if (isComplete) {
        context.fillStyle = '#8dffd0';
      } else {
        context.fillStyle = '#a797ff';
      }

      context.globalAlpha = 0.16;
      context.fillRect(markerX - 12, challenge.y - 14, challenge.w + 24, challenge.h + 22);
      context.globalAlpha = 1;
      if (isComplete) {
        context.fillStyle = '#8dffd0';
      } else {
        context.fillStyle = '#d7cfff';
      }
      context.fillRect(markerX + 15, challenge.y + 15, 18, 18);
      context.fillRect(markerX + 19, challenge.y + 10, 10, 28);
      context.fillStyle = '#18202a';
      context.fillRect(markerX + 21, challenge.y + 20, 6, 6);

      if (!isComplete) {
        context.fillStyle = '#ffffff';
        context.font = '9px monospace';
        context.textAlign = 'center';
        context.fillText('!', markerX + 24, challenge.y + 6);
      }
    }
  }

  
  function drawExit() {
    var exit = Level.exit;
    var exitX = exit.x - cameraX;
    var isOpen = GameState.allDone();

    context.globalAlpha = 0.25;
    if (isOpen) {
      context.fillStyle = '#8dffd0';
    } else {
      context.fillStyle = '#586273';
    }
    context.fillRect(exitX - 14, exit.y - 16, exit.w + 28, exit.h + 20);
    context.globalAlpha = 1;

    if (isOpen) {
      context.fillStyle = '#9dffd6';
    } else {
      context.fillStyle = '#404858';
    }
    context.fillRect(exitX, exit.y, exit.w, exit.h);
    context.fillStyle = '#111827';
    context.fillRect(exitX + 9, exit.y + 9, exit.w - 18, exit.h - 9);

    if (isOpen) {
      context.fillStyle = '#d9fff0';
    } else {
      context.fillStyle = '#a0a5b1';
    }
    context.fillRect(exitX + 42, exit.y + 48, 5, 5);
  }

  
  function drawWorld() {
    var viewWidth = screenWidth / worldScale;

    context.clearRect(0, 0, screenWidth, screenHeight);
    context.save();
    context.scale(worldScale, worldScale);

    drawBackground(viewWidth);
    drawRooms();
    drawPlatforms(viewWidth);
    drawWalls(viewWidth);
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

    if (!Challenges.isOpen()) {
      player.update(deltaTime);
    }
    Challenges.check(player);
    updateCamera();
    updateRoomLabel();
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
