/* ============================================================
   final.js — the last little surprise
   A letter typed just for her, then fireworks and "I love you".
   ============================================================ */
(function () {
  "use strict";

  const B = window.Birthday;
  if (!B) return;

  const FINAL_LETTER = [
    "Happy Birthday, my love!",
    "I may not have the perfect words or the most expensive gifts, but I hope this little website reminds you how special you are to me.",
    "Thank you for being part of my life, for every laugh, every memory, and every little moment we share.",
    "I wish you happiness, good health, success, and everything your heart dreams of.",
    "No matter how many birthdays come, I hope I get to celebrate many more of them with you.",
    "I love you so much. Happy Birthday, baby! 💙",
  ];

  const body = B.$("#typewriter");
  const letter = B.$("#final-letter");
  const signature = B.$("#letter-signature");
  const skipButton = B.$("#skip-type");
  const finalLove = B.$("#final-love");
  const replayButton = B.$("#replay-story");
  const confettiButton = B.$("#final-confetti");
  if (!body) return;

  let started = false;
  let complete = false;
  let typingTimer = 0;
  let pauseUntil = 0;
  let paragraphIndex = 0;
  let charIndex = 0;
  let currentParagraph = null;
  let caret = null;
  let fireworksStopTimer = 0;
  let celebrating = false;

  function makeCaret() {
    caret = document.createElement("span");
    caret.className = "typing-caret";
    caret.setAttribute("aria-hidden", "true");
    return caret;
  }

  function beginParagraph() {
    currentParagraph = document.createElement("p");
    body.appendChild(currentParagraph);
    currentParagraph.appendChild(makeCaret());
    charIndex = 0;
  }

  function typeTick() {
    if (complete) return;
    if (performance.now() < pauseUntil) return;
    if (!caret || !caret.isConnected || !currentParagraph) return;

    const text = FINAL_LETTER[paragraphIndex];
    if (!text) {
      finishTyping();
      return;
    }
    if (charIndex < text.length) {
      const chunk = Math.min(text.length - charIndex, 2);
      const fragment = text.slice(charIndex, charIndex + chunk);
      currentParagraph.insertBefore(document.createTextNode(fragment), caret);
      charIndex += chunk;
    } else {
      // Paragraph finished: remove the caret, then start the next one.
      caret.remove();
      paragraphIndex += 1;
      if (paragraphIndex >= FINAL_LETTER.length) {
        finishTyping();
        return;
      }
      pauseUntil = performance.now() + 380;
      window.setTimeout(() => {
        if (complete) return;
        beginParagraph();
      }, 380);
    }
  }

  function startTyping() {
    if (started || !letter) return;
    started = true;
    body.innerHTML = "";
    body.setAttribute("aria-live", "off");
    signature?.setAttribute("aria-hidden", "true");
    if (skipButton) skipButton.classList.remove("is-hidden");
    if (finalLove) finalLove.hidden = true;
    beginParagraph();

    if (B.reducedMotion) {
      completeTyping();
      return;
    }
    typingTimer = window.setInterval(typeTick, 23);
  }

  function completeTyping() {
    if (complete) return;
    complete = true;
    window.clearInterval(typingTimer);
    typingTimer = 0;
    body.innerHTML = "";
    FINAL_LETTER.forEach((paragraph) => {
      const element = document.createElement("p");
      element.textContent = paragraph;
      body.appendChild(element);
    });
    body.setAttribute("aria-live", "polite");
    letter?.classList.remove("is-typing");
    if (signature) {
      signature.classList.add("is-visible");
      signature.removeAttribute("aria-hidden");
    }
    if (skipButton) skipButton.classList.add("is-hidden");
    if (finalLove) {
      finalLove.hidden = false;
      window.setTimeout(() => {
        finalLove.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 900);
    }
    B.audio.correct();
    B.fx.confetti();
    B.fx.hearts(window.innerWidth / 2, window.innerHeight * 0.36, 36);
    launchCelebration();
  }

  function finishTyping() {
    completeTyping();
  }

  function launchCelebration() {
    const isFinalPage = !B.nav || B.nav.current === 8;
    if (!isFinalPage) return;
    if (B.reducedMotion) return;
    window.clearTimeout(fireworksStopTimer);
    if (!celebrating) {
      B.fx.startFireworks();
      celebrating = true;
    }
    fireworksStopTimer = window.setTimeout(() => {
      B.fx.stopFireworks();
      celebrating = false;
    }, 24000);
  }

  function stopCelebration() {
    window.clearTimeout(fireworksStopTimer);
    B.fx.stopFireworks();
    celebrating = false;
  }

  function replayStory() {
    stopCelebration();
    window.clearInterval(typingTimer);
    try {
      sessionStorage.removeItem("bday-page");
      sessionStorage.removeItem("bday-max");
    } catch (error) {
      /* ignore */
    }

    const overlay = document.createElement("div");
    overlay.style.cssText =
      "position:fixed;inset:0;z-index:2500;display:grid;place-items:center;text-align:center;padding:24px;" +
      "background:radial-gradient(circle at 50% 40%,#1c557f 0%,#071d35 55%,#03111f 100%);" +
      "color:#eaf8ff;opacity:0;transition:opacity .55s ease;";
    overlay.innerHTML =
      '<div><div style="font-family:Great Vibes,cursive;font-size:clamp(2.2rem,6vw,3.6rem);line-height:1.1;color:#a7d8f0">once more, from the beginning</div>' +
      '<div style="margin-top:14px;font-size:.68rem;font-weight:700;letter-spacing:.24em;text-transform:uppercase;color:rgba(214,238,255,.55)">taking you back to chapter one</div></div>';
    document.body.appendChild(overlay);
    window.requestAnimationFrame(() => {
      overlay.style.opacity = "1";
    });

    window.setTimeout(() => {
      B.audio.fadeTo(0);
      try {
        window.location.hash = "page-1";
      } catch (error) {
        /* ignore */
      }
      window.location.reload();
    }, 900);
  }

  if (skipButton) {
    skipButton.addEventListener("click", () => {
      if (!complete) completeTyping();
    });
  }

  if (replayButton) replayButton.addEventListener("click", replayStory);

  if (confettiButton) {
    confettiButton.addEventListener("click", () => {
      B.fx.confetti();
      B.fx.hearts(window.innerWidth / 2, window.innerHeight * 0.42, 30);
      B.audio.correct();
      launchCelebration();
    });
  }

  B.on("birthday:pagechange", (event) => {
    const page = event.detail.page;
    if (page === 8) {
      if (!started) {
        window.setTimeout(startTyping, 850);
      } else if (complete) {
        if (finalLove) finalLove.hidden = false;
        launchCelebration();
      }
    } else {
      stopCelebration();
    }
  });

  B.final = {
    type: () => (started ? null : startTyping()),
    finish: completeTyping,
    get complete() {
      return complete;
    },
  };
})();
