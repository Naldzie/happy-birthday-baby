/* ============================================================
   video.js — the little birthday portrait
   Custom play/pause, seeking, replay and sound controls.
   ============================================================ */
(function () {
  "use strict";

  const B = window.Birthday;
  if (!B) return;

  const video = B.$("#portrait-video");
  if (!video) return;

  const card = B.$(".video-card");
  const bigPlay = B.$("#video-bigplay");
  const bigPlayLabel = bigPlay ? B.$("span", bigPlay) : null;
  const toggle = B.$("#video-toggle");
  const replay = B.$("#video-replay");
  const timeline = B.$("#video-timeline");
  const bar = B.$("#video-bar");
  const time = B.$("#video-time");
  const sound = B.$("#video-sound");
  const fallback = B.$("#video-fallback");
  const pauseFlash = B.$("#video-pause-flash");

  let flashTimer = 0;

  /* Start muted so nothing surprises her. The sound button is one tap away. */
  video.muted = true;
  video.volume = 0.9;

  function setSoundUI() {
    if (!sound) return;
    const on = !video.muted;
    sound.classList.toggle("is-sound-on", on);
    sound.setAttribute("aria-label", on ? "Turn video sound off" : "Turn video sound on");
    sound.title = on ? "Sound on" : "Sound off";
  }

  function setPlayingUI() {
    const playing = !video.paused && !video.ended;
    card?.classList.toggle("is-playing", playing);
    if (toggle) {
      toggle.classList.toggle("is-playing", playing);
      toggle.setAttribute("aria-pressed", String(playing));
      toggle.setAttribute("aria-label", playing ? "Pause video" : "Play video");
      const label = B.$("span", toggle);
      if (label) label.textContent = playing ? "Pause" : "Play";
    }
    if (bigPlayLabel) bigPlayLabel.textContent = video.ended ? "replay" : "play";
    if (playing) B.audio.duck(true);
    else B.audio.duck(false);
  }

  function showFallback() {
    if (!fallback) return;
    fallback.hidden = false;
    if (bigPlay) bigPlay.hidden = true;
    B.toast("Add your own video to assets/videos/birthday-portrait.mp4 💙", 4200);
  }

  function flashPause() {
    if (!pauseFlash) return;
    pauseFlash.classList.remove("is-visible");
    void pauseFlash.offsetWidth;
    pauseFlash.classList.add("is-visible");
    window.clearTimeout(flashTimer);
    flashTimer = window.setTimeout(() => pauseFlash.classList.remove("is-visible"), 760);
  }

  function playVideo() {
    if (video.error) {
      showFallback();
      return;
    }
    const attempt = video.play();
    if (attempt && typeof attempt.catch === "function") {
      attempt.catch(() => {
        setPlayingUI();
        B.toast("One more tap and it will play, my love 💙");
      });
    }
  }

  function togglePlay() {
    if (video.error) {
      showFallback();
      return;
    }
    if (video.ended) video.currentTime = 0;
    if (video.paused) playVideo();
    else {
      video.pause();
      flashPause();
    }
  }

  function updateTime() {
    const duration = Number.isFinite(video.duration) ? video.duration : 0;
    const current = Number.isFinite(video.currentTime) ? video.currentTime : 0;
    const ratio = duration > 0 ? Math.min(1, Math.max(0, current / duration)) : 0;
    if (bar) bar.style.width = `${(ratio * 100).toFixed(2)}%`;
    if (time) time.textContent = `${B.formatTime(current)} / ${B.formatTime(duration)}`;
    if (timeline) {
      timeline.setAttribute("aria-valuenow", String(Math.round(ratio * 100)));
      timeline.setAttribute("aria-valuetext", `${B.formatTime(current)} of ${B.formatTime(duration)}`);
    }
  }

  function seekTo(event) {
    if (!timeline || !Number.isFinite(video.duration) || video.duration <= 0) return;
    const rect = timeline.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    video.currentTime = ratio * video.duration;
    updateTime();
  }

  if (bigPlay) bigPlay.addEventListener("click", togglePlay);
  if (toggle) toggle.addEventListener("click", togglePlay);
  if (video) video.addEventListener("click", togglePlay);

  if (replay) {
    replay.addEventListener("click", () => {
      video.currentTime = 0;
      playVideo();
    });
  }

  if (sound) {
    sound.addEventListener("click", () => {
      video.muted = !video.muted;
      if (!video.muted) {
        video.volume = 0.9;
        B.audio.duck(true);
        B.toast("Video sound on 💙");
      } else {
        B.audio.duck(!video.paused && !video.ended);
        B.toast("Video sound off");
      }
      setSoundUI();
    });
  }

  if (timeline) {
    timeline.addEventListener("click", seekTo);
    timeline.addEventListener("keydown", (event) => {
      if (!Number.isFinite(video.duration)) return;
      const step = event.shiftKey ? 15 : 5;
      if (event.key === "ArrowRight" || event.key === "ArrowUp") {
        event.preventDefault();
        video.currentTime = Math.min(video.duration, video.currentTime + step);
      } else if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
        event.preventDefault();
        video.currentTime = Math.max(0, video.currentTime - step);
      } else if (event.key === "Home") {
        event.preventDefault();
        video.currentTime = 0;
      } else if (event.key === "End") {
        event.preventDefault();
        video.currentTime = video.duration;
      }
    });
  }

  video.addEventListener("loadedmetadata", () => {
    if (fallback) fallback.hidden = true;
    updateTime();
  });
  video.addEventListener("timeupdate", updateTime);
  video.addEventListener("loadeddata", updateTime);
  video.addEventListener("durationchange", updateTime);
  video.addEventListener("play", setPlayingUI);
  video.addEventListener("pause", setPlayingUI);
  video.addEventListener("ended", () => {
    setPlayingUI();
    flashPause();
    B.fx.hearts(window.innerWidth / 2, window.innerHeight * 0.42, 18);
  });
  video.addEventListener("error", showFallback);

  B.on("birthday:pagechange", (event) => {
    if (event.detail.page !== 6) {
      if (!video.paused) video.pause();
      B.audio.duck(false);
    }
  });

  setSoundUI();
  setPlayingUI();
  updateTime();
  B.video = { play: playVideo, pause: () => video.pause(), element: video };
})();
