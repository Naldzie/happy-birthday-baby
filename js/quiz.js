/* ============================================================
   quiz.js — "How well do you know us?"
   ------------------------------------------------------------
   EDIT YOUR QUESTIONS AND ANSWERS HERE.
   - Add or remove objects in QUIZ_QUESTIONS.
   - "answer" is the zero-based index of the correct option
     (0 = first option, 1 = second option, etc.).
   - Keep at least 2 options per question.
   ============================================================ */
(function () {
  "use strict";

  const B = window.Birthday;
  if (!B) return;

  const QUIZ_QUESTIONS = [
    {
      question: "Where did our story begin?",
      options: [
        "Talking about the website 💙",
        "At a random coffee shop",
        "Online, somehow",
        "I'm still trying to remember 😅",
      ],
      answer: 0,
      explanation: "It's where my favorite chapter started — wherever that place is, I'd go back a thousand times.",
    },
    {
      question: "What bonding we always do?",
      options: ["Watching Movies 💙", "playing Games", "Going Out", "Esmeringhoy HAHAHA"],
      answer: 0,
      explanation: "Whatever it was, I'm just glad it did. Best plot twist of my life.",
    },
    {
      question: "Who is more clingy?",
      options: ["Me, no question 🙋", "You, obviously", "We both are 💙", "The cat"],
      answer: 2,
      explanation: "We're both a little obsessed. And honestly? I wouldn't change a thing.",
    },
    {
      question: "Who says “I love you” more often?",
      options: ["Me 💙", "You", "We both do", "It's a tie"],
      answer: 2,
      explanation: "Good. Then we're doing something right.",
    },
    {
      question: "Who is more likely to fall asleep first?",
      options: ["You 😴", "Me", "Whoever is comfiest", "We both drift off mid-sentence"],
      answer: 2,
      explanation: "No one is safe when the pillows come out. Especially not me.",
    },
    {
      question: "What's our favorite memory together?",
      options: [
        "The Beach 💙",
        "Tinawagan Hills",
        "Jollibee with Jeriel",
        "The first time we met",
      ],
      answer: 0,
      explanation: "Because the best ones are still coming. I'm counting on it.",
    },
    {
      question: "Who is the luckiest person in this relationship?",
      options: [
        "Me, because I have you 💙",
        "You, because you have me",
        "Both of us",
        "Everyone who knows us",
      ],
      answer: 1,
      explanation: "I win. No contest. You're the best thing that's ever happened to me.",
    },
  ];

  const wrongMessages = [
    "Not quite, but I love that you tried! 💙",
    "Close! The answer is somewhere in my heart.",
    "Hmm… wrong, but adorable. Try the next one!",
    "That's okay, love. You still get all my points.",
    "The cat says wrong, but the cat is also crying. Ignore the cat.",
  ];

  const elements = {
    stage: B.$("#quiz-stage"),
    result: B.$("#quiz-result"),
    counter: B.$("#quiz-counter"),
    score: B.$("#quiz-score"),
    progress: B.$("#quiz-progress"),
    progressbar: B.$("#quiz-progressbar"),
    question: B.$("#quiz-question"),
    options: B.$("#quiz-options"),
    feedback: B.$("#quiz-feedback"),
    next: B.$("#quiz-next"),
    note: B.$("#quiz-points-note"),
    finalScore: B.$("#quiz-final-score"),
    rank: B.$("#quiz-rank"),
    restart: B.$("#quiz-restart"),
  };

  if (!elements.stage || !elements.question || !elements.options) return;

  let index = 0;
  let score = 0;
  let answered = false;
  let completed = false;

  function currentQuestion() {
    return QUIZ_QUESTIONS[index];
  }

  function updateMeta() {
    const total = QUIZ_QUESTIONS.length;
    elements.counter.textContent = `Question ${index + 1} of ${total}`;
    elements.score.innerHTML = `<span aria-hidden="true">♥</span> ${score} ${score === 1 ? "point" : "points"}`;
    const completedCount = answered ? index + 1 : index;
    const percent = (completedCount / total) * 100;
    elements.progress.style.width = `${percent}%`;
    elements.progressbar.setAttribute("aria-valuemax", String(total));
    elements.progressbar.setAttribute("aria-valuenow", String(completedCount));
  }

  function renderQuestion() {
    const question = currentQuestion();
    if (!question) return;
    answered = false;
    completed = false;
    elements.stage.hidden = false;
    elements.result.hidden = true;
    const wrap = elements.question.closest(".quiz-question-wrap");
    if (wrap) {
      wrap.classList.remove("is-new");
      void wrap.offsetWidth;
      wrap.classList.add("is-new");
    }

    elements.question.textContent = question.question;
    elements.options.innerHTML = "";
    elements.feedback.textContent = "";
    elements.feedback.className = "quiz-feedback";
    elements.next.hidden = true;
    elements.next.innerHTML = index === QUIZ_QUESTIONS.length - 1 ? 'See my score <span aria-hidden="true">💙</span>' : 'Next question <span aria-hidden="true">→</span>';
    elements.note.textContent = "Choose the answer your heart remembers.";
    updateMeta();

    question.options.forEach((label, optionIndex) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "quiz-option";
      button.dataset.index = String(optionIndex);
      const letter = document.createElement("span");
      letter.className = "quiz-option__letter";
      letter.setAttribute("aria-hidden", "true");
      letter.textContent = String.fromCharCode(65 + optionIndex);
      const text = document.createElement("span");
      text.className = "quiz-option__text";
      text.textContent = label;
      button.append(letter, text);
      button.addEventListener("click", () => answer(optionIndex, button));
      elements.options.appendChild(button);
    });
  }

  function answer(optionIndex, chosenButton) {
    if (answered) return;
    answered = true;
    const question = currentQuestion();
    const isCorrect = optionIndex === question.answer;
    if (isCorrect) score += 1;

    const allOptions = B.$$(".quiz-option", elements.options);
    allOptions.forEach((button, i) => {
      button.disabled = true;
      if (i === question.answer) button.classList.add("is-correct");
      else if (i === optionIndex) button.classList.add("is-wrong");
      else button.classList.add("is-muted");
    });

    if (isCorrect) {
      elements.feedback.className = "quiz-feedback is-correct";
      elements.feedback.innerHTML = `<span class="feedback-title">Yes!</span> You know us so well. ${question.explanation || ""}`;
      elements.note.textContent = "One more heart for you. 💙";
      B.audio.correct();
      const rect = chosenButton.getBoundingClientRect();
      B.fx.hearts(rect.left + rect.width / 2, rect.top + rect.height / 2, 18);
    } else {
      elements.feedback.className = "quiz-feedback is-wrong";
      elements.feedback.innerHTML = `<span class="feedback-title">Aww.</span> ${wrongMessages[index % wrongMessages.length]} ${question.explanation || ""}`;
      elements.note.textContent = "No wrong answers in love. (Okay, maybe that one.)";
      B.audio.wrong();
    }

    updateMeta();
    elements.next.hidden = false;
    elements.next.focus({ preventScroll: true });
  }

  function nextQuestion() {
    if (!answered) return;
    if (index >= QUIZ_QUESTIONS.length - 1) {
      showResult();
      return;
    }
    index += 1;
    renderQuestion();
    elements.question.focus?.({ preventScroll: true });
  }

  function showResult() {
    completed = true;
    elements.stage.hidden = true;
    elements.result.hidden = false;
    elements.finalScore.textContent = String(score);
    const total = QUIZ_QUESTIONS.length;
    const ratio = score / total;
    let rank = "You still get all my heart. Every single piece. 💙";
    if (ratio === 1) rank = "Certified soulmate. You know us by heart. 💙";
    else if (ratio >= 0.7) rank = "Dangerously in love — and dangerously good at this.";
    else if (ratio >= 0.4) rank = "A sweetheart with excellent instincts. 💕";
    elements.rank.textContent = rank;
    B.audio.correct();
    B.fx.confetti();
    B.fx.hearts(window.innerWidth / 2, window.innerHeight * 0.38, 34);
    const continueButton = B.$(".js-next", elements.result);
    if (continueButton) continueButton.focus({ preventScroll: true });
  }

  function restart() {
    index = 0;
    score = 0;
    answered = false;
    completed = false;
    elements.result.hidden = true;
    elements.stage.hidden = false;
    renderQuestion();
    B.audio.pop();
    B.toast("Fresh start, birthday girl. You've got this 💙");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  elements.next.addEventListener("click", nextQuestion);
  if (elements.restart) elements.restart.addEventListener("click", restart);

  B.on("birthday:pagechange", (event) => {
    if (event.detail.page === 3 && !completed && !elements.question.textContent) {
      renderQuestion();
    }
  });

  renderQuestion();

  B.quiz = {
    reset: restart,
    get score() {
      return score;
    },
    get completed() {
      return completed;
    },
  };
})();
