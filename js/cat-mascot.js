(function () {
  var mascot;
  var portrait;
  var speech;
  var mascotImageFolder = 'assets/mascot/';
  var clickCount = 0;
  var departureTimer = null;
  var hasLeft = false;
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
  }

  function reactToClick() {
    var reaction;

    if (hasLeft || mascot.hidden) {
      return;
    }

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
    hasLeft = true;
    hide();
  }

  function show(message, expression) {
    if (!mascot) {
      createMascot();
    }

    speech.textContent = String(message);
    portrait.src = mascotImageFolder + 'cat_' + (expression || 'normal') + '.png';
    mascot.classList.remove('cat-mascot-leaving');
    mascot.hidden = false;
  }

  function hide() {
    if (mascot) {
      mascot.hidden = true;
    }
  }

  function setInventionMode(enabled) {
    var isInventionMode = Boolean(enabled);

    if (!mascot) {
      createMascot();
    }

    if (isInventionMode) {
      window.clearTimeout(departureTimer);
      departureTimer = null;
      clickCount = 0;
      hasLeft = false;
      mascot.classList.remove('cat-mascot-leaving');
    }

    mascot.classList.toggle('cat-mascot-invention', isInventionMode);
  }

  window.MascotteCat = {
    show: show,
    hide: hide,
    setInventionMode: setInventionMode
  };
})();
