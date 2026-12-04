(function () {
  var mascot;
  var portrait;
  var speech;
  var mascotImageFolder = 'assets/mascot/';
  var clickCount = 0;
  var departureTimer = null;
  var idleTimer = null;
  var hasLeft = false;
  var idlePromptShown = false;
  var dragStart = null;
  var ignoreNextClick = false;
  var idleDelay = 30000;
  var clickReactions = [
    ['Hé, tu veux jouer avec moi ?', 'happy'],
    ['Encore ? Tu es vraiment tactile…', 'hmm'],
    ['Bon, ça suffit maintenant !', 'angry']
  ];

  // Crée le chat une fois et utilise les portraits du dossier de la mascotte.
  function createMascot() {
    mascot = document.createElement('aside');
    mascot.className = 'cat-mascot';
    mascot.hidden = true;
    mascot.setAttribute('aria-label', 'Mascotte chat');
    mascot.setAttribute('role', 'button');
    mascot.setAttribute('tabindex', '0');
    mascot.setAttribute('aria-description', 'Cliquez pour faire réagir la mascotte.');

    portrait = document.createElement('img');
    portrait.className = 'cat-mascot-portrait';
    portrait.alt = '';
    portrait.src = mascotImageFolder + 'cat_normal.png';

    speech = document.createElement('p');
    speech.className = 'cat-mascot-speech';
    speech.setAttribute('aria-live', 'polite');

    mascot.appendChild(speech);
    mascot.appendChild(portrait);
    document.body.appendChild(mascot);
    mascot.addEventListener('click', reactToClick);
    mascot.addEventListener('keydown', handleMascotKeydown);
    mascot.addEventListener('pointerdown', beginDrag);
    mascot.addEventListener('pointermove', moveDrag);
    mascot.addEventListener('pointerup', endDrag);
    mascot.addEventListener('pointercancel', endDrag);
    mascot.addEventListener('dragstart', function (event) { event.preventDefault(); });
  }

  function resetIdleTimer(resetPrompt) {
    window.clearTimeout(idleTimer);
    if (resetPrompt) idlePromptShown = false;
    if (hasLeft || !mascot || mascot.classList.contains('cat-mascot-invention')) return;
    idleTimer = window.setTimeout(function () {
      if (idlePromptShown || hasLeft) return;
      idlePromptShown = true;
      show('Tu devrais regarder ces tableaux.', 'hmm');
    }, idleDelay);
  }

  function beginDrag(event) {
    if (event.target.closest('button')) return;
    dragStart = { x: event.clientX, y: event.clientY, left: mascot.offsetLeft, top: mascot.offsetTop };
    mascot.setPointerCapture(event.pointerId);
  }

  function moveDrag(event) {
    if (!dragStart) return;
    if (event.clientX < 0 || event.clientY < 0 || event.clientX > window.innerWidth || event.clientY > window.innerHeight) {
      dragStart = null;
      ignoreNextClick = true;
      showDeparturePrompt();
      return;
    }
    mascot.style.left = Math.max(0, Math.min(window.innerWidth - mascot.offsetWidth, dragStart.left + event.clientX - dragStart.x)) + 'px';
    mascot.style.top = Math.max(0, Math.min(window.innerHeight - mascot.offsetHeight, dragStart.top + event.clientY - dragStart.y)) + 'px';
    mascot.style.right = 'auto';
    mascot.style.bottom = 'auto';
    if (Math.abs(event.clientX - dragStart.x) + Math.abs(event.clientY - dragStart.y) > 5) ignoreNextClick = true;
  }

  function endDrag() {
    dragStart = null;
  }

  function showDeparturePrompt() {
    var actions;

    show('Tu veux plus de mon aide ?', 'sad');
    actions = document.createElement('span');
    actions.className = 'cat-mascot-actions';
    actions.innerHTML = '<button type="button" data-answer="leave">Non</button><button type="button" data-answer="stay">Si</button>';
    speech.appendChild(actions);
    actions.addEventListener('click', function (event) {
      var answer = event.target.getAttribute('data-answer');
      event.stopPropagation();
      if (answer === 'leave') {
        dismissForever();
      } else if (answer === 'stay') {
        speech.textContent = 'Ouf, je reste pour t’aider !';
        resetIdleTimer();
      }
    });
  }

  function reactToClick(event) {
    var reaction;

    if (event && event.target && event.target.closest('button')) return;
    if (ignoreNextClick) {
      ignoreNextClick = false;
      return;
    }
    if (hasLeft || mascot.hidden) {
      return;
    }
    resetIdleTimer(true);

    clickCount += 1;
    window.clearTimeout(departureTimer);

    if (clickCount <= clickReactions.length) {
      reaction = clickReactions[clickCount - 1];
      show(reaction[0], reaction[1]);
    }

    if (clickCount >= clickReactions.length) {
      departureTimer = window.setTimeout(showDepartureMessage, 900);
    }
  }

  function handleMascotKeydown(event) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      event.stopPropagation();
      reactToClick();
    }
  }

  function showDepartureMessage() {
    show('C’est bon, je m’en vais !', 'angry');
    mascot.classList.add('cat-mascot-leaving');
    departureTimer = window.setTimeout(hideAfterDeparture, 650);
  }

  function hideAfterDeparture() {
    dismissForever();
  }

  function dismissForever() {
    hasLeft = true;
    window.clearTimeout(idleTimer);
    window.clearTimeout(departureTimer);
    departureTimer = null;
    if (mascot) mascot.remove();
    mascot = null;
    portrait = null;
    speech = null;
  }

  function show(message, expression) {
    if (hasLeft) return;
    if (!mascot) {
      createMascot();
    }

    speech.textContent = String(message);
    portrait.src = mascotImageFolder + 'cat_' + (expression || 'normal') + '.png';
    mascot.classList.remove('cat-mascot-leaving');
    mascot.hidden = false;
    resetIdleTimer();
  }

  function hide() {
    if (mascot) {
      mascot.hidden = true;
    }
  }

  function setInventionMode(enabled) {
    var isInventionMode = Boolean(enabled);

    if (hasLeft) return;
    if (!mascot) {
      createMascot();
    }

    if (isInventionMode) {
      window.clearTimeout(idleTimer);
      window.clearTimeout(departureTimer);
      departureTimer = null;
      clickCount = 0;
      mascot.classList.remove('cat-mascot-leaving');
    }

    mascot.classList.toggle('cat-mascot-invention', isInventionMode);
  }

  function handleActivity() {
    if (hasLeft) return;
    resetIdleTimer(true);
  }

  ['pointerdown', 'keydown', 'touchstart'].forEach(function (eventName) {
    window.addEventListener(eventName, handleActivity, { passive: true });
  });

  window.MascotteCat = {
    show: show,
    hide: hide,
    setInventionMode: setInventionMode
  };

})();
