(function () {
  var button = document.getElementById('morse-disk-button');
  var modal = document.getElementById('morse-modal');
  var closeButton = document.getElementById('morse-close');
  var revealed = false;

  function close() {
    if (modal.hidden) return;
    modal.hidden = true;
    button.focus();
  }

  function open() {
    if (button.hidden) return;
    modal.hidden = false;
    closeButton.focus();
  }

  button.addEventListener('click', open);
  closeButton.addEventListener('click', close);
  modal.addEventListener('click', function (event) {
    if (event.target === modal) close();
  });
  window.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && !modal.hidden) {
      event.preventDefault();
      close();
    }
  });

  window.MorseDisk = {
    reveal: function () {
      revealed = true;
      button.hidden = false;
    },
    isRevealed: function () {
      return revealed;
    },
    isOpen: function () {
      return !modal.hidden;
    }
  };
})();
