(function () {
  var mascot;
  var portrait;
  var speech;
  var mascotImageFolder = 'assets/mascot/';

  function createMascot() {
    mascot = document.createElement('aside');
    mascot.className = 'cat-mascot';
    mascot.hidden = true;
    mascot.setAttribute('aria-label', 'Mascotte chat');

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
  }

  function show(message, expression) {
    if (!mascot) {
      createMascot();
    }

    speech.textContent = String(message);
    portrait.src = mascotImageFolder + 'cat_' + (expression || 'normal') + '.png';
    mascot.hidden = false;
  }

  function hide() {
    if (mascot) {
      mascot.hidden = true;
    }
  }

  window.MascotteCat = {
    show: show,
    hide: hide
  };
})();
