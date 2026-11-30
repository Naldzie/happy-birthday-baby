/* ============================================================
   cake.js — the birthday wish
   Blow out the candles, send the smoke, celebrate.
   ============================================================ */
(function () {
  "use strict";

  const B = window.Birthday;
  if (!B) return;

  const stage = B.$("#cake-stage");
  const blowButton = B.$("#blow-btn");
  const replayButton = B.$("#cake-replay");
  const note = B.$("#birthday-note");
  const hint = B.$("#cake-hint");
  const musicButton = B.$("#cake-music");
  const cake = B.$("#cake");
  if (!stage || !blowButton) return;

  let blown = false;
  let blowTimer = 0;

  function updateMusicLabel() {
    if (!musicButton) return;
    if (B.audio.muted) {
      musicButton.innerHTML = "Play your birthday song 🎵";
      musicButton.setAttribute("aria-label", "Turn on the birthday music");
    } else {
      musicButton.innerHTML = "Birthday song is playing 🎵";
      musicButton.setAttribute("aria-label", "Play the birthday music again");
    }
  }

  function blowCandles() {
    if (blown) return;
    blown = true;
    stage.classList.add("is-blown");
    B.audio.blow();
    if (!B.audio.muted) B.audio.start();

    window.clearTimeout(blowTimer);
    blowTimer = window.setTimeout(() => {
      B.fx.confetti();
      B.fx.hearts(window.innerWidth / 2, window.innerHeight * 0.4, 30);
      B.audio.correct();
      if (note) {
        note.hidden = false;
        window.setTimeout(() => {
          note.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 420);
      }
      if (hint) hint.textContent = "Your wish is on its way. I hope it finds you. ✨";
      updateMusicLabel();
    }, 850);

    blowButton.hidden = true;
    if (replayButton) replayButton.hidden = false;
    if (hint) hint.textContent = "Quick — before the magic settles… make it count. ✨";
  }

  function replayCandles() {
    blown = false;
    window.clearTimeout(blowTimer);
    stage.classList.remove("is-blown");
    if (note) note.hidden = true;
    blowButton.hidden = false;
    if (replayButton) replayButton.hidden = true;
    if (hint) hint.textContent = "Close your eyes, make a wish, then blow…";
    B.audio.pop();
    B.fx.hearts(window.innerWidth / 2, window.innerHeight * 0.45, 12);
    if (cake) {
      const rect = cake.getBoundingClientRect();
      void rect.width;
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
    window.setTimeout(() => blowButton.focus({ preventScroll: true }), 450);
  }

  blowButton.addEventListener("click", blowCandles);
  if (replayButton) replayButton.addEventListener("click", replayCandles);

  if (musicButton) {
    musicButton.addEventListener("click", () => {
      if (B.audio.muted) {
        B.audio.unmute();
        B.toast("Happy birthday to you… 🎵");
      } else {
        B.audio.start();
        B.toast("This song is for you, birthday girl 🎵");
      }
      updateMusicLabel();
    });
  }

  B.on("birthday:audiostate", updateMusicLabel);
  updateMusicLabel();
})();
