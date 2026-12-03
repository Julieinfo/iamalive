



(function () {
  var storageKey = 'pixel-eveille-v1';
  var completedChallenges = [];

  
  function loadProgress() {
    var savedData;

    try {
      savedData = JSON.parse(localStorage.getItem(storageKey));
    } catch (error) {
      
      savedData = null;
    }

    if (savedData && Array.isArray(savedData.completed)) {
      completedChallenges = savedData.completed;
    }
  }

  
  function saveProgress() {
    try {
      localStorage.setItem(storageKey, JSON.stringify({
        completed: completedChallenges
      }));
    } catch (error) {
      
    }
  }

  
  function hasCompletedChallenge(challengeId) {
    return completedChallenges.indexOf(challengeId) !== -1;
  }

  
  function completeChallenge(challengeId) {
    if (!hasCompletedChallenge(challengeId)) {
      completedChallenges.push(challengeId);
      saveProgress();
    }
  }

  
  function getCompletedCount() {
    return completedChallenges.length;
  }

  
  function areAllChallengesComplete() {
    var challengeIndex;

    if (!window.Level) {
      return false;
    }

    for (challengeIndex = 0; challengeIndex < window.Level.challenges.length; challengeIndex += 1) {
      if (!hasCompletedChallenge(window.Level.challenges[challengeIndex].id)) {
        return false;
      }
    }

    return true;
  }

  
  function redirectToGoogle() {
    if (areAllChallengesComplete()) {
      window.location.href = 'https://www.google.com';
    }
  }

  loadProgress();

  
  window.GameState = {
    has: hasCompletedChallenge,
    complete: completeChallenge,
    count: getCompletedCount,
    allDone: areAllChallengesComplete,
    goToExit: redirectToGoogle
  };
})();
