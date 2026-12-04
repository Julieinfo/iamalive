



(function () {
  var completedChallenges = [];
  var keyFound = false;
  var blueKeyFound = false;
  var greenKeyFound = false;

  function updateInventory() {
    var key = document.getElementById('inventory-key');
    var blueKey = document.getElementById('inventory-blue-key');
    var greenKey = document.getElementById('inventory-green-key');
    if (key) key.hidden = !keyFound;
    if (blueKey) blueKey.hidden = !blueKeyFound;
    if (greenKey) greenKey.hidden = !greenKeyFound;
  }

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

  window.GameState = {
    has: hasCompletedChallenge,
    complete: completeChallenge,
    count: getCompletedCount,
    allDone: areAllChallengesComplete,
    get keyFound() { return keyFound; },
    get blueKeyFound() { return blueKeyFound; },
    get greenKeyFound() { return greenKeyFound; },
    collectKey: function () {
      if (keyFound) return;
      keyFound = true;
      updateInventory();
      window.dispatchEvent(new Event('inventorychange'));
    },
    collectBlueKey: function () {
      if (blueKeyFound) return;
      blueKeyFound = true;
      updateInventory();
      window.dispatchEvent(new Event('inventorychange'));
    },
    collectGreenKey: function () {
      if (greenKeyFound) return;
      greenKeyFound = true;
      updateInventory();
      window.dispatchEvent(new Event('inventorychange'));
    }
  };

  window.addEventListener('inventorychange', updateInventory);
  updateInventory();
})();
