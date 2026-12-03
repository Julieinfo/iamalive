(function () {
  var pressedKeys = {};
  var frameWidth = 32;
  var frameHeight = 32;
  var frameCount = 4;
  var frameDuration = 110;
  var spriteSheet = new Image();

  spriteSheet.src = 'assets/i-am-alive-spritesheet.png';
  
  function handleKeyDown(event) {
    var key = event.key.toLowerCase();

    if (window.Challenges && window.Challenges.isOpen()) {
      return;
    }

    if (key === 'arrowleft' || key === 'arrowright' || key === 'arrowup' || key === ' ') {
      event.preventDefault();
    }

    pressedKeys[key] = true;
  }

  function handleKeyUp(event) {
    pressedKeys[event.key.toLowerCase()] = false;
  }
  
  function clearPressedKeys() {
    var key;

    for (key in pressedKeys) {
      pressedKeys[key] = false;
    }
  }
  
  function rectanglesOverlap(first, second) {
    return first.x < second.x + second.w &&
      first.x + first.w > second.x &&
      first.y < second.y + second.h &&
      first.y + first.h > second.y;
  }
  
  function getHorizontalDirection() {
    var leftIsPressed = pressedKeys.arrowleft || pressedKeys.q || pressedKeys.a;
    var rightIsPressed = pressedKeys.arrowright || pressedKeys.d;

    if (leftIsPressed && !rightIsPressed) {
      return -1;
    }
    if (rightIsPressed && !leftIsPressed) {
      return 1;
    }
    return 0;
  }
  
  function isJumpPressed() {
    return pressedKeys[' '] || pressedKeys.arrowup || pressedKeys.w;
  }
  
  function Player() {
    this.x = 70;
    this.y = Level.floor - 28;
    this.w = 25;
    this.h = 28;
    this.speed = 230;
    this.jumpSpeed = -510;
    this.velocityX = 0;
    this.velocityY = 0;
    this.isOnGround = false;
    this.currentFrame = 0;
    this.frameTimer = 0;
  }

  Player.prototype.update = function (deltaTime) {
    var previousY = this.y;

    this.velocityX = getHorizontalDirection();
    this.x += this.velocityX * this.speed * deltaTime;
    this.keepInsideLevel();
    this.tryToJump();

    this.velocityY += 1450 * deltaTime;
    if (this.velocityY > 850) {
      this.velocityY = 850;
    }
    this.y += this.velocityY * deltaTime;

    this.resolvePlatformCollisions(previousY);
    this.resolveWallCollisions();
    this.recoverIfFallen();
    this.updateAnimation(deltaTime);
  };
  
  Player.prototype.keepInsideLevel = function () {
    if (this.x < 0) {
      this.x = 0;
    }
    if (this.x + this.w > Level.width) {
      this.x = Level.width - this.w;
    }
  };

  Player.prototype.tryToJump = function () {
    if (isJumpPressed() && this.isOnGround) {
      this.velocityY = this.jumpSpeed;
      this.isOnGround = false;
    }
  };

  


  Player.prototype.resolvePlatformCollisions = function (previousY) {
    var platformIndex;
    var platform;
    var wasAbovePlatform;

    this.isOnGround = false;

    for (platformIndex = 0; platformIndex < Level.platforms.length; platformIndex += 1) {
      platform = Level.platforms[platformIndex];
      wasAbovePlatform = previousY + this.h <= platform.y + 5;

      if (this.velocityY >= 0 && wasAbovePlatform && rectanglesOverlap(this, platform)) {
        this.y = platform.y - this.h;
        this.velocityY = 0;
        this.isOnGround = true;
      }
    }
  };

  
  Player.prototype.resolveWallCollisions = function () {
    var wallIndex;
    var wall;

    for (wallIndex = 0; wallIndex < Level.walls.length; wallIndex += 1) {
      wall = Level.walls[wallIndex];

      if (wall.gate && !GameState.has(wall.unlockId) && rectanglesOverlap(this, wall)) {
        if (this.velocityX > 0) {
          this.x = wall.x - this.w;
        } else if (this.velocityX < 0) {
          this.x = wall.x + wall.w;
        }
      }
    }
  };

  
  Player.prototype.recoverIfFallen = function () {
    if (this.y > Level.height + 100) {
      this.x = Math.max(30, this.x - 100);
      this.y = Level.floor - this.h;
      this.velocityY = 0;
    }
  };

  
  Player.prototype.updateAnimation = function (deltaTime) {
    this.frameTimer += deltaTime * 1000;

    while (this.frameTimer >= frameDuration) {
      this.currentFrame += 1;
      if (this.currentFrame >= frameCount) {
        this.currentFrame = 0;
      }
      this.frameTimer -= frameDuration;
    }
  };

  
  Player.prototype.getSpriteRow = function () {
    if (!this.isOnGround) {
      return 3;
    }
    if (this.velocityX < 0) {
      return 1;
    }
    if (this.velocityX > 0) {
      return 2;
    }
    return 0;
  };

  
  Player.prototype.draw = function (context, cameraX) {
    var drawX = Math.round(this.x - cameraX);
    var drawY = Math.round(this.y);
    var spriteRow = this.getSpriteRow();
    var consciousness = GameState.count();
    var sheetIsReady = spriteSheet.complete &&
      spriteSheet.naturalWidth >= frameWidth * frameCount &&
      spriteSheet.naturalHeight >= frameHeight * 4;

    context.save();
    context.imageSmoothingEnabled = false;
    context.shadowColor = consciousness > 0 ? '#8dffd0' : '#a797ff';
    context.shadowBlur = 8 + consciousness * 4;

    if (sheetIsReady) {
      context.drawImage(
        spriteSheet,
        this.currentFrame * frameWidth,
        spriteRow * frameHeight,
        frameWidth,
        frameHeight,
        drawX - 3,
        drawY - 2,
        32,
        32
      );
    } else {
      this.drawTemporaryPixel(context, drawX, drawY, consciousness);
    }

    if (consciousness > 0) {
      context.shadowBlur = 0;
      context.strokeStyle = '#c9ffe8';
      context.globalAlpha = 0.6;
      context.strokeRect(drawX - 3, drawY - 3, 31, 34);
    }

    context.restore();
  };

  
  Player.prototype.drawTemporaryPixel = function (context, x, y, consciousness) {
    var pixelColor = '#8c91ff';

    if (consciousness >= 4) {
      pixelColor = '#d8fff1';
    } else if (consciousness >= 2) {
      pixelColor = '#a6ffe0';
    } else if (consciousness > 0) {
      pixelColor = '#bcb2ff';
    }

    context.fillStyle = pixelColor;
    context.fillRect(x + 5, y, 15, 7);
    context.fillRect(x, y + 7, 25, 15);
    context.fillRect(x + 4, y + 22, 6, 6);
    context.fillRect(x + 16, y + 22, 6, 6);
    context.fillStyle = '#19202e';
    context.fillRect(x + 15, y + 10, 4, 4);
  };

  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('keyup', handleKeyUp);
  window.addEventListener('blur', clearPressedKeys);

  window.Player = Player;
  window.Player.clearInput = clearPressedKeys;
})();
