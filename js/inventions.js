(function () {
  var modal;
  var image;
  var caption;
  var activeInvention = null;
  var nearbyInvention = null;

  function createModal() {
    modal = document.createElement('div');
    modal.className = 'invention-modal';
    modal.hidden = true;
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'invention-caption');
    modal.innerHTML = '<section class="invention-card">' +
      '<button class="invention-close" type="button" aria-label="Fermer">×</button>' +
      '<img class="invention-image" alt="" />' +
      '<p class="invention-caption" id="invention-caption"></p>' +
      '<p class="invention-hint">[ ÉCHAP ] POUR FERMER</p>' +
      '</section>';

    document.body.appendChild(modal);
    image = modal.querySelector('.invention-image');
    caption = modal.querySelector('.invention-caption');
    modal.querySelector('.invention-close').addEventListener('click', closeInvention);
    modal.addEventListener('click', function (event) {
      if (event.target === modal) {
        closeInvention();
      }
    });
  }

  function showMascotMessage(invention) {
    // Les expressions explicites permettent au packager de repérer les portraits utilisés.
    if (invention.expression === 'happy') {
      MascotteCat.show(invention.info, 'happy');
    } else if (invention.expression === 'hmm') {
      MascotteCat.show(invention.info, 'hmm');
    } else if (invention.expression === 'shocked') {
      MascotteCat.show(invention.info, 'shocked');
    } else if (invention.expression === 'love') {
      MascotteCat.show(invention.info, 'love');
    } else {
      MascotteCat.show(invention.info, 'normal');
    }
  }

  function openInvention(invention) {
    if (!invention || activeInvention || Challenges.isOpen()) {
      return;
    }

    activeInvention = invention;
    image.src = 'assets/inventions/' + invention.year + '.png';
    image.alt = 'Archive d’invention de ' + invention.year;
    caption.textContent = 'ARCHIVE ' + invention.year + ' — ' + invention.title;
    modal.hidden = false;
    Player.clearInput();
    MascotteCat.setInventionMode(true);
    showMascotMessage(invention);
    modal.querySelector('.invention-close').focus();
  }

  function closeInvention() {
    if (!activeInvention) {
      return;
    }

    activeInvention = null;
    modal.hidden = true;
    MascotteCat.setInventionMode(false);
    MascotteCat.hide();
    Player.clearInput();
    document.getElementById('game-canvas').focus();
  }

  function checkNearbyInventions(player) {
    var inventionIndex;
    var invention;
    var horizontalDistance;
    var verticalDistance;

    nearbyInvention = null;
    // La modale d’archive ne doit jamais recouvrir un défi déjà ouvert.
    if (activeInvention || Challenges.isOpen()) {
      return;
    }

    for (inventionIndex = 0; inventionIndex < Level.inventions.length; inventionIndex += 1) {
      invention = Level.inventions[inventionIndex];
      horizontalDistance = Math.abs(player.x + player.w / 2 - (invention.x + 18));
      verticalDistance = Math.abs(player.y - (invention.y - player.h));

      if (horizontalDistance < 70 && verticalDistance < 80) {
        nearbyInvention = invention;
        return;
      }
    }
  }

  function handleKeyboard(event) {
    var key = event.key.toLowerCase();

    if (key === 'escape' && activeInvention) {
      event.preventDefault();
      closeInvention();
      return;
    }

    if (key === 'e' && nearbyInvention && !activeInvention && !Challenges.isOpen()) {
      event.preventDefault();
      openInvention(nearbyInvention);
    }
  }

  createModal();
  window.addEventListener('keydown', handleKeyboard);

  window.Inventions = {
    check: checkNearbyInventions,
    isOpen: function () {
      return activeInvention !== null;
    },
    nearby: function () {
      return nearbyInvention;
    },
    close: closeInvention
  };
})();
