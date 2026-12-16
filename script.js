(function () {
  const gujDigits = ["૦", "૧", "૨", "૩", "૪", "૫", "૬", "૭", "૮", "૯"];
  function toGujaratiNum(val) {
    return String(val).replace(/\d/g, (d) => gujDigits[Number(d)]);
  }

  const getText = (id, fallback = "") => {
    const el = document.getElementById(id);
    return el ? el.textContent.trim() : fallback;
  };

  const setText = (id, value) => {
    const el = document.getElementById(id);
    if (el && value !== undefined) el.textContent = value;
  };

  const weddingDateISO =
    document.getElementById("countdown")?.dataset.weddingDate || "2025-12-12T11:30:00";
  const whatsappNumber =
    document.getElementById("rsvp")?.dataset.whatsapp || "918200404552";

  // 2. Background Wedding Song Player (Always On)
  const bgMusic = document.getElementById("bg-music");
  const unlockEvents = ["click", "touchstart", "pointerdown", "touchend", "keydown"];

  function removeAudioUnlockListeners() {
    unlockEvents.forEach((evt) => document.removeEventListener(evt, unlockAudio));
  }

  function startMusic() {
    if (!bgMusic) return;
    if (!bgMusic.paused) {
      removeAudioUnlockListeners();
      return;
    }
    bgMusic.muted = false;
    bgMusic.volume = 0.65;
    const playPromise = bgMusic.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(() => {
          removeAudioUnlockListeners();
        })
        .catch(() => {
          // Browser blocked autoplay until first interaction; listeners remain active silently
        });
    } else {
      removeAudioUnlockListeners();
    }
  }

  function unlockAudio() {
    startMusic();
  }

  unlockEvents.forEach((evt) => document.addEventListener(evt, unlockAudio, { passive: true }));
  if (bgMusic) {
    bgMusic.addEventListener("canplay", startMusic, { once: true });
  }
  startMusic();

  // 3. Intro Curtain Auto-Reveal (15 seconds)
  const introOverlay = document.getElementById("intro-overlay");
  const introTimerEl = document.getElementById("intro-timer");
  if (introOverlay) {
    document.body.classList.add("no-scroll");
    let remainingSecs = 5;
    let introOpened = false;

    const openIntro = () => {
      if (introOpened) return;
      introOpened = true;
      introOverlay.classList.add("opened");
      document.body.classList.remove("no-scroll");
      startMusic();
      setTimeout(() => {
        introOverlay.style.display = "none";
      }, 2900);
    };

    if (introTimerEl) {
      introTimerEl.textContent = toGujaratiNum(remainingSecs);
    }

    const introCountdown = setInterval(() => {
      remainingSecs--;
      if (introTimerEl && remainingSecs >= 0) {
        introTimerEl.textContent = toGujaratiNum(remainingSecs);
      }
      if (remainingSecs <= 0) {
        clearInterval(introCountdown);
        openIntro();
      }
    }, 1000);
  }

  // 4. Mobile Navigation
  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const navLinks = document.getElementById("nav-links");
  if (mobileMenuBtn && navLinks) {
    mobileMenuBtn.addEventListener("click", () => navLinks.classList.toggle("open"));
    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => navLinks.classList.remove("open"));
    });
  }

  // 5. Live Countdown Timer
  function updateCountdown() {
    const target = new Date(weddingDateISO).getTime();
    const diff = Math.max(0, target - Date.now());
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);
    const pad = (n) => String(n).padStart(2, "0");

    setText("cd-days", toGujaratiNum(pad(days)));
    setText("cd-hours", toGujaratiNum(pad(hours)));
    setText("cd-mins", toGujaratiNum(pad(mins)));
    setText("cd-secs", toGujaratiNum(pad(secs)));
  }

  // 6. Save the Date (.ics Calendar Download)
  const saveDateBtn = document.getElementById("save-date-btn");
  if (saveDateBtn) {
    saveDateBtn.addEventListener("click", () => {
      const dtStart = weddingDateISO.replace(/[-:]/g, "").slice(0, 15);
      const groom = getText("hero-groom", "ચિ. હર્ષદ");
      const bride = getText("hero-bride", "ચિ. વૈશાલી");
      const weddingAddr = getText("wedding-venue-addr").replace(/\s*\n\s*/g, ", ");
      const inviteMsg = getText("invite-message");
      const icsContent = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//PipaliyaParivar//RoyalWedding//GU",
        "BEGIN:VEVENT",
        `SUMMARY:શુભવિવાહ: ${groom} સંગ ${bride}`,
        `DTSTART:${dtStart}`,
        `LOCATION:${weddingAddr}`,
        `DESCRIPTION:${inviteMsg}`,
        "END:VEVENT",
        "END:VCALENDAR"
      ].join("\r\n");

      const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "pipaliya-parivar-wedding.ics";
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  // 7. Quick "OK" Return Message + RSVP Form
  const quickOkBtn = document.getElementById("quick-ok-btn");
  if (quickOkBtn) {
    quickOkBtn.addEventListener("click", () => {
      const groom = getText("hero-groom", "ચિ. હર્ષદ");
      const bride = getText("hero-bride", "ચિ. વૈશાલી");
      const msg = `॥ શ્રી ગણેશાય નમ: ॥\nOK 👍\n${groom} સંગ ${bride} નું ડિજિટલ આમંત્રણ મળ્યું છે. શુભ પ્રસંગે જરૂરથી પધારશું!`;
      window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(msg)}`, "_blank", "noopener,noreferrer");
    });
  }

  const rsvpForm = document.getElementById("rsvp-form");
  const rsvpSuccess = document.getElementById("rsvp-success");
  const rsvpResetBtn = document.getElementById("rsvp-reset-btn");
  const whatsappBtn = document.getElementById("whatsapp-rsvp-btn");

  if (rsvpForm) {
    rsvpForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("guest-name").value.trim();
      const count = document.getElementById("guest-count").value;
      const message = document.getElementById("guest-message").value.trim();
      const existing = JSON.parse(localStorage.getItem("wedding_rsvps") || "[]");
      existing.push({ name, count, message, submittedAt: new Date().toISOString() });
      localStorage.setItem("wedding_rsvps", JSON.stringify(existing));

      rsvpForm.classList.add("hidden");
      rsvpSuccess.classList.remove("hidden");
      setText("rsvp-success-text", `${name}, આપની (${count} વ્યક્તિ) ઉપસ્થિતિ સફળતાપૂર્વક નોંધાઈ ગઈ છે.`);
    });
  }

  if (rsvpResetBtn) {
    rsvpResetBtn.addEventListener("click", () => {
      rsvpForm.reset();
      rsvpSuccess.classList.add("hidden");
      rsvpForm.classList.remove("hidden");
    });
  }

  if (whatsappBtn) {
    whatsappBtn.addEventListener("click", () => {
      const name = document.getElementById("guest-name").value.trim();
      const count = document.getElementById("guest-count").value;
      const message = document.getElementById("guest-message").value.trim();
      if (!name) {
        alert("કૃપા કરીને પહેલા આપનું શુભ નામ લખો.");
        return;
      }
      const groom = getText("hero-groom", "ચિ. હર્ષદ");
      const bride = getText("hero-bride", "ચિ. વૈશાલી");
      const text = [
        `॥ શ્રી ગણેશાય નમ: ॥`,
        `*OK — ${groom} સંગ ${bride} ના શુભ લગ્ન*`,
        `• નામ: ${name}`,
        `• વ્યક્તિઓ: ${count}`,
        message ? `• શુભેચ્છા: ${message}` : ""
      ]
        .filter(Boolean)
        .join("\n");

      window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
    });
  }

  // 8. Scroll Reveal Observer
  function initScrollReveal() {
    const els = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    els.forEach((el) => observer.observe(el));
  }

  // 9. Champagne Gold Dust Particle Canvas
  function initGoldParticles() {
    const canvas = document.getElementById("gold-particles");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const particles = Array.from({ length: 50 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 2.2 + 0.7,
      vy: -(Math.random() * 0.45 + 0.15),
      vx: (Math.random() - 0.5) * 0.25,
      alpha: Math.random() * 0.55 + 0.2
    }));

    window.addEventListener("resize", () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    function animate() {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.r > 1.8
          ? `rgba(180, 132, 44, ${p.alpha})`
          : `rgba(38, 112, 82, ${p.alpha})`;
        ctx.fill();
      }
      requestAnimationFrame(animate);
    }
    animate();
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);
  initScrollReveal();
  initGoldParticles();
})();
