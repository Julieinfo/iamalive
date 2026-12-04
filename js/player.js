(function () {
  var pressedKeys = {};
  var sourceFrameSize = 48;
  var displaySize = 70;
  var animations = {
<<<<<<< HEAD
    idle: createAnimation('assets/Punk_idle.png', 4, 5),
    run: createAnimation('assets/Punk_run.png', 6, 12),
    jump: createAnimation('assets/Punk_jump.png', 4, 8)
=======
    idle: createAnimation('assets/player/Punk_idle.png', 4, 5),
    run: createAnimation('assets/player/Punk_run.png', 6, 12),
    jump: createAnimation('assets/player/Punk_jump.png', 4, 8)
>>>>>>> origin/main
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
    var horizontalMovement;
    var verticalMovement;

    this.velocityX = getHorizontalDirection();
    if (this.velocityX !== 0) {
      this.direction = this.velocityX;
    }
<<<<<<< HEAD
    this.x += this.velocityX * this.speed * deltaTime;
    this.keepInsideLevel();
=======
>>>>>>> origin/main
    this.tryToJump();

    this.velocityY += 1450 * deltaTime;
    if (this.velocityY > 850) {
      this.velocityY = 850;
    }
    horizontalMovement = this.velocityX * this.speed * deltaTime;
    verticalMovement = this.velocityY * deltaTime;
    this.moveHorizontally(horizontalMovement);
    this.moveVertically(verticalMovement);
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

  


  // Découpe le déplacement horizontal en petits pas pour éviter de traverser une tuile.
  Player.prototype.moveHorizontally = function (distance) {
    var tileSize = Level.tilemap.tileSize;
    var stepCount = Math.ceil(Math.abs(distance) / tileSize);
    var step;
    var stepDistance;

    if (stepCount === 0) {
      return;
    }

    stepDistance = distance / stepCount;
    for (step = 0; step < stepCount; step += 1) {
      this.x += stepDistance;
      this.keepInsideLevel();
      if (this.resolveHorizontalTileCollision(stepDistance)) {
        break;
      }
    }
  };

  // Découpe le déplacement vertical et résout les sols, murs et plafonds de la grille.
  Player.prototype.moveVertically = function (distance) {
    var tileSize = Level.tilemap.tileSize;
    var stepCount = Math.ceil(Math.abs(distance) / tileSize);
    var step;
    var stepDistance;

    this.isOnGround = false;
    if (stepCount === 0) {
      return;
    }

    stepDistance = distance / stepCount;
    for (step = 0; step < stepCount; step += 1) {
      this.y += stepDistance;
      if (this.resolveVerticalTileCollision(stepDistance)) {
        break;
      }
    }
  };

  // Replace le joueur au bord de la première tuile solide rencontrée sur l’axe X.
  Player.prototype.resolveHorizontalTileCollision = function (movement) {
    var tileSize = Level.tilemap.tileSize;
    var firstColumn = Math.floor(this.x / tileSize);
    var lastColumn = Math.floor((this.x + this.w - 0.001) / tileSize);
    var firstRow = Math.floor(this.y / tileSize);
    var lastRow = Math.floor((this.y + this.h - 0.001) / tileSize);
    var rowIndex;
    var columnIndex;
    var collided = false;
    var collisionX = this.x;
    var candidateX;

    for (rowIndex = firstRow; rowIndex <= lastRow; rowIndex += 1) {
      for (columnIndex = firstColumn; columnIndex <= lastColumn; columnIndex += 1) {
        if (TileMap.isTileSolid(Level.tilemap, columnIndex, rowIndex, Level.walls)) {
          if (movement > 0) {
            candidateX = columnIndex * tileSize - this.w;
            if (candidateX < collisionX) {
              collisionX = candidateX;
            }
          } else if (movement < 0) {
            candidateX = (columnIndex + 1) * tileSize;
            if (candidateX > collisionX) {
              collisionX = candidateX;
            }
          }
          collided = true;
        }
      }
    }

    this.x = collisionX;
    return collided;
  };

  // Replace le joueur au-dessus ou sous la tuile solide et arrête sa vitesse verticale.
  Player.prototype.resolveVerticalTileCollision = function (movement) {
    var tileSize = Level.tilemap.tileSize;
    var firstColumn = Math.floor(this.x / tileSize);
    var lastColumn = Math.floor((this.x + this.w - 0.001) / tileSize);
    var firstRow = Math.floor(this.y / tileSize);
    var lastRow = Math.floor((this.y + this.h - 0.001) / tileSize);
    var rowIndex;
    var columnIndex;
    var collided = false;
    var collisionY = this.y;
    var candidateY;

    for (rowIndex = firstRow; rowIndex <= lastRow; rowIndex += 1) {
      for (columnIndex = firstColumn; columnIndex <= lastColumn; columnIndex += 1) {
        if (TileMap.isTileSolid(Level.tilemap, columnIndex, rowIndex, Level.walls)) {
          if (movement > 0) {
            candidateY = rowIndex * tileSize - this.h;
            if (candidateY < collisionY) {
              collisionY = candidateY;
            }
            this.isOnGround = true;
          } else if (movement < 0) {
            candidateY = (rowIndex + 1) * tileSize;
            if (candidateY > collisionY) {
              collisionY = candidateY;
            }
          }
          collided = true;
        }
      }
    }

    if (collided) {
      this.y = collisionY;
      this.velocityY = 0;
    }
    return collided;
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
<<<<<<< HEAD
    }

    if (consciousness > 0) {
      context.shadowBlur = 0;
      context.strokeStyle = '#c9ffe8';
      context.globalAlpha = 0.6;
      context.strokeRect(drawX, drawY, displaySize, displaySize);
=======
>>>>>>> origin/main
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
