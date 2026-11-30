/* ============================================================
   gallery.js — 15 little pieces of my happiness
   ------------------------------------------------------------
   EDIT YOUR MEMORY MESSAGES HERE. Keep the same 15 filenames
   (or change the src values if you rename your photos).
   ============================================================ */
(function () {
  "use strict";

  const B = window.Birthday;
  if (!B) return;

  const PHOTOS = [
    { file: "photo-01.jpg", message: "My favorite smile will always be yours." },
    { file: "photo-02.jpg", message: "One picture, a thousand beautiful memories." },
    { file: "photo-03.jpg", message: "You make even ordinary days special." },
    { file: "photo-04.jpg", message: "My favorite place is wherever you are." },
    { file: "photo-05.jpg", message: "I would choose you in every lifetime." },
    { file: "photo-06.jpg", message: "Thank you for being my happiness." },
    { file: "photo-07.jpg", message: "Every moment with you is a little blessing." },
    { file: "photo-08.jpg", message: "Your smile makes everything better." },
    { file: "photo-09.jpg", message: "I never get tired of looking at you." },
    { file: "photo-10.jpg", message: "My favorite notification will always be you." },
    { file: "photo-11.jpg", message: "Distance or time, nothing changes how I feel." },
    { file: "photo-12.jpg", message: "You're my favorite person and my sweetest adventure." },
    { file: "photo-13.jpg", message: "I hope we make a million more memories." },
    { file: "photo-14.jpg", message: "You are one of the best things that ever happened to me." },
    { file: "photo-15.jpg", message: "And after all this time, I still choose you. Always. 💙" },
  ];

  /* Bump this when you replace the photo files so browsers fetch the new
     versions instead of a cached copy of the old ones. */
  const PHOTO_VERSION = "2";
  const photoSrc = (file) => `assets/images/${file}?v=${PHOTO_VERSION}`;

  const grid = B.$("#gallery-grid");
  if (!grid) return;

  const cards = [];
  PHOTOS.forEach((photo, index) => {
    const number = String(index + 1).padStart(2, "0");
    const card = document.createElement("button");
    card.type = "button";
    card.className = "polaroid";
    card.dataset.index = String(index);
    card.style.setProperty("--delay", `${(index % 5) * 0.07}s`);
    card.setAttribute("aria-label", `Open memory ${index + 1}: ${photo.message}`);
    card.innerHTML = `
      <span class="polaroid__tape" aria-hidden="true"></span>
      <span class="polaroid__photo">
        <img src="${photoSrc(photo.file)}" alt="One of our memories, number ${number}: ${photo.message}" loading="lazy" decoding="async">
      </span>
      <span class="polaroid__caption">memory no. ${number} <span aria-hidden="true">♥</span></span>
      <span class="polaroid__sticker" aria-hidden="true">♥</span>
      <span class="polaroid__shine" aria-hidden="true"></span>
    `;
    card.addEventListener("click", () => openLightbox(index, card));
    grid.appendChild(card);
    cards.push(card);
  });

  /* Entrance animation as she scrolls through the scrapbook */
  if ("IntersectionObserver" in window && !B.reducedMotion) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -4% 0px" }
    );
    cards.forEach((card) => observer.observe(card));
  } else {
    cards.forEach((card) => card.classList.add("in-view"));
  }

  /* ------------------------------------------------------------
     LIGHTBOX
  ------------------------------------------------------------ */
  const lightbox = B.$("#lightbox");
  const lightboxImg = B.$("#lightbox-img");
  const lightboxCaption = B.$("#lightbox-caption");
  const lightboxCount = B.$("#lightbox-count");
  const prevButton = B.$("#lightbox-prev");
  const nextButton = B.$("#lightbox-next");
  const loading = B.$("#lightbox-loading");
  if (!lightbox || !lightboxImg) return;

  let currentIndex = 0;
  let isOpen = false;
  let lastFocused = null;

  function preload(index) {
    const wrapped = (index + PHOTOS.length) % PHOTOS.length;
    const image = new Image();
    image.src = photoSrc(PHOTOS[wrapped].file);
  }

  function showPhoto(index) {
    currentIndex = (index + PHOTOS.length) % PHOTOS.length;
    const photo = PHOTOS[currentIndex];
    const number = String(currentIndex + 1).padStart(2, "0");
    lightboxImg.classList.add("is-loading");
    if (loading) loading.classList.add("is-visible");
    lightboxImg.alt = `Memory ${currentIndex + 1}: ${photo.message}`;
    lightboxImg.src = photoSrc(photo.file);
    lightboxCaption.textContent = photo.message;
    lightboxCount.textContent = `${number} / ${PHOTOS.length}`;
    if (lightboxImg.complete) {
      window.requestAnimationFrame(() => {
        lightboxImg.classList.remove("is-loading");
        if (loading) loading.classList.remove("is-visible");
      });
    }
    preload(currentIndex + 1);
    preload(currentIndex - 1);
  }

  function openLightbox(index, trigger) {
    lastFocused = trigger || document.activeElement;
    currentIndex = index;
    showPhoto(index);
    isOpen = true;
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    window.setTimeout(() => {
      const close = B.$(".lightbox__close", lightbox);
      if (close) close.focus({ preventScroll: true });
    }, 60);
    B.audio.pop();
  }

  function closeLightbox() {
    if (!isOpen) return;
    isOpen = false;
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    window.setTimeout(() => {
      if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus({ preventScroll: true });
    }, 120);
  }

  function navigate(direction) {
    if (!isOpen) return;
    showPhoto(currentIndex + direction);
  }

  lightboxImg.addEventListener("load", () => {
    lightboxImg.classList.remove("is-loading");
    if (loading) loading.classList.remove("is-visible");
  });
  lightboxImg.addEventListener("error", () => {
    lightboxImg.classList.remove("is-loading");
    if (loading) loading.classList.remove("is-visible");
    B.toast("That photo is hiding. Add it to assets/images/ 💙");
  });

  B.$$("[data-lightbox-close]", lightbox).forEach((element) => {
    element.addEventListener("click", closeLightbox);
  });
  if (prevButton) prevButton.addEventListener("click", () => navigate(-1));
  if (nextButton) nextButton.addEventListener("click", () => navigate(1));

  document.addEventListener("keydown", (event) => {
    if (!isOpen) return;
    if (event.key === "Escape") {
      event.preventDefault();
      closeLightbox();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      navigate(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      navigate(-1);
    } else if (event.key === "Tab") {
      const focusable = B.$$(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        lightbox
      ).filter((element) => !element.disabled && element.offsetParent !== null);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  /* Swipe support for phones */
  let touchStartX = 0;
  let touchStartY = 0;
  const dialog = B.$(".lightbox__dialog", lightbox);
  if (dialog) {
    dialog.addEventListener(
      "touchstart",
      (event) => {
        if (!isOpen || !event.touches.length) return;
        touchStartX = event.touches[0].clientX;
        touchStartY = event.touches[0].clientY;
      },
      { passive: true }
    );
    dialog.addEventListener(
      "touchend",
      (event) => {
        if (!isOpen || !event.changedTouches.length) return;
        const deltaX = event.changedTouches[0].clientX - touchStartX;
        const deltaY = event.changedTouches[0].clientY - touchStartY;
        if (Math.abs(deltaX) > 48 && Math.abs(deltaX) > Math.abs(deltaY) * 1.4) {
          navigate(deltaX < 0 ? 1 : -1);
        }
      },
      { passive: true }
    );
  }

  B.on("birthday:pagechange", (event) => {
    if (event.detail.page !== 7 && isOpen) closeLightbox();
  });

  B.gallery = { open: openLightbox, close: closeLightbox };
})();
