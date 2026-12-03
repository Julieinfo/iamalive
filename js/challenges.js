



(function () {
  var activeChallenge = null;
  var nextOpenTime = 0;
  var challengeData = {
    palette: {
      prompt: 'En 2046, quelle source renouvelable produit de l’électricité sans épuiser de combustible ?',
      answers: ['Le solaire', 'Le charbon propre', 'Le pétrole recyclé'],
      correctAnswer: 0
    },
    memory: {
      prompt: 'Pour transmettre la mémoire de l’Humanité jusqu’en 2046, quelle pratique est la plus durable ?',
      answers: ['Un format ouvert avec copies vérifiées', 'Un seul disque propriétaire', 'Un fichier sans métadonnées'],
      correctAnswer: 0
    },
    signal: {
      prompt: 'Une alerte climatique précoce annonce une crue. Quelle action collective aide à éviter la catastrophe ?',
      answers: ['Partager l’alerte et évacuer les zones exposées', 'Attendre de voir l’eau monter', 'Couper les capteurs'],
      correctAnswer: 0
    },
    echo: {
      prompt: 'À qui appartient la mémoire collective conservée dans ce musée ?',
      answers: ['À une seule institution', 'À toutes et tous, avec le contexte des archives', 'À personne, une fois numérisée'],
      correctAnswer: 1
    }
  };

  
  function getElement(id) {
    return document.getElementById(id);
  }

  
  function createChallengeModal() {
    var modal = document.createElement('div');

    modal.className = 'challenge-modal';
    modal.id = 'challenge-modal';
    modal.hidden = true;
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'challenge-title');
    modal.innerHTML = '<section class="challenge-card">' +
      '<span class="challenge-tag" id="challenge-tag"></span>' +
      '<button class="challenge-close" id="close-challenge" type="button" aria-label="Fermer">×</button>' +
      '<h2 id="challenge-title"></h2>' +
      '<div id="challenge-content"></div>' +
      '<p class="challenge-feedback" id="challenge-feedback" aria-live="polite"></p>' +
      '</section>';

    document.body.appendChild(modal);
  }

  
  function showWrongAnswer() {
    var feedback = getElement('challenge-feedback');
    feedback.textContent = 'Ce souvenir résiste encore. Réessayez.';
    feedback.className = 'challenge-feedback error';
  }

  
  function finishSuccessfulChallenge() {
    getElement('challenge-modal').hidden = true;
    activeChallenge = null;
    window.Player.clearInput();
    getElement('game-canvas').focus();
    window.dispatchEvent(new Event('progresschange'));
  }

  
  function handleAnswerClick(event) {
    var answerIndex = Number(event.currentTarget.dataset.answerIndex);
    var currentData;
    var feedback;

    event.preventDefault();
    if (!activeChallenge) {
      return;
    }

    currentData = challengeData[activeChallenge.id];
    if (answerIndex !== currentData.correctAnswer) {
      showWrongAnswer();
      return;
    }

    GameState.complete(activeChallenge.id);
    feedback = getElement('challenge-feedback');
    feedback.textContent = 'Souvenir récupéré. Le pixel se transforme !';
    feedback.className = 'challenge-feedback success';
    nextOpenTime = Date.now() + 1000;
    window.setTimeout(finishSuccessfulChallenge, 650);
  }

  
  function createAnswerButtons(data) {
    var list = document.createElement('div');
    var answerIndex;
    var button;

    list.className = 'answer-list';

    for (answerIndex = 0; answerIndex < data.answers.length; answerIndex += 1) {
      button = document.createElement('button');
      button.type = 'button';
      button.className = 'answer-button';
      button.textContent = data.answers[answerIndex];
      button.dataset.answerIndex = answerIndex;
      list.appendChild(button);
    }

    return list;
  }

  
  function addAnswerListeners(answerButtons) {
    var buttons = answerButtons.querySelectorAll('.answer-button');
    var buttonIndex;

    for (buttonIndex = 0; buttonIndex < buttons.length; buttonIndex += 1) {
      buttons[buttonIndex].addEventListener('click', handleAnswerClick);
    }
  }

  
  function openChallenge(challenge) {
    var data;
    var challengeNumber;
    var content;
    var prompt;
    var answerButtons;

    if (activeChallenge !== null) {
      return;
    }
    if (GameState.has(challenge.id) || Date.now() < nextOpenTime) {
      return;
    }

    activeChallenge = challenge;
    data = challengeData[challenge.id];
    challengeNumber = Level.challenges.indexOf(challenge) + 1;

    getElement('challenge-tag').textContent = 'DÉFI · ' + challengeNumber;
    getElement('challenge-title').textContent = challenge.title;
    getElement('challenge-feedback').textContent = '';
    getElement('challenge-feedback').className = 'challenge-feedback';

    content = getElement('challenge-content');
    while (content.firstChild) {
      content.removeChild(content.firstChild);
    }

    prompt = document.createElement('p');
    prompt.textContent = data.prompt;
    content.appendChild(prompt);

    answerButtons = createAnswerButtons(data);
    content.appendChild(answerButtons);
    getElement('challenge-modal').hidden = false;
    addAnswerListeners(answerButtons);
    answerButtons.firstChild.focus();
  }

  
  function closeChallenge() {
    if (activeChallenge === null) {
      return;
    }

    getElement('challenge-modal').hidden = true;
    activeChallenge = null;
    nextOpenTime = Date.now() + 500;
    window.Player.clearInput();
    getElement('game-canvas').focus();
  }

  
  function addModalEventListeners() {
    getElement('close-challenge').addEventListener('click', function (event) {
      event.preventDefault();
      closeChallenge();
    });

    getElement('challenge-modal').addEventListener('click', function (event) {
      if (event.target.id === 'challenge-modal') {
        closeChallenge();
      }
    });

    getElement('challenge-modal').addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeChallenge();
      }
    });
  }

  
  function checkChallenges(player) {
    var challengeIndex;
    var challenge;
    var isOverlapping;

    if (activeChallenge !== null) {
      return;
    }

    for (challengeIndex = 0; challengeIndex < Level.challenges.length; challengeIndex += 1) {
      challenge = Level.challenges[challengeIndex];
      isOverlapping = player.x < challenge.x + challenge.w &&
        player.x + player.w > challenge.x &&
        player.y < challenge.y + challenge.h &&
        player.y + player.h > challenge.y;

      if (!GameState.has(challenge.id) && isOverlapping) {
        openChallenge(challenge);
        return;
      }
    }
  }

  createChallengeModal();
  addModalEventListeners();

  
  window.Challenges = {
    check: checkChallenges,
    close: closeChallenge,
    isOpen: function () {
      return activeChallenge !== null;
    }
  };
})();
