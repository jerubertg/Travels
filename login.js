(() => {
  const scene = document.getElementById("scene");
  const carRig = document.getElementById("carRig");
  const carDoor = document.getElementById("carDoor");
  const doorHandle = document.getElementById("doorHandle");
  const closeDoorBtn = document.getElementById("closeDoorBtn");
  const openCtaBtn = document.getElementById("openCtaBtn");
  const bottomCta = document.getElementById("bottomCta");
  const loginForm = document.getElementById("loginForm");
  const userIdInput = document.getElementById("userId");
  const passwordInput = document.getElementById("password");
  const togglePw = document.getElementById("togglePw");
  const demoFillBtn = document.getElementById("demoFillBtn");
  const formError = document.getElementById("formError");
  const stageHeadline = document.getElementById("stageHeadline");
  const stageSubline = document.getElementById("stageSubline");
  const launchOverlay = document.getElementById("launchOverlay");
  const welcomeText = document.getElementById("welcomeText");
  const soundToggle = document.getElementById("soundToggle");
  const canvas = document.getElementById("dustCanvas");
  const ctx = canvas.getContext("2d");

  let soundEnabled = true;
  let isLaunching = false;
  let particles = [];
  let speedLines = [];
  let rafId = null;

  // Populate starry night sky
  const starsWrap = document.getElementById("stars");
  for (let i = 0; i < 65; i++) {
    const s = document.createElement("span");
    s.className = "star";
    s.style.left = `${Math.random() * 100}%`;
    s.style.top = `${Math.random() * 92}%`;
    s.style.animationDelay = `${Math.random() * 3}s`;
    s.style.opacity = `${0.3 + Math.random() * 0.7}`;
    starsWrap.appendChild(s);
  }

  // Resize canvas
  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  // Sound toggle
  soundToggle.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    soundToggle.textContent = soundEnabled ? "🔊 Sound On" : "🔇 Sound Off";
  });

  // Subtle Web Audio API engine & door synth
  function playTone(type) {
    if (!soundEnabled) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    try {
      const audio = new AudioCtx();
      const now = audio.currentTime;
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.connect(gain);
      gain.connect(audio.destination);

      if (type === "door") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.exponentialRampToValueAtTime(75, now + 0.14);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc.start(now);
        osc.stop(now + 0.18);
      } else if (type === "rev") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(68, now);
        osc.frequency.exponentialRampToValueAtTime(210, now + 0.55);
        osc.frequency.exponentialRampToValueAtTime(110, now + 1.15);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.linearRampToValueAtTime(0.14, now + 0.45);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.25);
        osc.start(now);
        osc.stop(now + 1.3);
      }
    } catch (_) {
      // Audio blocked by browser autoplay policy
    }
  }

  function setDoorState(open) {
    if (isLaunching) return;
    carRig.classList.toggle("door-open", open);
    carDoor.setAttribute("aria-expanded", String(open));
    bottomCta.classList.toggle("hidden", open);
    if (open) {
      stageHeadline.textContent = "Welcome Inside — Enter Your Credentials";
      stageSubline.textContent = "Sign in to slam the door and launch from right to left!";
      playTone("door");
      setTimeout(() => userIdInput.focus(), 420);
    } else {
      stageHeadline.textContent = "Click the Car Door to Unlock & Sign In";
      stageSubline.textContent = "Open the 3D cabin door, enter your credentials, and launch across the highway.";
      formError.textContent = "";
      playTone("door");
    }
  }

  carDoor.addEventListener("click", () => {
    const isOpen = carRig.classList.contains("door-open");
    setDoorState(!isOpen);
  });

  carDoor.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setDoorState(!carRig.classList.contains("door-open"));
    }
  });

  doorHandle.addEventListener("click", (e) => {
    e.stopPropagation();
    setDoorState(!carRig.classList.contains("door-open"));
  });

  closeDoorBtn.addEventListener("click", () => setDoorState(false));
  openCtaBtn.addEventListener("click", () => setDoorState(true));

  togglePw.addEventListener("click", () => {
    const show = passwordInput.type === "password";
    passwordInput.type = show ? "text" : "password";
    togglePw.textContent = show ? "🙈" : "👁";
  });

  demoFillBtn.addEventListener("click", () => {
    userIdInput.value = "velox.rider@travels.in";
    passwordInput.value = "RoadTrip@2026";
    formError.textContent = "";
  });

  // Dust Cloud & Speed Line Particle Engine
  function spawnDustBurst(originX, originY, count = 24) {
    for (let i = 0; i < count; i++) {
      const isPebble = Math.random() < 0.22;
      particles.push({
        x: originX + (Math.random() - 0.5) * 44,
        y: originY + (Math.random() - 0.5) * 20,
        vx: 2.5 + Math.random() * 8.5, // trails to the RIGHT behind left-moving car
        vy: -1.4 - Math.random() * 4.8,
        radius: isPebble ? 2 + Math.random() * 3.5 : 14 + Math.random() * 36,
        alpha: isPebble ? 0.85 : 0.42 + Math.random() * 0.26,
        decay: isPebble ? 0.022 : 0.0085 + Math.random() * 0.007,
        grow: isPebble ? 0 : 0.7 + Math.random() * 1.15,
        color: isPebble
          ? "rgba(92, 62, 42, "
          : Math.random() > 0.45
          ? "rgba(218, 166, 114, "
          : "rgba(186, 128, 86, ",
      });
    }
  }

  function spawnSpeedLines() {
    for (let i = 0; i < 4; i++) {
      speedLines.push({
        x: -120 - Math.random() * 160,
        y: window.innerHeight * (0.28 + Math.random() * 0.62),
        len: 90 + Math.random() * 160,
        speed: 24 + Math.random() * 20,
        alpha: 0.2 + Math.random() * 0.35,
      });
    }
  }

  function renderDust() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw billowing dust clouds
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.04;
      p.radius += p.grow;
      p.alpha -= p.decay;
      if (p.alpha <= 0) {
        particles.splice(i, 1);
        continue;
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = `${p.color}${p.alpha.toFixed(3)})`;
      ctx.fill();
    }

    // Draw motion speed lines moving left-to-right relative to camera
    for (let i = speedLines.length - 1; i >= 0; i--) {
      const l = speedLines[i];
      l.x += l.speed;
      if (l.x > canvas.width + 200) {
        speedLines.splice(i, 1);
        continue;
      }
      ctx.beginPath();
      ctx.moveTo(l.x, l.y);
      ctx.lineTo(l.x + l.len, l.y);
      ctx.strokeStyle = `rgba(255, 232, 195, ${l.alpha})`;
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    if (particles.length > 0 || speedLines.length > 0 || isLaunching) {
      rafId = requestAnimationFrame(renderDust);
    } else {
      rafId = null;
    }
  }

  // Handle Login Submission -> Close Door -> Launch Right-to-Left with Dust
  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (isLaunching) return;

    const uid = userIdInput.value.trim();
    const pw = passwordInput.value.trim();
    if (!uid || !pw) {
      formError.textContent = "Please enter both User ID and password (or click Demo Fill).";
      return;
    }

    isLaunching = true;
    formError.textContent = "";

    // Save mock session for main portal badge
    const displayName = uid.split("@")[0].replace(/[._-]/g, " ");
    localStorage.setItem(
      "velox_user",
      JSON.stringify({ id: uid, name: displayName || "Traveler", loginAt: Date.now() })
    );

    // 1. Slam door shut & bright headlights
    carRig.classList.remove("door-open");
    carRig.classList.add("headlights-high");
    stageHeadline.textContent = "Ignition Engaged — Full Throttle!";
    stageSubline.textContent = "Hold tight! Kicking up dust across the highway…";
    playTone("door");

    setTimeout(() => {
      scene.classList.add("shake", "driving");
      playTone("rev");
      carRig.classList.add("launching");

      // Spawn continuous dust plume behind rear tire as car flies RIGHT → LEFT
      if (!rafId) rafId = requestAnimationFrame(renderDust);
      const startTime = performance.now();
      const emitter = setInterval(() => {
        const rect = carRig.getBoundingClientRect();
        const rearX = rect.right - 76;
        const wheelY = rect.bottom - 14;
        spawnDustBurst(rearX, wheelY, 16);
        spawnDustBurst(rect.left + 84, wheelY, 8);
        spawnSpeedLines();

        if (performance.now() - startTime > 1250) {
          clearInterval(emitter);
        }
      }, 45);

      // Show welcome overlay & redirect to main website
      setTimeout(() => {
        welcomeText.textContent = `Welcome aboard, ${displayName}!`;
        launchOverlay.classList.add("active");
      }, 1050);

      setTimeout(() => {
        window.location.href = "index.html";
      }, 2150);
    }, 460);
  });
})();
