// "CYBER ESCAPE CHALLENGE" title card, shown once per session right after the
// intro video (called from finishIntro() in game.js). It never blocks the game:
// pointer-events are off and the player keeps moving behind it.
(function () {
  var STORAGE_KEY = 'cyberTitleShown';
  var DISPLAY_MS = 4000;
  var FADE_MS = 400;
  var shownThisPage = false;

  function alreadyShown() {
    if (shownThisPage) return true;
    try {
      return window.sessionStorage.getItem(STORAGE_KEY) === '1';
    } catch (error) {
      return false;
    }
  }

  function rememberShown() {
    shownThisPage = true;
    try {
      window.sessionStorage.setItem(STORAGE_KEY, '1');
    } catch (error) {
      // Storage blocked (private mode): once per page load is the best we can do.
    }
  }

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function addLine(card, className, text) {
    var line = document.createElement('span');
    line.className = className;
    line.textContent = text;
    card.appendChild(line);
  }

  function announceGoal() {
    if (window.MascotteCat) {
      MascotteCat.show('Mission : trouve les 3 clés pour sortir du musée !', 'happy');
    }
  }

  function show() {
    var card;
    var removed = false;

    if (alreadyShown()) return;
    rememberShown();

    card = document.createElement('div');
    card.className = 'cyber-title';
    card.setAttribute('role', 'status');
    card.setAttribute('aria-live', 'polite');
    document.body.appendChild(card);

    // Fill the live region after it is in the page, so screen readers announce it.
    window.requestAnimationFrame(function () {
      addLine(card, 'cyber-title-main', 'CYBER ESCAPE CHALLENGE');
      addLine(card, 'cyber-title-sub', 'COMMENCE');
    });

    function remove() {
      if (removed) return;
      removed = true;
      card.remove();
      announceGoal();
    }

    window.setTimeout(function () {
      if (prefersReducedMotion()) {
        remove();
        return;
      }
      card.classList.add('cyber-title--out');
      card.addEventListener('transitionend', remove);
      window.setTimeout(remove, FADE_MS + 100);   // in case transitionend never fires
    }, DISPLAY_MS);
  }

  window.CyberTitle = {
    show: show
  };
})();
