/* ============================================================
   main.js — shared heartbeat of the experience
   Loader, ambient sky, audio, particles, toast and small UI
   ============================================================ */
(function () {
  "use strict";

  const Birthday = (window.Birthday = window.Birthday || {});
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;

  Birthday.$ = $;
  Birthday.$$ = $$;
  Birthday.reducedMotion = reducedMotion;
  Birthday.emit = (name, detail = {}) => {
    document.dispatchEvent(new CustomEvent(name, { detail }));
  };
  Birthday.on = (name, handler) => document.addEventListener(name, handler);

  function safeStorage(storage, key, value) {
    try {
      if (value === undefined) return storage.getItem(key);
      if (value === null) storage.removeItem(key);
      else storage.setItem(key, value);
    } catch (error) {
      /* private mode or file:// — the experience still works */
    }
    return null;
  }
  Birthday.storage = { get: (key) => safeStorage(sessionStorage, key), set: (key, value) => safeStorage(sessionStorage, key, value), clear: () => safeStorage(sessionStorage, null, null) };
  Birthday.pref = { get: (key) => safeStorage(localStorage, key), set: (key, value) => safeStorage(localStorage, key, value) };

  /* ------------------------------------------------------------
     TOAST
  ------------------------------------------------------------ */
  const toastEl = $("#toast");
  let toastTimer = 0;
  Birthday.toast = function (message, duration = 2800) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastEl.classList.remove("is-visible"), duration);
  };

  /* ------------------------------------------------------------
     AUDIO — music + tiny sound design, all local
  ------------------------------------------------------------ */
  const audio = {
    music: null,
    muted: Birthday.pref.get("bday-muted") === "true",
    started: false,
    pool: [],
    poolIndex: 0,
    web: null,
    ducked: false,
    targetVolume: 0.34,

    init() {
      this.music = $("#bg-music");
      const clickSrc = $("#click-sound");
      if (clickSrc) {
        for (let i = 0; i < 3; i += 1) {
          const sound = new Audio(clickSrc.currentSrc || clickSrc.src);
          sound.preload = "auto";
          sound.volume = 0.38;
          this.pool.push(sound);
        }
      }
      if (this.music) {
        this.music.volume = 0;
        this.music.muted = this.muted;
      }
      this.updateUI();

      const firstGesture = () => {
        if (!this.muted) this.start();
      };
      document.addEventListener("pointerdown", firstGesture, { once: true, capture: true });
      document.addEventListener("keydown", firstGesture, { once: true, capture: true });
      const toggle = $("#music-btn");
      if (toggle) toggle.addEventListener("click", () => this.toggle());
    },

    ensureContext() {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      if (!this.web) this.web = new Ctx();
      if (this.web.state === "suspended") this.web.resume().catch(() => {});
      return this.web;
    },

    start() {
      if (!this.music || this.muted) {
        this.updateUI();
        return;
      }
      const play = this.music.play();
      this.started = true;
      if (play && typeof play.then === "function") {
        play
          .then(() => {
            this.fadeTo(this.ducked ? 0.1 : this.targetVolume);
            this.updateUI();
            Birthday.emit("birthday:audiostate", { muted: this.muted, playing: true });
          })
          .catch(() => {
            this.started = false;
            this.updateUI();
          });
      }
    },

    fadeTo(target) {
      if (!this.music) return;
      const startVolume = this.music.volume;
      const startedAt = performance.now();
      const duration = 1500;
      const tick = (now) => {
        const progress = Math.min(1, Math.max(0, (now - startedAt) / duration));
        const volume = startVolume + (target - startVolume) * progress;
        this.music.volume = Math.min(1, Math.max(0, volume));
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    },

    toggle() {
      if (this.muted) {
        this.muted = false;
        Birthday.pref.set("bday-muted", "false");
        if (this.music) this.music.muted = false;
        this.start();
      } else if (this.music && !this.music.paused) {
        this.muted = true;
        Birthday.pref.set("bday-muted", "true");
        if (this.music) this.music.muted = true;
      } else {
        this.muted = false;
        Birthday.pref.set("bday-muted", "false");
        if (this.music) this.music.muted = false;
        this.start();
      }
      this.updateUI();
      Birthday.toast(this.muted ? "Music off — just the quiet and my heart 💙" : "Music on. This one is yours 🎵");
      Birthday.emit("birthday:audiostate", { muted: this.muted, playing: !this.muted });
    },

    unmute() {
      if (!this.muted) {
        this.start();
        return;
      }
      this.muted = false;
      Birthday.pref.set("bday-muted", "false");
      if (this.music) this.music.muted = false;
      this.start();
      this.updateUI();
      Birthday.emit("birthday:audiostate", { muted: false, playing: true });
    },

    updateUI() {
      const button = $("#music-btn");
      if (!button) return;
      const playing = !!(this.music && !this.music.paused && !this.muted);
      button.classList.toggle("is-muted", this.muted);
      button.classList.toggle("is-paused", !playing && !this.muted);
      button.setAttribute("aria-label", this.muted ? "Play background music" : "Mute background music");
      button.title = this.muted ? "Play background music" : "Mute background music";
    },

    click() {
      if (this.muted || !this.pool.length) return;
      const sound = this.pool[this.poolIndex++ % this.pool.length];
      try {
        sound.currentTime = 0;
        const result = sound.play();
        if (result && result.catch) result.catch(() => {});
      } catch (error) {
        /* silent */
      }
    },

    tone(frequency, start, duration, options = {}) {
      if (this.muted) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      oscillator.type = options.type || "sine";
      oscillator.frequency.setValueAtTime(frequency, start);
      if (options.endFrequency) oscillator.frequency.exponentialRampToValueAtTime(options.endFrequency, start + duration);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(options.volume || 0.06, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      oscillator.connect(gain);
      gain.connect(ctx.destination);
      oscillator.start(start);
      oscillator.stop(start + duration + 0.02);
    },

    correct() {
      if (this.muted) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) => {
        this.tone(frequency, now + index * 0.075, 0.26, { type: "sine", volume: 0.055 });
      });
    },

    wrong() {
      if (this.muted) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      this.tone(392, now, 0.19, { type: "triangle", endFrequency: 330, volume: 0.045 });
      this.tone(311.13, now + 0.17, 0.24, { type: "triangle", endFrequency: 246.94, volume: 0.04 });
    },

    pop() {
      if (this.muted) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      this.tone(880, ctx.currentTime, 0.12, { type: "sine", endFrequency: 1320, volume: 0.035 });
    },

    blow() {
      if (this.muted) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const duration = 0.9;
      const buffer = ctx.createBuffer(1, ctx.sampleRate * duration, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i += 1) {
        const envelope = Math.pow(1 - i / data.length, 2.4);
        data[i] = (Math.random() * 2 - 1) * envelope;
      }
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1300, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(280, ctx.currentTime + duration);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.16, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      source.start();
    },

    duck(on) {
      this.ducked = on;
      if (this.music && !this.music.paused) this.fadeTo(on ? 0.1 : this.targetVolume);
    },
  };

  audio.init();
  Birthday.audio = audio;

  /* ------------------------------------------------------------
     RIPPLE + GLOBAL CLICK SOUND
  ------------------------------------------------------------ */
  document.addEventListener("click", (event) => {
    const button = event.target.closest(".btn");
    if (button && !button.disabled) {
      const rect = button.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 2;
      const ripple = document.createElement("span");
      ripple.className = "btn__ripple";
      ripple.style.width = `${size}px`;
      ripple.style.height = `${size}px`;
      ripple.style.left = `${event.clientX - rect.left}px`;
      ripple.style.top = `${event.clientY - rect.top}px`;
      button.appendChild(ripple);
      window.setTimeout(() => ripple.remove(), 700);
    }

    const clickable = event.target.closest(
      ".btn, .pick-btn, .quiz-option, .polaroid, .progress-dot, .music-btn, .day-actions button, .video-control, .video-bigplay, .video-timeline, .lightbox__nav, .lightbox__close, .skip-type"
    );
    if (clickable) audio.click();
  });

  /* ------------------------------------------------------------
     LOADER
  ------------------------------------------------------------ */
  function initLoader() {
    const loader = $("#loader");
    const bar = $("#loader-progress");
    if (!loader) return;
    document.body.classList.add("loading");
    const started = performance.now();
    let finished = false;
    const steps = [
      [120, 16],
      [520, 38],
      [980, 63],
      [1550, 82],
    ];
    steps.forEach(([delay, width]) => {
      window.setTimeout(() => {
        if (bar) bar.style.width = `${width}%`;
      }, delay);
    });

    const finish = () => {
      if (finished) return;
      finished = true;
      if (bar) bar.style.width = "100%";
      const elapsed = performance.now() - started;
      const wait = Math.max(420, 1750 - elapsed);
      window.setTimeout(() => {
        loader.classList.add("is-done");
        document.body.classList.remove("loading");
        window.setTimeout(() => loader.remove(), 1100);
      }, wait);
    };

    if (document.readyState === "complete") window.setTimeout(finish, 500);
    else window.addEventListener("load", () => window.setTimeout(finish, 420), { once: true });
    window.setTimeout(finish, 3600);
  }
  initLoader();

  /* ------------------------------------------------------------
     AMBIENT SKY
  ------------------------------------------------------------ */
  function initAmbient() {
    const starField = $("#ambient-stars");
    const heartField = $("#ambient-hearts");
    if (starField) {
      const count = window.innerWidth < 640 ? 18 : 30;
      for (let i = 0; i < count; i += 1) {
        const star = document.createElement("i");
        const size = (Math.random() * 9 + 5).toFixed(1);
        star.style.left = `${(Math.random() * 100).toFixed(2)}%`;
        star.style.top = `${(Math.random() * 78).toFixed(2)}%`;
        star.style.width = `${size}px`;
        star.style.height = `${size}px`;
        star.style.setProperty("--dur", `${(Math.random() * 4 + 3).toFixed(2)}s`);
        star.style.setProperty("--delay", `${(-Math.random() * 6).toFixed(2)}s`);
        starField.appendChild(star);
      }
    }
    if (heartField) {
      const count = window.innerWidth < 640 ? 7 : 11;
      for (let i = 0; i < count; i += 1) {
        const heart = document.createElement("i");
        heart.textContent = "♥";
        heart.style.left = `${(Math.random() * 96 + 2).toFixed(2)}%`;
        heart.style.fontSize = `${(Math.random() * 12 + 10).toFixed(1)}px`;
        heart.style.setProperty("--dur", `${(Math.random() * 14 + 19).toFixed(1)}s`);
        heart.style.setProperty("--delay", `${(-Math.random() * 25).toFixed(1)}s`);
        heart.style.setProperty("--sway", `${(Math.random() * 90 - 45).toFixed(0)}px`);
        heartField.appendChild(heart);
      }
    }
  }
  initAmbient();

  /* ------------------------------------------------------------
     TODAY'S LITTLE CALENDAR
  ------------------------------------------------------------ */
  function initCalendar() {
    const days = $("#calendar-days");
    if (!days) return;
    const monthNames = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const today = now.getDate();
    const firstDay = new Date(year, month, 1).getDay();
    const total = new Date(year, month + 1, 0).getDate();
    const monthEl = $("#calendar-month");
    const yearEl = $("#calendar-year");
    if (monthEl) monthEl.textContent = monthNames[month];
    if (yearEl) yearEl.textContent = year;
    days.innerHTML = "";
    for (let i = 0; i < firstDay; i += 1) {
      days.appendChild(document.createElement("span"));
    }
    for (let day = 1; day <= total; day += 1) {
      const cell = document.createElement("span");
      cell.textContent = day;
      if (day === today) cell.classList.add("is-today");
      days.appendChild(cell);
    }
  }
  initCalendar();

  /* ------------------------------------------------------------
     CANVAS EFFECTS — cursor sparkles, hearts, confetti, fireworks
  ------------------------------------------------------------ */
  const fx = (() => {
    const canvas = $("#fx-canvas");
    const ctx = canvas ? canvas.getContext("2d") : null;
    const particles = [];
    let raf = 0;
    let lastTime = 0;
    let dpr = 1;
    let fireworkTimer = 0;
    let fireworkHeart = false;
    const colors = ["#5B9BD5", "#87CEEB", "#A7D8F0", "#D6EEFF", "#B8A8FF", "#FFFFFF"];
    const heartCache = new Map();

    function resize() {
      if (!canvas) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function ensureLoop() {
      if (!ctx || raf) return;
      lastTime = performance.now();
      raf = requestAnimationFrame(tick);
    }

    function heartPath(size) {
      const key = Math.round(size);
      if (heartCache.has(key)) return heartCache.get(key);
      const path = new Path2D();
      const s = size / 16;
      path.moveTo(0, 5 * s);
      path.bezierCurveTo(0, 1 * s, -8 * s, -2 * s, -8 * s, -7 * s);
      path.bezierCurveTo(-8 * s, -12 * s, -2 * s, -14 * s, 0, -9 * s);
      path.bezierCurveTo(2 * s, -14 * s, 8 * s, -12 * s, 8 * s, -7 * s);
      path.bezierCurveTo(8 * s, -2 * s, 0, 1 * s, 0, 5 * s);
      path.closePath();
      heartCache.set(key, path);
      return path;
    }

    function starPath(size) {
      const path = new Path2D();
      const s = size;
      path.moveTo(0, -s);
      path.quadraticCurveTo(s * 0.18, -s * 0.18, s, 0);
      path.quadraticCurveTo(s * 0.18, s * 0.18, 0, s);
      path.quadraticCurveTo(-s * 0.18, s * 0.18, -s, 0);
      path.quadraticCurveTo(-s * 0.18, -s * 0.18, 0, -s);
      path.closePath();
      return path;
    }

    function add(particle) {
      if (particles.length > 520) particles.shift();
      particles.push(particle);
      ensureLoop();
    }

    function randomColor() {
      return colors[Math.floor(Math.random() * colors.length)];
    }

    function confetti() {
      if (!canvas) return;
      const width = window.innerWidth;
      const count = window.innerWidth < 640 ? 100 : 170;
      for (let i = 0; i < count; i += 1) {
        const heart = Math.random() < 0.24;
        add({
          type: heart ? "heart" : "rect",
          x: Math.random() * width,
          y: -20 - Math.random() * 140,
          vx: (Math.random() - 0.5) * 130,
          vy: 110 + Math.random() * 190,
          gravity: 80,
          drag: 0.995,
          size: heart ? 8 + Math.random() * 10 : 5 + Math.random() * 8,
          rot: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 7,
          color: randomColor(),
          life: 4.4 + Math.random() * 2.6,
          maxLife: 7,
          shape: heart ? "heart" : Math.random() < 0.2 ? "star" : "rect",
        });
      }
      for (let i = 0; i < (window.innerWidth < 640 ? 16 : 26); i += 1) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 100 + Math.random() * 250;
        add({
          type: "heart",
          x: width / 2,
          y: window.innerHeight * 0.44,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 80,
          gravity: 150,
          drag: 0.985,
          size: 7 + Math.random() * 12,
          rot: (Math.random() - 0.5) * 0.8,
          vr: (Math.random() - 0.5) * 2,
          color: randomColor(),
          life: 1.8 + Math.random() * 1.4,
          maxLife: 3.2,
          shape: "heart",
        });
      }
    }

    function hearts(x, y, count = 18) {
      for (let i = 0; i < count; i += 1) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.4;
        const speed = 60 + Math.random() * 180;
        add({
          type: "heart",
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          gravity: 130,
          drag: 0.985,
          size: 6 + Math.random() * 11,
          rot: (Math.random() - 0.5) * 0.9,
          vr: (Math.random() - 0.5) * 3,
          color: randomColor(),
          life: 1.5 + Math.random() * 1.2,
          maxLife: 2.7,
          shape: "heart",
        });
      }
    }

    function sparkle(x, y) {
      add({
        type: "sparkle",
        x: x + (Math.random() - 0.5) * 8,
        y: y + (Math.random() - 0.5) * 8,
        vx: (Math.random() - 0.5) * 20,
        vy: -16 - Math.random() * 22,
        gravity: 0,
        drag: 0.96,
        size: 2 + Math.random() * 4,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 2,
        color: Math.random() < 0.3 ? "#B8A8FF" : "#FFFFFF",
        life: 0.45 + Math.random() * 0.45,
        maxLife: 0.9,
        shape: "star",
      });
    }

    function fireworkExplosion(x, y, heartShape) {
      const count = window.innerWidth < 640 ? 42 : 68;
      const baseColor = randomColor();
      for (let i = 0; i < count; i += 1) {
        let angle;
        let speed;
        if (heartShape) {
          const t = (Math.PI * 2 * i) / count;
          const hx = 16 * Math.pow(Math.sin(t), 3);
          const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
          angle = Math.atan2(hy, hx);
          speed = 95;
        } else {
          angle = Math.random() * Math.PI * 2;
          speed = 50 + Math.random() * 260;
        }
        add({
          type: "firework",
          x,
          y,
          px: x,
          py: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          gravity: 55,
          drag: 0.982,
          size: 1.2 + Math.random() * 2,
          rot: 0,
          vr: 0,
          color: Math.random() < 0.35 ? "#FFFFFF" : Math.random() < 0.5 ? baseColor : randomColor(),
          life: 1.3 + Math.random() * 1.1,
          maxLife: 2.4,
          shape: "spark",
        });
      }
      for (let i = 0; i < 12; i += 1) {
        add({
          type: "firework",
          x,
          y,
          px: x,
          py: y,
          vx: (Math.random() - 0.5) * 60,
          vy: (Math.random() - 0.5) * 60,
          gravity: 0,
          drag: 0.94,
          size: 2 + Math.random() * 2.4,
          rot: 0,
          vr: 0,
          color: "#D6EEFF",
          life: 0.5 + Math.random() * 0.5,
          maxLife: 1,
          shape: "spark",
        });
      }
    }

    function startFireworks() {
      if (fireworkTimer || reducedMotion) return;
      const launch = () => {
        const x = window.innerWidth * (0.12 + Math.random() * 0.76);
        const y = window.innerHeight * (0.14 + Math.random() * 0.42);
        fireworkHeart = !fireworkHeart;
        fireworkExplosion(x, y, fireworkHeart);
      };
      launch();
      fireworkTimer = window.setInterval(launch, 760);
    }

    function stopFireworks() {
      clearInterval(fireworkTimer);
      fireworkTimer = 0;
    }

    function tick(now) {
      const delta = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      if (!ctx) return;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.life -= delta;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        p.px = p.x;
        p.py = p.y;
        p.vy += p.gravity * delta;
        p.vx *= p.drag;
        p.vy *= p.drag;
        p.x += p.vx * delta;
        p.y += p.vy * delta;
        p.rot += p.vr * delta;
        const alpha = Math.max(0, Math.min(1, p.life / Math.min(0.9, p.maxLife)));
        ctx.globalAlpha = alpha;
        if (p.type === "firework") {
          ctx.strokeStyle = p.color;
          ctx.lineWidth = p.size;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(p.px, p.py);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
          ctx.fillStyle = "#FFFFFF";
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.7, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === "heart") {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fill(heartPath(p.size * 1.8));
          ctx.restore();
        } else if (p.shape === "star") {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fill(starPath(p.size));
          ctx.restore();
        } else {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
          ctx.restore();
        }
      }
      ctx.globalAlpha = 1;
      if (particles.length) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = 0;
      }
    }

    if (canvas) {
      resize();
      window.addEventListener("resize", resize, { passive: true });
      if (finePointer && !reducedMotion) {
        let lastSparkle = 0;
        window.addEventListener(
          "mousemove",
          (event) => {
            const now = performance.now();
            if (now - lastSparkle < 55) return;
            lastSparkle = now;
            sparkle(event.clientX, event.clientY);
          },
          { passive: true }
        );
      }
    }

    return { confetti, hearts, sparkle, startFireworks, stopFireworks };
  })();

  Birthday.fx = fx;

  /* ------------------------------------------------------------
     SMALL HELPERS
  ------------------------------------------------------------ */
  Birthday.formatTime = function (seconds) {
    if (!Number.isFinite(seconds)) return "0:00";
    const minutes = Math.floor(seconds / 60);
    const rest = Math.floor(seconds % 60)
      .toString()
      .padStart(2, "0");
    return `${minutes}:${rest}`;
  };
})();
