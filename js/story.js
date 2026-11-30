/* ============================================================
   story.js — chapters one & two
   The "who fell in love first" game and the birthday riddle.
   ============================================================ */
(function () {
  "use strict";

  const B = window.Birthday;
  if (!B) return;

  /* ------------------------------------------------------------
     CHAPTER 1
  ------------------------------------------------------------ */
  const gooeyLines = [
    "Are you really sure? 🥺",
    "Think again, my love!",
    "Don't break my heart!",
    "Wrong answer! HAHAHA",
    "The cat is crying even harder now… 😭",
    "I can do this all day, birthday girl.",
    "Okay, okay… you're cute when you're stubborn. 💙",
  ];
  const catLines = [
    "please choose wisely…",
    "are you sure about that?",
    "my little heart is fragile…",
    "the cat is watching you 👀",
    "you're lucky you're adorable",
  ];

  const youButton = B.$("#you-btn");
  const meButton = B.$("#me-btn");
  const picker = B.$("#first-picker");
  const introCard = B.$(".intro-card");
  const choiceMessage = B.$("#choice-message");
  const catBubble = B.$("#cat-bubble");
  const introSuccess = B.$("#intro-success");
  let youClicks = 0;
  let answered = false;

  function setMessage(text) {
    if (!choiceMessage) return;
    choiceMessage.textContent = text;
    choiceMessage.classList.remove("is-funny");
    void choiceMessage.offsetWidth;
    choiceMessage.classList.add("is-funny");
  }

  function setBubble(text) {
    if (!catBubble) return;
    catBubble.textContent = text;
    catBubble.classList.remove("is-pop");
    void catBubble.offsetWidth;
    catBubble.classList.add("is-pop");
  }

  function buttonCenter(button) {
    const rect = button.getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  }

  if (youButton && meButton && picker) {
    youButton.addEventListener("click", () => {
      if (answered) return;
      youClicks += 1;
      const mobile = window.innerWidth <= 640;
      const maxYou = mobile ? 1.36 : 1.48;
      const maxMe = 0.62;
      const youScale = Math.min(maxYou, 1 + youClicks * 0.055);
      const meScale = Math.max(maxMe, 1 - youClicks * 0.065);
      picker.style.setProperty("--you-scale", youScale.toFixed(3));
      picker.style.setProperty("--me-scale", meScale.toFixed(3));

      youButton.classList.remove("is-bouncing");
      void youButton.offsetWidth;
      youButton.classList.add("is-bouncing");
      meButton.classList.remove("is-wiggle");
      void meButton.offsetWidth;
      meButton.classList.add("is-wiggle");

      setMessage(gooeyLines[(youClicks - 1) % gooeyLines.length]);
      setBubble(catLines[(youClicks - 1) % catLines.length]);
      B.audio.pop();
      const center = buttonCenter(youButton);
      B.fx.hearts(center.x, center.y, 7);
    });

    meButton.addEventListener("click", () => {
      if (answered) return;
      answered = true;
      introCard?.classList.add("is-correct");
      introSuccess.hidden = false;
      youButton.disabled = true;
      meButton.disabled = true;
      youButton.setAttribute("aria-hidden", "true");
      meButton.setAttribute("aria-hidden", "true");
      setBubble("I knew it! 💙");
      B.audio.correct();
      B.fx.confetti();
      window.setTimeout(() => B.fx.hearts(window.innerWidth / 2, window.innerHeight * 0.4, 34), 180);
      if (window.innerWidth < 700) {
        window.setTimeout(() => introSuccess.scrollIntoView({ behavior: "smooth", block: "center" }), 420);
      }
    });
  }

  /* ------------------------------------------------------------
     CHAPTER 2
  ------------------------------------------------------------ */
  const prompt = B.$("#day-prompt");
  const actions = B.$("#day-actions");
  const meta = B.$("#day-meta");
  const title = B.$("#day-title");
  const success = B.$("#day-success");
  const calendarWrap = B.$(".calendar-wrap");
  const calendarMark = B.$("#calendar-mark");
  const page = B.$("#page-2");
  let dayStep = 0;
  let celebrated = false;

  const steps = [
    {
      prompt: "Take a guess, birthday girl…",
      meta: "No pressure. There is absolutely no wrong answer. (There is.)",
      actions: [{ label: "NO", next: 1, style: "no" }],
      bubble: "wrong answer incoming…",
    },
    {
      prompt: "Really? Are you sure? 🥺",
      meta: "Think again, love. I'll wait. I have cake.",
      actions: [
        { label: "Still no 🙈", next: 2, style: "no" },
        { label: "Wait… maybe?", next: 3, style: "tease" },
      ],
      bubble: "hmm… suspicious.",
    },
    {
      prompt: "You seriously forgot? 😭",
      meta: "Try remembering, love! It's a very special day. One more chance?",
      actions: [
        { label: "I'm so sorry…", next: 3, style: "no" },
        { label: "Give me a hint!", next: 3, style: "tease" },
      ],
      bubble: "the cat is crying again.",
    },
    {
      prompt: "Hmmmm, should I give you a hint? 💙",
      meta: "Okay, fine: it starts with “your” and ends with “birthday”. You've got this, baby.",
      actions: [{ label: "YES, I KNOW! 💗", action: "celebrate", style: "final" }],
      bubble: "say it with me now…",
    },
  ];

  function renderDayStep(nextStep, clickedButton) {
    if (!prompt || !actions) return;
    dayStep = Math.max(0, Math.min(steps.length - 1, nextStep));
    const step = steps[dayStep];
    prompt.classList.add("is-switching");
    window.setTimeout(() => {
      prompt.textContent = step.prompt;
      if (meta) meta.textContent = step.meta;
      prompt.classList.remove("is-switching");
    }, 130);

    actions.innerHTML = "";
    step.actions.forEach((action) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = `btn day-action day-action--${action.style}`;
      if (action.style === "final") button.classList.add("btn--primary", "btn--final");
      else if (action.style === "tease") button.classList.add("btn--tease");
      else button.classList.add("btn--no");
      button.textContent = action.label;
      button.addEventListener("click", (event) => {
        if (celebrated) return;
        if (action.action === "celebrate") {
          celebrateBirthday(event.currentTarget);
        } else {
          B.audio.pop();
          const rect = event.currentTarget.getBoundingClientRect();
          B.fx.hearts(rect.left + rect.width / 2, rect.top + rect.height / 2, 6);
          renderDayStep(action.next);
        }
      });
      actions.appendChild(button);
    });

    if (clickedButton) {
      const rect = clickedButton.getBoundingClientRect();
      B.fx.hearts(rect.left + rect.width / 2, rect.top + rect.height / 2, 8);
    }
  }

  function celebrateBirthday(clickedButton) {
    if (celebrated) return;
    celebrated = true;
    B.audio.correct();
    if (!B.audio.muted) B.audio.start();
    B.fx.confetti();
    B.fx.hearts(window.innerWidth / 2, window.innerHeight * 0.45, 40);

    calendarWrap?.classList.add("is-solved");
    if (calendarMark) calendarMark.textContent = "♥";
    if (prompt) {
      prompt.classList.add("is-switching");
      prompt.textContent = "That's right! Today is YOUR special day! 💗";
      prompt.classList.remove("is-switching");
    }
    if (title) title.textContent = "It's your birthday, my love! 🎂";
    if (actions) actions.innerHTML = "";
    if (meta) meta.hidden = true;
    if (success) success.hidden = false;
    if (page) page.classList.add("is-celebrating");

    if (clickedButton) {
      const rect = clickedButton.getBoundingClientRect();
      B.fx.hearts(rect.left + rect.width / 2, rect.top + rect.height / 2, 12);
    }
    if (window.innerWidth < 820) {
      window.setTimeout(() => success?.scrollIntoView({ behavior: "smooth", block: "center" }), 350);
    }
  }

  if (prompt && actions) {
    renderDayStep(0);
  }

  B.on("birthday:pagechange", (event) => {
    if (event.detail.page !== 2 || celebrated) return;
    renderDayStep(dayStep);
  });
})();
