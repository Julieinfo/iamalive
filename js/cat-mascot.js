(function () {
  var mascot;
  var portrait;
  var speech;
  var launcher;
  var frequencySelect;
  var mascotImageFolder = 'assets/mascot/';
  var preferenceKey = 'museum-guide-preferences-v1';
  var preferences = loadPreferences();
  var isVisible = false;
  var clickCount = 0;
  var idleTimer = null;
  var lastSituationTimes = {};
  var expressions = ['normal', 'happy', 'hmm', 'angry', 'shocked', 'love', 'sleepy'];
  var clickReactions = [
    ['Je garde un œil sur les archives.', 'happy'],
    ['Les portes s’ouvrent avec E quand tu es juste devant.', 'hmm'],
    ['Tu peux régler mon niveau de bavardage dans le menu.', 'love']
  ];

  function loadPreferences() {
    var saved;
    var parsed;

    saved = { enabled: true, frequency: 'normal' };
    try {
      parsed = JSON.parse(localStorage.getItem(preferenceKey));
      if (parsed && typeof parsed.enabled === 'boolean') {
        saved.enabled = parsed.enabled;
      }
      if (parsed && ['quiet', 'normal', 'talkative', 'clippy'].indexOf(parsed.frequency) !== -1) {
        saved.frequency = parsed.frequency;
      }
    } catch (error) {
      // Le guide reste utilisable si le navigateur bloque le stockage local.
    }
    return saved;
  }

  function savePreferences() {
    try {
      localStorage.setItem(preferenceKey, JSON.stringify(preferences));
    } catch (error) {
      // Les réglages restent actifs pendant la session si le stockage est indisponible.
    }
  }

  function createElement(tagName, className, text) {
    var element = document.createElement(tagName);
    element.className = className;
    if (text) {
      element.textContent = text;
    }
    return element;
  }

  function createMascot() {
    var copy;
    var controls;
    var frequencyLabel;
    var hideButton;
    var muteButton;
    var option;
    var optionValues = [
      ['quiet', 'Discrète'],
      ['normal', 'Équilibrée'],
      ['talkative', 'Bavarde'],
      ['clippy', 'Mode Clippy (insistant)']
    ];
    var optionIndex;

    mascot = createElement('aside', 'cat-mascot');
    mascot.setAttribute('aria-label', 'Chat-Archiviste du musée');
    mascot.hidden = true;

    copy = createElement('div', 'cat-mascot-copy');
    speech = createElement('p', 'cat-mascot-speech');
    speech.setAttribute('role', 'status');
    speech.setAttribute('aria-live', 'polite');
    speech.setAttribute('aria-atomic', 'true');
    copy.appendChild(speech);

    controls = createElement('div', 'cat-mascot-controls');
    frequencyLabel = createElement('label', '', 'Niveau d’aide');
    frequencyLabel.htmlFor = 'cat-mascot-frequency';
    frequencySelect = document.createElement('select');
    frequencySelect.id = 'cat-mascot-frequency';
    frequencySelect.setAttribute('aria-label', 'Fréquence des interventions du guide');

    for (optionIndex = 0; optionIndex < optionValues.length; optionIndex += 1) {
      option = document.createElement('option');
      option.value = optionValues[optionIndex][0];
      option.textContent = optionValues[optionIndex][1];
      frequencySelect.appendChild(option);
    }
    frequencySelect.value = preferences.frequency;
    frequencySelect.addEventListener('change', changeFrequency);

    hideButton = createElement('button', 'cat-mascot-button', 'Masquer');
    hideButton.type = 'button';
    hideButton.addEventListener('click', hide);
    muteButton = createElement('button', 'cat-mascot-button', 'Couper');
    muteButton.type = 'button';
    muteButton.addEventListener('click', disableGuide);

    controls.appendChild(frequencyLabel);
    controls.appendChild(frequencySelect);
    controls.appendChild(hideButton);
    controls.appendChild(muteButton);
    copy.appendChild(controls);

    portrait = document.createElement('img');
    portrait.className = 'cat-mascot-portrait';
    portrait.alt = 'Portrait du Chat-Archiviste';
    portrait.src = mascotImageFolder + 'cat_normal.png';
    portrait.setAttribute('role', 'button');
    portrait.setAttribute('tabindex', '0');
    portrait.setAttribute('aria-label', 'Faire parler le Chat-Archiviste');
    portrait.addEventListener('click', reactToClick);
    portrait.addEventListener('keydown', handlePortraitKeydown);

    mascot.appendChild(copy);
    mascot.appendChild(portrait);
    document.body.appendChild(mascot);

    launcher = createElement('button', 'museum-guide-launcher', 'Rappeler le guide');
    launcher.type = 'button';
    launcher.addEventListener('click', recallGuide);
    document.body.appendChild(launcher);

    window.addEventListener('keydown', resetIdleTimer);
    window.addEventListener('pointerdown', resetIdleTimer);
    window.addEventListener('touchstart', resetIdleTimer, { passive: true });
    updateVisibility();
    resetIdleTimer();
  }

  function updateVisibility() {
    if (!mascot) {
      return;
    }
    mascot.hidden = !preferences.enabled || !isVisible;
    launcher.hidden = preferences.enabled && isVisible;
    launcher.textContent = preferences.enabled ? 'Rappeler le guide' : 'Réactiver le guide';
    frequencySelect.value = preferences.frequency;
  }

  function changeFrequency() {
    preferences.frequency = frequencySelect.value;
    savePreferences();
    resetIdleTimer();
    show('Réglage enregistré : ' + frequencySelect.options[frequencySelect.selectedIndex].text + '.', 'happy');
  }

  function setEnabled(enabled) {
    preferences.enabled = enabled;
    if (!enabled) {
      isVisible = false;
    }
    savePreferences();
    updateVisibility();
    resetIdleTimer();
  }

  function disableGuide() {
    setEnabled(false);
  }

  function recallGuide() {
    if (!preferences.enabled) {
      setEnabled(true);
    }
    show('Je suis là. Approche-toi d’une porte et appuie sur E pour entrer.', 'happy');
  }

  function handlePortraitKeydown(event) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      reactToClick();
    }
  }

  function reactToClick() {
    var reaction = clickReactions[clickCount % clickReactions.length];
    clickCount += 1;
    show(reaction[0], reaction[1]);
  }

  function show(message, expression) {
    var safeExpression = expressions.indexOf(expression) !== -1 ? expression : 'normal';

    if (!mascot) {
      createMascot();
    }
    if (!preferences.enabled) {
      return;
    }

    speech.textContent = String(message);
    portrait.src = mascotImageFolder + 'cat_' + safeExpression + '.png';
    isVisible = true;
    updateVisibility();
    lastSituationTimes.direct = Date.now();
  }

  function canShowSituation(kind) {
    var cooldowns = { quiet: 20000, normal: 5000, talkative: 2500, clippy: 1000 };
    var now = Date.now();
    var previousTime = lastSituationTimes[kind] || 0;

    if (!preferences.enabled || (kind === 'idle' && preferences.frequency === 'quiet')) {
      return false;
    }
    if (now - previousTime < cooldowns[preferences.frequency]) {
      return false;
    }
    lastSituationTimes[kind] = now;
    return true;
  }

  function showSituation(kind, message, expression) {
    if (canShowSituation(kind)) {
      show(message, expression);
    }
  }

  function onArrival(label, isHall) {
    if (isHall) {
      showSituation('arrival', 'De retour au hall. Choisis une autre porte avec E.', 'happy');
    } else {
      showSituation('arrival', 'Bienvenue dans ' + label + '. Pour revenir, retourne à la porte d’entrée et appuie sur E.', 'shocked');
    }
  }

  function onBlockedAction() {
    showSituation('blocked', 'E fonctionne seulement dans la zone d’une porte. Approche-toi jusqu’à voir l’indication en bas.', 'hmm');
  }


  function resetIdleTimer() {
    window.clearTimeout(idleTimer);
    if (!preferences.enabled || preferences.frequency === 'quiet') {
      return;
    }
    idleTimer = window.setTimeout(onIdle, 30000);
  }

  function onIdle() {
    showSituation('idle', 'Besoin de reprendre ? ← → pour marcher, Espace pour sauter, E près d’une porte pour entrer.', 'sleepy');
    resetIdleTimer();
  }

  function hide() {
    isVisible = false;
    updateVisibility();
  }

  function setInventionMode(enabled) {
    if (!mascot) {
      createMascot();
    }
    mascot.classList.toggle('cat-mascot-invention', Boolean(enabled));
  }

  window.MascotteCat = {
    show: show,
    hide: hide,
    setInventionMode: setInventionMode,
    onArrival: onArrival,
    onBlockedAction: onBlockedAction,
    onUserActivity: resetIdleTimer
  };
})();
