/* ============================================================
   navigation.js — seven chapters, one continuous story
   Handles page visibility, progress, deep links and resume.
   ============================================================ */
(function () {
  "use strict";

  const B = window.Birthday;
  const pages = B.$$(".page");
  if (!pages.length) return;

  const rail = B.$("#progress-rail");
  const count = B.$("#progress-count");
  const labels = pages.map((page) => page.dataset.label || "Chapter");
  let current = 0;
  let maxVisited = 1;
  let started = false;

  function pageFromHash() {
    const match = window.location.hash.match(/^#page-(\d+)$/);
    if (!match) return 0;
    const number = Number(match[1]);
    return number >= 1 && number <= pages.length ? number : 0;
  }

  function buildDots() {
    if (!rail) return;
    rail.innerHTML = "";
    pages.forEach((page, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "progress-dot";
      button.dataset.page = String(index + 1);
      button.dataset.label = labels[index];
      button.setAttribute("aria-label", `Chapter ${index + 1}: ${labels[index]}`);
      button.addEventListener("click", () => {
        const pageNumber = index + 1;
        if (pageNumber <= maxVisited) {
          goTo(pageNumber);
        } else {
          B.toast("That surprise is still waiting for you 💙");
        }
      });
      rail.appendChild(button);
    });
    updateProgress();
  }

  function updateProgress() {
    if (!rail) return;
    B.$$(".progress-dot", rail).forEach((dot, index) => {
      const number = index + 1;
      dot.classList.toggle("is-active", number === current);
      dot.classList.toggle("is-unlocked", number <= maxVisited);
      dot.setAttribute("aria-current", number === current ? "step" : "false");
      if (number <= maxVisited) dot.removeAttribute("tabindex");
      else dot.setAttribute("tabindex", "-1");
    });
    if (count) count.innerHTML = `${String(current).padStart(2, "0")} <small>/ ${String(pages.length).padStart(2, "0")}</small>`;
  }

  function goTo(number, options = {}) {
    if (!Number.isFinite(number)) return;
    const target = Math.max(1, Math.min(pages.length, Math.round(number)));
    if (target === current && !options.force) return;
    const previous = current;
    current = target;
    maxVisited = Math.max(maxVisited, target);

    pages.forEach((page, index) => {
      const active = index + 1 === target;
      page.hidden = !active;
      page.classList.toggle("is-active", active);
    });

    const theme = pages[target - 1].dataset.theme || "day";
    document.body.dataset.page = String(target);
    document.body.classList.toggle("theme-night", theme === "night");
    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) themeColor.setAttribute("content", theme === "night" ? "#061a2f" : "#A7D8F0");

    updateProgress();
    B.storage.set("bday-page", String(target));
    B.storage.set("bday-max", String(maxVisited));
    try {
      const hash = `#page-${target}`;
      if (window.location.hash !== hash) window.history.replaceState(null, "", hash);
    } catch (error) {
      /* file:// can be restrictive in some browsers */
    }

    document.title = `${labels[target - 1]} · Our Little Love Story`;
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });

    B.emit("birthday:pagechange", { page: target, previous });
  }

  function start() {
    if (started) return;
    started = true;
    buildDots();

    const hashed = pageFromHash();
    const savedPage = Number(B.storage.get("bday-page") || 1);
    const savedMax = Number(B.storage.get("bday-max") || 1);
    maxVisited = Math.max(1, Math.min(pages.length, Number.isFinite(savedMax) ? savedMax : 1));

    let initial = 1;
    let resumed = false;
    if (hashed) {
      initial = hashed;
      maxVisited = Math.max(maxVisited, hashed);
    } else if (Number.isFinite(savedPage) && savedPage > 1 && savedPage <= pages.length) {
      initial = savedPage;
      resumed = true;
    }

    current = 0;
    goTo(initial, { force: true });
    if (resumed) {
      window.setTimeout(() => {
        B.toast("Welcome back, my love. Continuing where we left off 💙", 3600);
      }, 2200);
    }
  }

  /* Every forward/back button in the story */
  document.addEventListener("click", (event) => {
    const nextButton = event.target.closest(".js-next");
    if (nextButton) {
      const explicit = Number(nextButton.dataset.next || 0);
      goTo(explicit || current + 1);
      return;
    }
    const gotoButton = event.target.closest("[data-goto]");
    if (gotoButton) {
      event.preventDefault();
      const page = Number(gotoButton.dataset.goto);
      if (page === 1 || page <= maxVisited) goTo(page);
      else B.toast("Let's follow the story in order, my love 💙");
    }
  });

  window.addEventListener("hashchange", () => {
    const page = pageFromHash();
    if (page) goTo(page);
  });

  B.nav = {
    goTo,
    next: () => goTo(current + 1),
    previous: () => goTo(current - 1),
    get current() {
      return current;
    },
    get maxVisited() {
      return maxVisited;
    },
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => window.setTimeout(start, 30), { once: true });
  } else {
    window.setTimeout(start, 30);
  }
})();
