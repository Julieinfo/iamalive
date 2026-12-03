(function () {
  var pressedKeys = {};
  var sourceFrameSize = 48;
  var displaySize = 70;
  var animations = {
    idle: createAnimation('assets/player/Punk_idle.png', 4, 5),
    run: createAnimation('assets/player/Punk_run.png', 6, 12),
    jump: createAnimation('assets/player/Punk_jump.png', 4, 8)
  };

  function createAnimation(imagePath, frameCount, framesPerSecond) {
    var animation = {
      image: new Image(),
      frameCount: frameCount,
      framesPerSecond: framesPerSecond
    };

    animation.image.src = imagePath;
    return animation;
  }
  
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
    this.animationTimer = 0;
    this.animationName = 'idle';
    this.direction = 1;
  }

  Player.prototype.update = function (deltaTime) {
    var previousY = this.y;

    this.velocityX = getHorizontalDirection();
    if (this.velocityX !== 0) {
      this.direction = this.velocityX;
    }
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
    var newAnimationName = 'idle';
    var animation;
    var frameDuration;

    if (!this.isOnGround) {
      newAnimationName = 'jump';
    } else if (this.velocityX !== 0) {
      newAnimationName = 'run';
    }

    if (newAnimationName !== this.animationName) {
      this.animationName = newAnimationName;
      this.currentFrame = 0;
      this.animationTimer = 0;
    }

    animation = animations[this.animationName];
    frameDuration = 1 / animation.framesPerSecond;
    this.animationTimer += deltaTime;

    while (this.animationTimer >= frameDuration) {
      this.currentFrame += 1;
      if (this.currentFrame >= animation.frameCount) {
        this.currentFrame = 0;
      }
      this.animationTimer -= frameDuration;
    }
  };

  Player.prototype.draw = function (context, cameraX) {
    var animation = animations[this.animationName];
    var drawX = Math.round(this.x + (this.w - displaySize) / 2 - cameraX);
    var drawY = Math.round(this.y + this.h - displaySize);
    var consciousness = GameState.count();
    var imageIsReady = animation.image.complete &&
      animation.image.naturalWidth >= sourceFrameSize * animation.frameCount &&
      animation.image.naturalHeight >= sourceFrameSize;

    context.save();
    context.imageSmoothingEnabled = false;
    context.shadowColor = consciousness > 0 ? '#8dffd0' : '#a797ff';
    context.shadowBlur = 8 + consciousness * 4;

    if (imageIsReady) {
      if (this.direction < 0) {
        context.translate(drawX + displaySize, drawY);
        context.scale(-1, 1);
      } else {
        context.translate(drawX, drawY);
      }

      context.drawImage(
        animation.image,
        this.currentFrame * sourceFrameSize,
        0,
        sourceFrameSize,
        sourceFrameSize,
        0,
        0,
        displaySize,
        displaySize
      );
    } else {
      this.drawTemporaryPixel(context, this.x - cameraX, this.y, consciousness);
    }

    if (consciousness > 0) {
      context.shadowBlur = 0;
      context.strokeStyle = '#c9ffe8';
      context.globalAlpha = 0.6;
      context.strokeRect(drawX, drawY, displaySize, displaySize);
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
