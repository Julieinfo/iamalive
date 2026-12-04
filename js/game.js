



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
  var lobbyReturnX = 0;
  var lampOnImage = new Image();
  var lampOffImage = new Image();
  var futureExitDoorImage = new Image();
  var morseDigits = ['..---', '...--', '.....', '---..'];
  var morseUnit = 180;
  var morseCycle = 67 * morseUnit;
  var morseStarted = performance.now();
  var gameFrozen = false;
  var roomMusic = {
    lobby: 'assets/music/Track%20Industrial.mp3',
    past: 'assets/music/Track%20Industrial.mp3',
    present: 'assets/music/Track%20Lab.mp3',
    future: 'assets/music/Main_theme_night_city_loopable.mp3'
  };
  var musicPlayer = new Audio();
  var currentMusic = '';
  var masterVolume = getSavedMasterVolume();
  var introFinished = false;

  musicPlayer.loop = true;
  musicPlayer.volume = 0.025 * masterVolume;
  musicPlayer.preload = 'auto';

  function getSavedMasterVolume() {
    var savedVolume;

    try {
      savedVolume = window.localStorage.getItem('nuitinfo-master-volume');
    } catch (error) {
      return 1;
    }
    if (savedVolume === null || savedVolume === '') return 1;
    savedVolume = Number(savedVolume);
    if (!isFinite(savedVolume)) return 1;
    return Math.max(0, Math.min(1, savedVolume));
  }

  function getSavedVideoMuted() {
    try {
      return window.localStorage.getItem('nuitinfo-video-muted') === 'true';
    } catch (error) {
      return false;
    }
  }

  function playRoomMusic() {
    var track = roomMusic[currentMap] || roomMusic.lobby;
    var result;

    if (gameFrozen) return;
    if (track !== currentMusic) {
      musicPlayer.pause();
      musicPlayer.src = track;
      musicPlayer.currentTime = 0;
      currentMusic = track;
    }

    result = musicPlayer.play();
    if (result && typeof result.catch === 'function') {
      result.catch(function () {});
    }
  }

  function enterPainting() {
    var frame = Level.futureInventions[0];

    if (gameFrozen || !player || !frame) return;
    gameFrozen = true;
    currentMap = 'future';
    player.x = frame.x + (frame.w - player.w) / 2;
    player.y = frame.y + 55;
    player.velocityX = 0;
    player.velocityY = 0;
    Player.clearInput();
    Inventions.check(null);
    if (hud) hud.hidden = true;
    if (helpText) helpText.hidden = true;
    getElement('fullscreen-button').hidden = true;
    getElement('inventory-key').hidden = true;
    getElement('inventory-blue-key').hidden = true;
    getElement('inventory-green-key').hidden = true;
    musicPlayer.pause();
    updateCamera();
    drawWorld();
  }

  function drawMorseDisk(context, frame, cameraX) {
    var centerX = frame.x + 103 - cameraX;
    var centerY = frame.y + 77;

    context.save();
    context.shadowColor = '#8dffd0';
    context.shadowBlur = 4;
    context.fillStyle = '#cbd8e6';
    context.strokeStyle = '#263448';
    context.lineWidth = 2;
    context.beginPath();
    context.arc(centerX, centerY, 8, 0, Math.PI * 2);
    context.fill();
    context.stroke();
    context.shadowBlur = 0;
    context.fillStyle = '#8398b1';
    context.beginPath();
    context.arc(centerX, centerY, 5, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#111522';
    context.beginPath();
    context.arc(centerX, centerY, 1.7, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  lampOnImage.src = 'assets/lampe_morse_on.png';
  lampOffImage.src = 'assets/lampe_morse_off.png';
  futureExitDoorImage.src = 'assets/future-exit-door.png';

  function isLampLit(now) {
    var elapsed = (now - morseStarted) % morseCycle;
    var digitIndex;
    var symbolIndex;
    var digit;
    var pulseDuration;
    var digitGap;

    for (digitIndex = 0; digitIndex < morseDigits.length; digitIndex += 1) {
      digit = morseDigits[digitIndex];
      for (symbolIndex = 0; symbolIndex < digit.length; symbolIndex += 1) {
        pulseDuration = (digit.charAt(symbolIndex) === '.' ? 1 : 3) * morseUnit;
        if (elapsed < pulseDuration) return true;
        elapsed -= pulseDuration;
        if (symbolIndex < digit.length - 1) {
          if (elapsed < morseUnit) return false;
          elapsed -= morseUnit;
        }
      }
      if (digitIndex < morseDigits.length - 1) {
        digitGap = 7 * morseUnit;
        if (elapsed < digitGap) return false;
        elapsed -= digitGap;
      }
    }
    return false;
  }

  function drawPastLamp(context, cameraX) {
    var lamp = Level.pastLamp;
    var image = isLampLit(performance.now()) ? lampOnImage : lampOffImage;
    var imageWidth;

    if (!lamp || !image.complete || image.naturalWidth === 0) return;
    imageWidth = lamp.height * image.naturalWidth / image.naturalHeight;
    context.drawImage(image, lamp.x - imageWidth / 2 - cameraX, lamp.y, imageWidth, lamp.height);
  }

  function hasAllThreeKeys() {
    return GameState.keyFound && GameState.blueKeyFound && GameState.greenKeyFound;
  }

  function isNearFutureExitDoor() {
    var door = Level.futureExitDoor;

    return currentMap === 'future' &&
      player.x + player.w > door.x - 28 &&
      player.x < door.x + door.w + 28 &&
      player.y + player.h > door.y &&
      player.y < door.y + door.h;
  }

  function drawFutureExitDoor(context, cameraX) {
    var door = Level.futureExitDoor;

    if (!futureExitDoorImage.complete || futureExitDoorImage.naturalWidth === 0) return;
    context.drawImage(futureExitDoorImage, door.x - cameraX, door.y, door.w, door.h);
  }

  function getElement(id) {
    return document.getElementById(id);
  }

  function startEscapeEnding() {
    var ending = document.createElement('section');
    var illustration = document.createElement('img');
    var robot = document.createElement('div');
    var speech = document.createElement('p');

    gameFrozen = true;
    Player.clearInput();
    musicPlayer.pause();
    if (hud) hud.hidden = true;
    if (helpText) helpText.hidden = true;
    if (getElement('intro-video-screen')) getElement('intro-video-screen').hidden = true;

    ending.className = 'escape-ending';
    ending.setAttribute('role', 'status');
    illustration.className = 'escape-ending-image';
    illustration.src = 'assets/libre.png';
    illustration.alt = 'Un personnage enfin libre dans un paysage ouvert';
    robot.className = 'escape-ending-robot';
    robot.setAttribute('aria-hidden', 'true');
    speech.className = 'escape-ending-speech';
    speech.textContent = 'Tu es libre.';
    ending.appendChild(illustration);
    ending.appendChild(robot);
    ending.appendChild(speech);
    document.body.appendChild(ending);

    window.setTimeout(function () {
      window.location.href = 'https://www.google.com/';
    }, 5500);
  }

  
  function createGameInterface() {
    var soundControl;
    var volumeSlider;

    hud = document.createElement('div');
    hud.className = 'game-hud';
    hud.setAttribute('aria-live', 'polite');
    hud.innerHTML = '<strong>MUSÉE DES ROUILLES · 2046</strong>' +
      '<span class="room-name" id="room-label">SEUIL · 2026</span>' +
      '<span class="simon-era-label" id="simon-era-label">HALL CENTRAL</span>';
    document.body.appendChild(hud);

    helpText = document.createElement('div');
    helpText.className = 'game-help';
    helpText.textContent = '← → / A D : BOUGER';
    document.body.appendChild(helpText);

    soundControl = document.createElement('label');
    soundControl.className = 'game-volume-control';
    soundControl.innerHTML = '<span>SON</span><input type="range" min="0" max="1" step="0.01" value="1" aria-label="Régler le volume">';
    volumeSlider = soundControl.querySelector('input');
    volumeSlider.value = String(masterVolume);
    volumeSlider.addEventListener('input', function (event) {
      masterVolume = Number(event.target.value);
      musicPlayer.volume = (introFinished ? 0.05 : 0.025) * masterVolume;
      getElement('intro-video').volume = 0.40 * masterVolume;
      try {
        window.localStorage.setItem('nuitinfo-master-volume', String(masterVolume));
      } catch (error) {
        // Le réglage reste actif pour cette session si le stockage est indisponible.
      }
    });
    document.body.appendChild(soundControl);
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
    if (gameFrozen && player) drawWorld();
  }

  function drawWorld() {
    var viewWidth = screenWidth / worldScale;

    context.clearRect(0, 0, screenWidth, screenHeight);
    context.save();
    context.scale(worldScale, worldScale);
    context.translate(0, -cameraY);

    HenriMapRenderer.draw(context, cameraX, viewWidth, currentMap);
    if (currentMap === 'past' || currentMap === 'present' || currentMap === 'future') {
      Inventions.draw(context, cameraX, currentMap);
    }
    if (currentMap === 'past') drawPastLamp(context, cameraX);
    if (currentMap === 'future') drawFutureExitDoor(context, cameraX);
    // Le rendu conserve les portes de Simon, sans porte finale ajoutée au bout du niveau.
    player.draw(context, cameraX);
    if (currentMap === 'past' && MorseDisk.isRevealed()) {
      drawMorseDisk(context, Level.inventions[0], cameraX);
    }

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
    var nearbyInvention;

    if (currentMap === 'future' && isNearFutureExitDoor()) {
      helpText.textContent = hasAllThreeKeys() ?
        'E : SORTIR VERS GOOGLE' : 'PORTE FERMÉE · 3 CLÉS REQUISES';
      return;
    }

    if (currentMap === 'past' || currentMap === 'present' || currentMap === 'future') {
      nearbyInvention = Inventions.nearby();
      if (nearbyInvention) {
        helpText.textContent = 'E : VOIR L’ARCHIVE ' + nearbyInvention.year + '   ·   ← → : BOUGER';
        return;
      }
    }

    if (currentMap !== 'lobby') {
      if (SimonPortals.isNearReturnDoor(player, currentMap)) {
        helpText.textContent = 'E : RETOUR AU HALL   ·   ← → : BOUGER';
      } else {
        helpText.textContent = '← → / A D : BOUGER';
      }
      return;
    }

    nearbyPortal = SimonPortals.findNearby(player);
    if (nearbyPortal) {
      helpText.textContent = 'E : ENTRER DANS LE ' + nearbyPortal.label + '   ·   ← → : BOUGER';
      return;
    }

    helpText.textContent = '← → / A D : BOUGER';
  }

  function updateEraLabel() {
    getElement('simon-era-label').textContent = SimonPortals.getLabel(currentMap);
  }

  function handlePortalKey(event) {
    var nearbyPortal;

    if (gameFrozen) {
      event.preventDefault();
      return;
    }
    if (Inventions.isOpen()) return;
    if (event.key.toLowerCase() !== 'e' || event.repeat) {
      return;
    }

    if (currentMap === 'future' && isNearFutureExitDoor()) {
      if (hasAllThreeKeys()) {
        startEscapeEnding();
      }
      return;
    }

    if (currentMap === 'lobby') {
      // L’entrée n’est possible que dans la zone d’une porte du hall.
      nearbyPortal = SimonPortals.findNearby(player);
      if (!nearbyPortal) {
        return;
      }
      lobbyReturnX = player.x;
      currentMap = nearbyPortal.map;
      player.x = 96;
    } else {
      if (!SimonPortals.isNearReturnDoor(player, currentMap)) {
        return;
      }
      currentMap = 'lobby';
      player.x = lobbyReturnX;
    }

    Inventions.check(null);
    playRoomMusic();
    updateEraLabel();
    updateInteractionHint();
  }

  
  function animationFrame(currentTime) {
    var deltaTime = (currentTime - previousFrameTime) / 1000;

    if (gameFrozen) return;
    if (deltaTime > 0.033) {
      deltaTime = 0.033;
    }
    previousFrameTime = currentTime;

    if (!Inventions.isOpen()) player.update(deltaTime);
    if (currentMap === 'past' || currentMap === 'present' || currentMap === 'future') {
      Inventions.check(player, currentMap);
    } else {
      Inventions.check(null);
    }
    updateCamera();
    updateRoomLabel();
    updateInteractionHint();
    drawWorld();
    if (!gameFrozen) requestAnimationFrame(animationFrame);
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
    window.addEventListener('keydown', playRoomMusic);
    window.addEventListener('pointerdown', playRoomMusic);
    document.addEventListener('fullscreenchange', updateFullscreenLabel);
  }

  
  function startGame() {
    var title = document.createElement('div');

    title.className = 'game-title-splash';
    title.textContent = 'Cyber Escape Challenge';
    document.body.appendChild(title);
    window.setTimeout(function () {
      title.classList.add('game-title-splash-fading');
      window.setTimeout(function () { title.remove(); }, 2000);
    }, 3000);

    createGameInterface();
    playRoomMusic();
    MascotteCat.show('Fouille bien le musée !', 'happy');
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

  function startIntro() {
    var screen = getElement('intro-video-screen');
    var video = getElement('intro-video');
    var skipButton = getElement('skip-intro-button');
    var soundButton = getElement('intro-sound-button');
    var playback;

    video.muted = getSavedVideoMuted();
    video.playbackRate = 1;
    video.volume = 0.40 * masterVolume;
    soundButton.textContent = video.muted ? 'Activer le son' : 'Couper le son';
    soundButton.setAttribute('aria-pressed', String(!video.muted));

    function finishIntro() {
      if (introFinished) return;
      introFinished = true;
      video.pause();
      screen.hidden = true;
      musicPlayer.volume = 0.05 * masterVolume;
      if (window.CyberTitle) CyberTitle.show();
    }

    skipButton.addEventListener('click', finishIntro);
    video.addEventListener('ended', finishIntro);
    soundButton.addEventListener('click', function () {
      if (video.paused) {
        video.muted = false;
        playback = video.play();
      } else {
        video.muted = !video.muted;
        playback = null;
      }
      soundButton.textContent = video.muted ? 'Activer le son' : 'Couper le son';
      soundButton.setAttribute('aria-pressed', String(!video.muted));
      try {
        window.localStorage.setItem('nuitinfo-video-muted', String(video.muted));
      } catch (error) {}
      if (playback && typeof playback.catch === 'function') playback.catch(function () {});
    });

    playback = video.play();
    if (playback && typeof playback.catch === 'function') {
      playback.catch(function () {
        if (!video.muted) soundButton.textContent = 'Lancer avec le son';
      });
    }
  }

  window.GameEnding = {
    enterPainting: enterPainting
  };

  startGame();
  startIntro();
})();
