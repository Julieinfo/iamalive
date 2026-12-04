(function () {
  var modal;
  var image;
  var imageButton;
  var consoleDisk;
  var caption;
  var pinPanel;
  var pinDisplay;
  var pinFeedback;
  var chatPanel;
  var chatLog;
  var promptForm;
  var promptInput;
  var chatFeedback;
  var futurePanel;
  var futureFeedback;
  var pinCode = '';
  var promptAttempts = 0;
  var morseDiskFoundThisOpen = false;
  var active = null;
  var nearby = null;
  var framesByMap = {
    past: Level.inventions,
    present: Level.presentInventions,
    future: Level.futureInventions
  };

  function getFrames(mapName) {
    return framesByMap[mapName] || [];
  }

  function createModal() {
    modal = document.createElement('div');
    modal.className = 'invention-modal';
    modal.hidden = true;
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'invention-caption');
    modal.innerHTML = '<section class="invention-card">' +
      '<button class="invention-close" type="button" aria-label="Fermer">×</button>' +
      '<button class="invention-image-button" type="button"><img class="invention-image" alt="" /><span class="console-disk" hidden aria-hidden="true"></span></button>' +
      '<p class="invention-caption" id="invention-caption"></p>' +
      '<section class="fake-chat" hidden aria-label="Faux chat CPT en 16 bits">' +
      '<header class="fake-chat-header"><span class="chat-led"></span><strong>CHAT CPT</strong><small>MODE 16 BITS · EN LIGNE</small></header>' +
      '<div class="fake-chat-log" aria-live="polite"><p class="chat-message chat-message--bot">Bienvenue sur CHAT CPT. Saisis un prompt pour continuer.</p></div>' +
      '<form class="prompt-form"><label for="chat-prompt">TON PROMPT</label>' +
      '<textarea id="chat-prompt" rows="2" maxlength="300" placeholder="Écris ton prompt…" required></textarea>' +
      '<button type="submit">ENVOYER ↵</button></form>' +
      '<p class="chat-feedback" aria-live="assertive"></p></section>' +
      '<section class="future-question" hidden aria-label="Question du tableau 2046">' +
      '<p>VEUX-TU CONTINUER AINSI ?</p>' +
      '<div class="future-choices"><button type="button" data-ending-choice="no">NON</button>' +
      '<button type="button" data-ending-choice="yes">OUI</button></div>' +
      '<p class="future-feedback" aria-live="polite"></p></section>' +
      '<section class="pin-panel" hidden aria-label="Pavé numérique du téléphone">' +
      '<p class="pin-title">SAISIR LE CODE PIN</p>' +
      '<output class="pin-display" aria-live="polite">····</output>' +
      '<div class="pin-grid">' +
      '<button type="button" data-pin="1">1</button><button type="button" data-pin="2">2</button><button type="button" data-pin="3">3</button>' +
      '<button type="button" data-pin="4">4</button><button type="button" data-pin="5">5</button><button type="button" data-pin="6">6</button>' +
      '<button type="button" data-pin="7">7</button><button type="button" data-pin="8">8</button><button type="button" data-pin="9">9</button>' +
      '<button type="button" data-pin="clear" aria-label="Effacer">⌫</button><button type="button" data-pin="0">0</button><button type="button" data-pin="enter">OK</button>' +
      '</div><p class="pin-feedback" aria-live="polite"></p></section>' +
      '<p class="invention-hint">[ ÉCHAP ] POUR FERMER</p>' +
      '</section>';
    document.body.appendChild(modal);
    image = modal.querySelector('.invention-image');
    imageButton = modal.querySelector('.invention-image-button');
    consoleDisk = modal.querySelector('.console-disk');
    caption = modal.querySelector('.invention-caption');
    pinPanel = modal.querySelector('.pin-panel');
    pinDisplay = modal.querySelector('.pin-display');
    pinFeedback = modal.querySelector('.pin-feedback');
    chatPanel = modal.querySelector('.fake-chat');
    chatLog = modal.querySelector('.fake-chat-log');
    promptForm = modal.querySelector('.prompt-form');
    promptInput = modal.querySelector('#chat-prompt');
    chatFeedback = modal.querySelector('.chat-feedback');
    futurePanel = modal.querySelector('.future-question');
    futureFeedback = modal.querySelector('.future-feedback');
    imageButton.addEventListener('click', handleArchiveImageClick);
    modal.querySelector('.pin-grid').addEventListener('click', handlePinButton);
    futurePanel.addEventListener('click', handleFutureAnswer);
    promptForm.addEventListener('submit', handlePromptSubmit);
    modal.querySelector('.invention-close').addEventListener('click', close);
    modal.addEventListener('click', function (event) {
      if (event.target === modal) close();
    });
  }

  function open(item) {
    var speech;
    if (!item || active || (window.Challenges && Challenges.isOpen())) return;
    active = item;
    morseDiskFoundThisOpen = false;
    image.src = item.image;
    image.alt = 'Illustration de l’archive ' + item.year;
    caption.textContent = 'ARCHIVE ' + item.year + ' — ' + item.title;
    imageButton.disabled = item.year === 2006 ? MorseDisk.isRevealed() :
      item.year !== 2007 && item.year !== 2018 && item.year !== 2046;
    imageButton.hidden = false;
    consoleDisk.hidden = item.year !== 2006 || !MorseDisk.isRevealed();
    if (item.year === 2006) {
      imageButton.setAttribute('aria-label', MorseDisk.isRevealed() ? 'Disque Morse trouvé dans la console' : 'Toucher la console pour trouver le disque Morse');
    } else if (item.year === 2007) {
      imageButton.setAttribute('aria-label', 'Toucher le téléphone pour ouvrir le pavé PIN');
    } else if (item.year === 2018) {
      imageButton.setAttribute('aria-label', 'Toucher le tableau pour ouvrir le faux chat CPT');
    } else if (item.year === 2046) {
      imageButton.setAttribute('aria-label', 'Toucher le tableau pour afficher la question');
    } else {
      imageButton.setAttribute('aria-label', 'Illustration de l’invention');
    }
    pinPanel.hidden = true;
    chatPanel.hidden = true;
    futurePanel.hidden = true;
    futureFeedback.textContent = GameState.greenKeyFound ? 'CLÉ VERTE DÉJÀ RÉCUPÉRÉE' : '';
    futurePanel.querySelector('[data-ending-choice="no"]').disabled = Boolean(GameState.greenKeyFound);
    chatFeedback.className = 'chat-feedback';
    chatFeedback.textContent = '';
    promptAttempts = 0;
    promptInput.value = '';
    promptInput.disabled = Boolean(GameState.blueKeyFound);
    promptForm.querySelector('button').disabled = Boolean(GameState.blueKeyFound);
    while (chatLog.children.length > 1) chatLog.removeChild(chatLog.lastChild);
    if (GameState.blueKeyFound) {
      chatFeedback.textContent = 'CLÉ BLEUE DÉJÀ RÉCUPÉRÉE';
    }
    pinCode = '';
    modal.hidden = false;
    MascotteCat.setInventionMode(true);
    speech = item.info;
    if (item.year === 2007) speech += ' Clique sur le téléphone pour saisir un code PIN.';
    MascotteCat.show(speech, item.expression || 'normal');
    Player.clearInput();
    modal.querySelector('.invention-close').focus();
  }

  function handleArchiveImageClick() {
    if (!active) return;
    if (active.year === 2006 && !MorseDisk.isRevealed()) {
      consoleDisk.hidden = false;
      imageButton.disabled = true;
      imageButton.setAttribute('aria-label', 'Disque Morse trouvé dans la console');
      morseDiskFoundThisOpen = true;
      MorseDisk.reveal();
      close();
    } else if (active.year === 2007) {
      openPinPad();
    } else if (active.year === 2018) {
      imageButton.hidden = true;
      chatPanel.hidden = false;
      if (!GameState.blueKeyFound) promptInput.focus();
    } else if (active.year === 2046) {
      imageButton.hidden = true;
      futurePanel.hidden = false;
      futurePanel.querySelector('[data-ending-choice="no"]').focus();
    }
  }

  function appendChatMessage(message, type) {
    var paragraph = document.createElement('p');
    paragraph.className = 'chat-message chat-message--' + type;
    paragraph.textContent = message;
    chatLog.appendChild(paragraph);
    chatLog.scrollTop = chatLog.scrollHeight;
  }

  function handlePromptSubmit(event) {
    var prompt;
    var normalizedPrompt;

    event.preventDefault();
    if (!active || active.year !== 2018 || GameState.blueKeyFound) return;
    prompt = promptInput.value.trim();
    if (!prompt) return;

    appendChatMessage(prompt, 'user');
    normalizedPrompt = prompt.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (/\bclef?\b/.test(normalizedPrompt)) {
      GameState.collectBlueKey();
      chatFeedback.className = 'chat-feedback chat-feedback--success';
      chatFeedback.textContent = 'PROMPT ACCEPTÉ · CLÉ BLEUE RÉCUPÉRÉE';
      appendChatMessage('Accès accordé. La clé bleue est à toi !', 'bot');
      MascotteCat.show('Tu as trouvé la clé bleue !', 'happy');
      promptInput.disabled = true;
      promptForm.querySelector('button').disabled = true;
      return;
    }

    promptAttempts += 1;
    chatFeedback.className = 'chat-feedback chat-feedback--error';
    chatFeedback.textContent = 'ERREUR : MOT-CLÉ INTROUVABLE · ESSAI ' + promptAttempts + (promptAttempts <= 3 ? '/3' : '');
    appendChatMessage('Requête refusée. Reformule ton prompt.', 'error');
    promptInput.value = '';
    if (promptAttempts === 3) {
      MascotteCat.show('Indice : pense au petit mot qui désigne ce qui ouvre une serrure…', 'hmm');
    }
    promptInput.focus();
  }

  function handleFutureAnswer(event) {
    var button = event.target.closest('button[data-ending-choice]');
    var answer;

    if (!button || !active || active.year !== 2046 || GameState.greenKeyFound && button.dataset.endingChoice === 'no') return;
    answer = button.dataset.endingChoice;
    if (answer === 'no') {
      GameState.collectGreenKey();
      futureFeedback.textContent = 'TU AS CHOISI DE CHANGER · CLÉ VERTE RÉCUPÉRÉE';
      button.disabled = true;
      MascotteCat.show('La clé verte est à toi. Tu peux choisir une autre voie.', 'happy');
      return;
    }

    active = null;
    modal.hidden = true;
    MascotteCat.setInventionMode(false);
    MascotteCat.hide();
    Player.clearInput();
    window.GameEnding.enterPainting();
  }

  function openPinPad() {
    if (!active || active.year !== 2007) return;
    pinCode = '';
    updatePinDisplay();
    pinFeedback.textContent = GameState.keyFound ? 'CLÉ DÉJÀ RÉCUPÉRÉE' : '';
    pinPanel.hidden = false;
  }

  function updatePinDisplay() {
    pinDisplay.textContent = (pinCode + '····').slice(0, 4).split('').join(' ');
  }

  function handlePinButton(event) {
    var button = event.target.closest('button[data-pin]');
    var value;
    if (!button || pinPanel.hidden || GameState.keyFound) return;
    value = button.getAttribute('data-pin');
    if (value === 'clear') {
      pinCode = pinCode.slice(0, -1);
      pinFeedback.textContent = '';
    } else if (value === 'enter') {
      if (pinCode === '2358') {
        GameState.collectKey();
        pinFeedback.textContent = 'CODE ACCEPTÉ · CLÉ RÉCUPÉRÉE';
        MascotteCat.show('Tu as trouvé la clé !', 'happy');
      } else {
        pinFeedback.textContent = 'CODE INCORRECT';
        pinCode = '';
      }
    } else if (pinCode.length < 4) {
      pinCode += value;
      pinFeedback.textContent = '';
    }
    updatePinDisplay();
  }

  function close() {
    var exitMessage;
    var exitExpression;

    if (!active) return;
    if (active.year === 2006 && morseDiskFoundThisOpen) {
      exitMessage = 'REGARDE CE QUE J’AI TROUVÉ !';
      exitExpression = 'happy';
    } else if ([2006, 2007, 2018, 2046].indexOf(active.year) !== -1) {
      exitMessage = 'Ce tableau semble suspect.';
      exitExpression = 'hmm';
    } else {
      exitMessage = 'Fouille bien le musée !';
      exitExpression = 'happy';
    }
    active = null;
    modal.hidden = true;
    chatPanel.hidden = true;
    imageButton.hidden = false;
    consoleDisk.hidden = true;
    futurePanel.hidden = true;
    MascotteCat.setInventionMode(false);
    MascotteCat.show(exitMessage, exitExpression);
    Player.clearInput();
    document.getElementById('game-canvas').focus();
  }

  function check(player, mapName) {
    var index;
    var item;
    var frames = getFrames(mapName);
    nearby = null;
    if (!player) return;
    if (active || (window.Challenges && Challenges.isOpen())) return;
    for (index = 0; index < frames.length; index += 1) {
      item = frames[index];
      if (Math.abs(player.x + player.w / 2 - (item.x + item.w / 2)) < 82 &&
          player.y < item.y + item.h + 100 && player.y + player.h > item.y - 16) {
        nearby = item;
        return;
      }
    }
  }

  function draw(context, cameraX, mapName) {
    var index;
    var item;
    var x;
    var y;
    var art;
    var frames = getFrames(mapName);
    for (index = 0; index < frames.length; index += 1) {
      item = frames[index];
      x = Math.round(item.x - cameraX);
      y = Math.round(item.y);
      if (!item.art) {
        item.art = new Image();
        item.art.src = item.image;
      }
      context.save();
      context.fillStyle = '#171b28';
      context.fillRect(x, y, item.w, item.h);
      context.strokeStyle = nearby === item ? '#8dffd0' : '#a797ff';
      context.lineWidth = 4;
      context.strokeRect(x + 2, y + 2, item.w - 4, item.h - 4);
      context.strokeStyle = '#ffffff55';
      context.lineWidth = 1;
      context.strokeRect(x + 7, y + 7, item.w - 14, item.h - 14);
      art = item.art;
      if (art.complete && art.naturalWidth) {
        context.imageSmoothingEnabled = false;
        context.drawImage(art, x + 13, y + 13, item.w - 26, item.h - 30);
      }
      if (nearby === item) {
        context.fillStyle = '#10131e';
        context.fillRect(x + 38, y + item.h + 5, 52, 16);
        context.fillStyle = '#8dffd0';
        context.font = '10px ui-monospace, monospace';
        context.textAlign = 'center';
        context.fillText('E · VOIR', x + item.w / 2, y + item.h + 17);
      }
      context.restore();
    }
  }

  function onKeyDown(event) {
    if (event.key === 'Escape' && active) {
      event.preventDefault();
      close();
    } else if ((event.key === 'e' || event.key === 'E') && nearby && !active) {
      event.preventDefault();
      open(nearby);
    }
  }

  createModal();
  window.addEventListener('keydown', onKeyDown);
  window.Inventions = {
    check: check,
    draw: draw,
    isOpen: function () { return active !== null; },
    nearby: function () { return nearby; }
  };
})();
