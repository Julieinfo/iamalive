



(function () {
  var completedChallenges = [];

  function hasCompletedChallenge(challengeId) {
    return completedChallenges.indexOf(challengeId) !== -1;
  }

  function completeChallenge(challengeId) {
    if (!hasCompletedChallenge(challengeId)) {
      completedChallenges.push(challengeId);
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

  window.GameState = {
    has: hasCompletedChallenge,
    complete: completeChallenge,
    count: getCompletedCount,
    allDone: areAllChallengesComplete,
    goToExit: redirectToGoogle
  };
})();
