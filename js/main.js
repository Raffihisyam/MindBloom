/* =========================================================
   MindBloom — interactive scripts
   ========================================================= */
(() => {
  "use strict";

  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];

  // Safe localStorage helpers (may be blocked in private mode)
  const store = {
    get(key, fallback) {
      try { const v = localStorage.getItem(key); return v === null ? fallback : JSON.parse(v); }
      catch { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ }
    },
  };

  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove("show"), 2600);
  }

  /* ---------------- Theme ---------------- */
  const themeBtn = $("#themeBtn");
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    themeBtn.textContent = theme === "dark" ? "☀️" : "🌙";
  }
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(store.get("mb-theme", prefersDark ? "dark" : "light"));
  themeBtn.addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
    store.set("mb-theme", next);
  });

  /* ---------------- Navbar ---------------- */
  const navbar = $("#navbar");
  const navLinks = $("#navLinks");
  const toTop = $("#toTop");
  $("#navToggle").addEventListener("click", () => navLinks.classList.toggle("open"));
  $$("a", navLinks).forEach((a) => a.addEventListener("click", () => navLinks.classList.remove("open")));
  toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  const sections = $$("section[id]");
  window.addEventListener("scroll", () => {
    const y = window.scrollY;
    navbar.classList.toggle("scrolled", y > 30);
    toTop.classList.toggle("show", y > 600);
    let current = "";
    sections.forEach((s) => { if (y >= s.offsetTop - 120) current = s.id; });
    $$("a", navLinks).forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + current));
  }, { passive: true });

  /* ---------------- Scroll reveal + counters ---------------- */
  function animateCounter(el) {
    const target = +el.dataset.target;
    const duration = 1600;
    const start = performance.now();
    const step = (now) => {
      const p = Math.min((now - start) / duration, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("visible");
      const num = $(".num", e.target);
      if (num) animateCounter(num);
      observer.unobserve(e.target);
    });
  }, { threshold: 0.15 });
  $$(".reveal").forEach((el) => observer.observe(el));

  /* ---------------- Affirmations ---------------- */
  const quotes = [
    "“You don't have to control your thoughts. You just have to stop letting them control you.”",
    "“It's okay not to be okay — as long as you don't give up.”",
    "“Rest is not a reward. It is a need.”",
    "“Small steps every day still move you forward.”",
    "“Your feelings are valid, and you deserve support.”",
    "“Talking about it is the first step to feeling better.”",
    "“Be as kind to yourself as you are to your best friend.”",
    "“Healing is not linear, and that's perfectly fine.”",
  ];
  let quoteIdx = 0;
  $("#newQuote").addEventListener("click", () => {
    const q = $("#quote");
    q.style.opacity = 0;
    setTimeout(() => {
      quoteIdx = (quoteIdx + 1) % quotes.length;
      q.textContent = quotes[quoteIdx];
      q.style.opacity = 1;
    }, 300);
  });

  /* ---------------- Tabs ---------------- */
  $$(".tab-btn").forEach((btn) => btn.addEventListener("click", () => {
    $$(".tab-btn").forEach((b) => b.classList.remove("active"));
    $$(".tab-panel").forEach((p) => p.classList.remove("active"));
    btn.classList.add("active");
    $("#" + btn.dataset.tab).classList.add("active");
  }));

  /* ---------------- Flip cards ---------------- */
  $$(".flip-card").forEach((c) => c.addEventListener("click", () => c.classList.toggle("flipped")));

  /* ---------------- Warning signs ---------------- */
  const signsFeedback = $("#signsFeedback");
  $$(".sign").forEach((s) => s.addEventListener("click", () => {
    s.classList.toggle("selected");
    const n = $$(".sign.selected").length;
    signsFeedback.className = "signs-feedback reveal visible";
    if (n === 0) {
      signsFeedback.textContent = "Select the signs that apply to you.";
    } else if (n <= 2) {
      signsFeedback.classList.add("level-1");
      signsFeedback.textContent = `You selected ${n} sign${n > 1 ? "s" : ""}. This is common during stressful times — keep an eye on it and practise self-care.`;
    } else if (n <= 5) {
      signsFeedback.classList.add("level-2");
      signsFeedback.textContent = `You selected ${n} signs. If they last more than two weeks, consider talking to someone you trust or a counsellor.`;
    } else {
      signsFeedback.classList.add("level-3");
      signsFeedback.textContent = `You selected ${n} signs. Please don't face this alone — reaching out to a mental health professional is a strong, wise step.`;
    }
  }));

  /* ---------------- Self-check quiz ---------------- */
  const questions = [
    "Feeling down, sad, or hopeless",
    "Having little interest or pleasure in doing things",
    "Feeling nervous, anxious, or on edge",
    "Not being able to stop or control worrying",
    "Trouble falling asleep, staying asleep, or sleeping too much",
    "Feeling tired or having little energy",
    "Trouble concentrating on studies, reading, or work",
    "Feeling lonely or disconnected from other people",
  ];
  const options = ["Not at all", "Several days", "More than half the days", "Nearly every day"];
  const answers = new Array(questions.length).fill(null);
  let qIndex = 0;

  function renderQuestion() {
    $("#qCount").textContent = `Question ${qIndex + 1} of ${questions.length}`;
    $("#progressBar").style.width = `${(qIndex / questions.length) * 100}%`;
    const qText = $("#qText");
    qText.textContent = questions[qIndex];
    qText.style.animation = "none"; void qText.offsetWidth; qText.style.animation = "";
    const box = $("#qOptions");
    box.innerHTML = "";
    options.forEach((label, score) => {
      const b = document.createElement("button");
      b.className = "q-option" + (answers[qIndex] === score ? " chosen" : "");
      b.textContent = label;
      b.addEventListener("click", () => {
        answers[qIndex] = score;
        b.classList.add("chosen");
        setTimeout(() => {
          if (qIndex < questions.length - 1) { qIndex++; renderQuestion(); }
          else showResult();
        }, 250);
      });
      box.appendChild(b);
    });
    $("#prevQ").style.visibility = qIndex === 0 ? "hidden" : "visible";
  }

  function showResult() {
    const total = answers.reduce((a, b) => a + b, 0);
    const max = questions.length * 3;
    let title, text, tips;
    if (total <= 6) {
      title = "🌿 You seem to be doing well";
      text = "Your answers suggest low stress levels right now. Keep up the healthy habits that protect your mind.";
      tips = ["Keep a regular sleep schedule", "Stay active and connected with friends", "Check in with yourself again in a few weeks"];
    } else if (total <= 12) {
      title = "🌤️ Some mild strain";
      text = "You're experiencing some stress. This is common, and small changes can make a big difference.";
      tips = ["Try the breathing exercise in the Relax Zone daily", "Limit screen time before bed", "Share how you feel with someone you trust"];
    } else if (total <= 18) {
      title = "🌧️ Moderate distress";
      text = "Your answers suggest you're going through a hard time. It would help to talk to someone about it.";
      tips = ["Reach out to a friend, family member or campus counsellor", "Use the Mood Journal to track how you feel", "Reduce workload where possible and rest"];
    } else {
      title = "⛈️ High distress — please reach out";
      text = "You're carrying a lot right now. You deserve support — please contact a mental health professional or a helpline soon.";
      tips = ["Contact SEJIWA 119 ext. 8 or a counsellor", "Tell someone you trust how you're feeling today", "If you're in danger, call 112 immediately"];
    }
    $("#quiz").classList.add("hidden");
    const r = $("#quizResult");
    r.classList.remove("hidden");
    $("#resultTitle").textContent = title;
    $("#resultText").textContent = `Score: ${total} / ${max}. ${text}`;
    const ul = $("#resultTips");
    ul.innerHTML = "";
    tips.forEach((t) => { const li = document.createElement("li"); li.textContent = t; ul.appendChild(li); });
    const fill = $("#resultFill");
    fill.style.left = "0%";
    requestAnimationFrame(() => requestAnimationFrame(() => { fill.style.left = `${(total / max) * 100}%`; }));
    r.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  $("#prevQ").addEventListener("click", () => { if (qIndex > 0) { qIndex--; renderQuestion(); } });
  $("#retakeQuiz").addEventListener("click", () => {
    answers.fill(null); qIndex = 0;
    $("#quizResult").classList.add("hidden");
    $("#quiz").classList.remove("hidden");
    renderQuestion();
  });
  renderQuestion();

  /* ---------------- Audio engine (Web Audio, no files needed) ---------------- */
  let ctx = null, master = null;
  // Creates/unlocks the AudioContext. Must be called from a user gesture (click/tap).
  function audio() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) throw new Error("Your browser does not support Web Audio.");
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.9;
      master.connect(ctx.destination);
      // Play one silent sample — unlocks audio on iOS/Safari
      const silent = ctx.createBufferSource();
      silent.buffer = ctx.createBuffer(1, 1, 22050);
      silent.connect(ctx.destination);
      silent.start(0);
    }
    if (ctx.state !== "running") ctx.resume().catch(() => {});
    return ctx;
  }
  // Unlock audio on the very first interaction anywhere on the page
  const unlock = () => { try { audio(); } catch { /* ignore */ } };
  ["pointerdown", "keydown", "touchend"].forEach((ev) => document.addEventListener(ev, unlock, { once: true, capture: true }));

  function noiseBuffer(type) {
    const len = ctx.sampleRate * 3;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (type === "brown") { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
      else d[i] = w;
    }
    return buf;
  }

  function loopNoise(type) {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer(type);
    src.loop = true;
    return src;
  }

  // Short plucked/sine tone used by chimes, birds, pad and bubble pops
  function tone(dest, freq, { type = "sine", attack = 0.01, decay = 1.5, peak = 0.3, slideTo = null, when = 0 } = {}) {
    const t = ctx.currentTime + when;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + attack + decay * 0.5);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
    o.connect(g).connect(dest);
    o.start(t);
    o.stop(t + attack + decay + 0.05);
  }

  const soundDefs = {
    rain() {
      const src = loopNoise("white");
      const hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 500;
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 5000;
      const g = ctx.createGain(); g.gain.value = 0.35;
      src.connect(hp).connect(lp).connect(g);
      src.start();
      return { out: g, stop: () => src.stop() };
    },
    ocean() {
      const src = loopNoise("brown");
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 700;
      const g = ctx.createGain(); g.gain.value = 0.5;
      const lfo = ctx.createOscillator(); lfo.frequency.value = 0.09;
      const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.45;
      lfo.connect(lfoGain).connect(g.gain);
      src.connect(lp).connect(g);
      src.start(); lfo.start();
      return { out: g, stop: () => { src.stop(); lfo.stop(); } };
    },
    pad() {
      const g = ctx.createGain(); g.gain.value = 1;
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1200;
      lp.connect(g);
      // Cmaj7 – Am7 – Fmaj7 – G6 (gentle, open voicings)
      const chords = [
        [130.81, 196.0, 246.94, 329.63],
        [110.0, 196.0, 261.63, 329.63],
        [87.31, 174.61, 220.0, 329.63],
        [98.0, 196.0, 246.94, 329.63],
      ];
      let i = 0;
      const play = () => {
        chords[i % chords.length].forEach((f, k) => {
          tone(lp, f, { type: "triangle", attack: 2.2, decay: 6.5, peak: 0.07 });
          tone(lp, f * 1.003, { type: "sine", attack: 2.5, decay: 6, peak: 0.05, when: k * 0.08 });
        });
        // gentle melody note
        const mel = [523.25, 587.33, 659.25, 783.99, 880.0];
        if (Math.random() > 0.3) tone(lp, mel[Math.floor(Math.random() * mel.length)], { attack: 0.05, decay: 3, peak: 0.04, when: 1 + Math.random() * 3 });
        i++;
      };
      play();
      const id = setInterval(play, 6000);
      return { out: g, stop: () => clearInterval(id) };
    },
    birds() {
      const g = ctx.createGain(); g.gain.value = 1;
      let alive = true, tid;
      const chirp = () => {
        if (!alive) return;
        const base = 2200 + Math.random() * 1800;
        const n = 2 + Math.floor(Math.random() * 4);
        for (let k = 0; k < n; k++) {
          tone(g, base, { attack: 0.01, decay: 0.12, peak: 0.18, slideTo: base * (1.2 + Math.random() * 0.4), when: k * 0.13 });
        }
        tid = setTimeout(chirp, 800 + Math.random() * 3200);
      };
      chirp();
      return { out: g, stop: () => { alive = false; clearTimeout(tid); } };
    },
    chimes() {
      const g = ctx.createGain(); g.gain.value = 1;
      const notes = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];
      let alive = true, tid;
      const ring = () => {
        if (!alive) return;
        const f = notes[Math.floor(Math.random() * notes.length)];
        tone(g, f, { attack: 0.005, decay: 3.5, peak: 0.2 });
        tone(g, f * 2.76, { attack: 0.005, decay: 1.2, peak: 0.03 });
        tid = setTimeout(ring, 600 + Math.random() * 2600);
      };
      ring();
      return { out: g, stop: () => { alive = false; clearTimeout(tid); } };
    },
  };

  const playing = {};
  function startSound(name, el) {
    try {
      audio();
      const vol = ctx.createGain();
      const now = ctx.currentTime;
      const level = Math.max($("input", el).value / 100, 0.05);
      vol.gain.setValueAtTime(0.0001, now);
      vol.gain.linearRampToValueAtTime(level, now + 1.2);
      vol.connect(master);
      const s = soundDefs[name]();
      s.out.connect(vol);
      playing[name] = { ...s, vol };
      el.classList.add("playing");
      $(".sound-btn", el).setAttribute("aria-pressed", "true");
    } catch (err) {
      console.error(err);
      toast("⚠️ Sound could not start: " + err.message);
    }
  }
  function stopSound(name, el) {
    const p = playing[name];
    if (!p) return;
    const t = ctx.currentTime;
    p.vol.gain.cancelScheduledValues(t);
    p.vol.gain.setValueAtTime(p.vol.gain.value, t);
    p.vol.gain.linearRampToValueAtTime(0, t + 1);
    setTimeout(() => { try { p.stop(); } catch { /* already stopped */ } p.vol.disconnect(); }, 1100);
    delete playing[name];
    el.classList.remove("playing");
    $(".sound-btn", el).setAttribute("aria-pressed", "false");
  }
  function stopAllSounds() {
    $$(".sound").forEach((el) => stopSound(el.dataset.sound, el));
  }

  $$(".sound").forEach((el) => {
    const name = el.dataset.sound;
    // Clicking anywhere on the row (except the slider) toggles the sound
    el.addEventListener("click", (e) => {
      if (e.target.matches('input[type="range"]')) return;
      if (playing[name]) stopSound(name, el); else startSound(name, el);
    });
    // Moving the slider starts the sound if it isn't playing yet
    $("input", el).addEventListener("input", (e) => {
      const p = playing[name];
      if (!p) { startSound(name, el); return; }
      p.vol.gain.cancelScheduledValues(ctx.currentTime);
      p.vol.gain.setTargetAtTime(Math.max(e.target.value / 100, 0.0001), ctx.currentTime, 0.1);
    });
  });

  let sleepTimer = null;
  $("#sleepTimer").addEventListener("change", (e) => {
    clearTimeout(sleepTimer);
    const min = +e.target.value;
    if (min > 0) {
      sleepTimer = setTimeout(() => { stopAllSounds(); e.target.value = "0"; toast("⏰ Timer finished — sounds stopped."); }, min * 60000);
      toast(`Sounds will stop in ${min} minutes.`);
    }
  });
  $("#stopAll").addEventListener("click", stopAllSounds);

  /* ---------------- Breathing exercise ---------------- */
  const breathModes = {
    box: [["Breathe in", 4, 1.7], ["Hold", 4, 1.7], ["Breathe out", 4, 1], ["Hold", 4, 1]],
    478: [["Breathe in", 4, 1.7], ["Hold", 7, 1.7], ["Breathe out", 8, 1]],
    calm: [["Breathe in", 5, 1.7], ["Breathe out", 5, 1]],
  };
  let breathMode = "box", breathRunning = false, breathTimer = null, cycles = 0;
  const circle = $("#breathCircle"), bText = $("#breathText"), bCount = $("#breathCount"), bBtn = $("#breathBtn");

  function runPhase(i) {
    const phases = breathModes[breathMode];
    if (i >= phases.length) { cycles++; $("#breathCycles").textContent = `Cycles completed: ${cycles}`; i = 0; }
    const [label, secs, scale] = phases[i];
    bText.textContent = label;
    circle.style.transitionDuration = `${secs}s`;
    circle.style.transform = `scale(${scale})`;
    if (ctx && label !== "Hold") tone(master, label === "Breathe in" ? 392 : 329.63, { attack: 0.05, decay: 1.2, peak: 0.06 });
    let left = secs;
    bCount.textContent = left;
    breathTimer = setInterval(() => {
      left--;
      if (left > 0) bCount.textContent = left;
      else { clearInterval(breathTimer); runPhase(i + 1); }
    }, 1000);
  }
  function stopBreathing() {
    breathRunning = false;
    clearInterval(breathTimer);
    circle.style.transitionDuration = "1s";
    circle.style.transform = "scale(1)";
    bText.textContent = "Ready?";
    bCount.textContent = "";
    bBtn.textContent = "Start breathing";
  }
  bBtn.addEventListener("click", () => {
    if (breathRunning) { stopBreathing(); return; }
    breathRunning = true;
    audio();
    bBtn.textContent = "Stop";
    runPhase(0);
  });
  $$(".breath-modes .chip").forEach((c) => c.addEventListener("click", () => {
    $$(".breath-modes .chip").forEach((x) => x.classList.remove("active"));
    c.classList.add("active");
    breathMode = c.dataset.mode;
    if (breathRunning) { clearInterval(breathTimer); runPhase(0); }
  }));

  /* ---------------- Calm Bubbles game ---------------- */
  const canvas = $("#bubbleCanvas");
  const c2d = canvas.getContext("2d");
  const kind = [
    "You are doing better than you think.",
    "Breathe in calm, breathe out worry.",
    "It's okay to take a break.",
    "You matter.",
    "One step at a time.",
    "Your feelings are valid.",
    "You are not alone.",
    "Progress, not perfection.",
    "Today, be gentle with yourself.",
    "You've survived every hard day so far.",
  ];
  let bubbles = [], particles = [], gameOn = false, popped = 0, lastSpawn = 0, W = 0, H = 0;
  let best = store.get("mb-best", 0);
  $("#bestCount").textContent = best;

  function resizeCanvas() {
    const dpr = window.devicePixelRatio || 1;
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    c2d.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  function spawnBubble() {
    const r = 16 + Math.random() * 24;
    bubbles.push({
      x: r + Math.random() * (W - 2 * r), y: H + r, r,
      speed: 0.35 + Math.random() * 0.6, phase: Math.random() * Math.PI * 2,
      hue: [160, 200, 260, 30, 320][Math.floor(Math.random() * 5)],
    });
  }

  function drawBubble(b) {
    const g = c2d.createRadialGradient(b.x - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.1, b.x, b.y, b.r);
    g.addColorStop(0, "rgba(255,255,255,0.9)");
    g.addColorStop(0.35, `hsla(${b.hue},70%,80%,0.35)`);
    g.addColorStop(1, `hsla(${b.hue},70%,60%,0.55)`);
    c2d.beginPath(); c2d.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    c2d.fillStyle = g; c2d.fill();
    c2d.strokeStyle = `hsla(${b.hue},60%,95%,0.8)`; c2d.lineWidth = 1.5; c2d.stroke();
  }

  function loop(ts) {
    if (!gameOn) return;
    c2d.clearRect(0, 0, W, H);
    if (ts - lastSpawn > 900 && bubbles.length < 14) { spawnBubble(); lastSpawn = ts; }
    bubbles.forEach((b) => {
      b.y -= b.speed;
      b.phase += 0.02;
      b.x += Math.sin(b.phase) * 0.5;
      drawBubble(b);
    });
    bubbles = bubbles.filter((b) => b.y + b.r > -10);
    particles.forEach((p) => {
      p.x += p.vx; p.y += p.vy; p.vy += 0.05; p.life -= 0.025;
      c2d.globalAlpha = Math.max(p.life, 0);
      c2d.fillStyle = `hsl(${p.hue},70%,70%)`;
      c2d.beginPath(); c2d.arc(p.x, p.y, 3, 0, Math.PI * 2); c2d.fill();
    });
    c2d.globalAlpha = 1;
    particles = particles.filter((p) => p.life > 0);
    requestAnimationFrame(loop);
  }

  const popNotes = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
  function pop(e) {
    if (!gameOn) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left, y = e.clientY - rect.top;
    for (let i = bubbles.length - 1; i >= 0; i--) {
      const b = bubbles[i];
      if (Math.hypot(x - b.x, y - b.y) <= b.r + 4) {
        bubbles.splice(i, 1);
        for (let k = 0; k < 12; k++) {
          const a = (Math.PI * 2 * k) / 12;
          particles.push({ x: b.x, y: b.y, vx: Math.cos(a) * 2, vy: Math.sin(a) * 2, life: 1, hue: b.hue });
        }
        audio();
        tone(master, popNotes[Math.floor(Math.random() * popNotes.length)], { attack: 0.005, decay: 0.6, peak: 0.15 });
        popped++;
        $("#popCount").textContent = popped;
        if (popped > best) { best = popped; store.set("mb-best", best); $("#bestCount").textContent = best; }
        if (popped % 3 === 1) {
          const kt = $("#kindThought");
          kt.style.opacity = 0;
          setTimeout(() => { kt.textContent = kind[Math.floor(Math.random() * kind.length)]; kt.style.opacity = 1; }, 250);
        }
        break;
      }
    }
  }
  canvas.addEventListener("pointerdown", pop);

  $("#startGame").addEventListener("click", () => {
    $("#gameOverlay").classList.add("hidden");
    resizeCanvas();
    audio();
    popped = 0; $("#popCount").textContent = 0;
    bubbles = []; particles = [];
    gameOn = true;
    requestAnimationFrame(loop);
  });

  // Pause the game when it scrolls out of view (saves battery)
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting && gameOn) {
      gameOn = false;
      $("#gameOverlay").classList.remove("hidden");
      $("#startGame").textContent = "▶ Play again";
    }
  }).observe(canvas);

  /* ---------------- 5-4-3-2-1 Grounding ---------------- */
  const groundSteps = [
    [5, "things you can <b>see</b> around you."],
    [4, "things you can <b>touch</b> or feel."],
    [3, "things you can <b>hear</b> right now."],
    [2, "things you can <b>smell</b>."],
    [1, "thing you can <b>taste</b>."],
  ];
  let gIdx = 0;
  const gDots = $("#groundDots");
  groundSteps.forEach(() => gDots.appendChild(document.createElement("span")));
  function renderGround() {
    const step = $("#groundStep");
    step.style.animation = "none"; void step.offsetWidth; step.style.animation = "";
    $$("span", gDots).forEach((d, i) => d.classList.toggle("done", i < gIdx));
    if (gIdx < groundSteps.length) {
      $("#groundNum").textContent = groundSteps[gIdx][0];
      $("#groundText").innerHTML = groundSteps[gIdx][1];
      $("#groundNext").textContent = "I found them →";
    } else {
      $("#groundNum").textContent = "🌿";
      $("#groundText").innerHTML = "Well done. You are here, in the present moment. Take one more slow breath.";
      $("#groundNext").textContent = "Start again";
    }
  }
  $("#groundNext").addEventListener("click", () => {
    gIdx = gIdx >= groundSteps.length ? 0 : gIdx + 1;
    renderGround();
  });
  renderGround();

  /* ---------------- Mood journal ---------------- */
  const moodEmoji = { 1: "😢", 2: "😔", 3: "😐", 4: "🙂", 5: "😄" };
  const moodLabel = { 1: "Awful", 2: "Low", 3: "Okay", 4: "Good", 5: "Great" };
  let chosenMood = null;
  let moods = store.get("mb-moods", []);

  $$("#moodPicker button").forEach((b) => b.addEventListener("click", () => {
    $$("#moodPicker button").forEach((x) => x.classList.remove("chosen"));
    b.classList.add("chosen");
    chosenMood = +b.dataset.mood;
  }));

  function renderMoods() {
    const chart = $("#moodChart"), list = $("#moodList");
    chart.innerHTML = ""; list.innerHTML = "";
    if (!moods.length) {
      chart.innerHTML = '<p class="empty">No entries yet — add your first one!</p>';
      return;
    }
    moods.slice(-7).forEach((m) => {
      const bar = document.createElement("div");
      bar.className = "mood-bar";
      bar.style.height = `${m.mood * 20}%`;
      bar.title = `${moodLabel[m.mood]} — ${new Date(m.date).toLocaleDateString("en-GB")}`;
      const s = document.createElement("span"); s.textContent = moodEmoji[m.mood];
      bar.appendChild(s);
      chart.appendChild(bar);
    });
    moods.slice().reverse().forEach((m) => {
      const li = document.createElement("li");
      const em = document.createElement("b"); em.textContent = moodEmoji[m.mood];
      const div = document.createElement("div");
      const small = document.createElement("small");
      small.textContent = new Date(m.date).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });
      div.appendChild(small);
      div.appendChild(document.createTextNode(m.note || moodLabel[m.mood]));
      li.append(em, div);
      list.appendChild(li);
    });
  }

  $("#saveMood").addEventListener("click", () => {
    if (!chosenMood) { toast("Pick an emoji that matches your mood first 🙂"); return; }
    moods.push({ mood: chosenMood, note: $("#moodNote").value.trim(), date: Date.now() });
    if (moods.length > 60) moods = moods.slice(-60);
    store.set("mb-moods", moods);
    $("#moodNote").value = "";
    $$("#moodPicker button").forEach((x) => x.classList.remove("chosen"));
    chosenMood = null;
    renderMoods();
    // Gentle early-warning nudge: 3 low moods in a row
    const last3 = moods.slice(-3);
    if (last3.length === 3 && last3.every((m) => m.mood <= 2)) {
      toast("💛 You've felt low for a few entries. Consider talking to someone you trust.");
    } else {
      toast("Entry saved. Thank you for checking in with yourself 🌱");
    }
  });
  $("#clearMood").addEventListener("click", () => {
    if (!moods.length || !confirm("Delete all mood entries?")) return;
    moods = [];
    store.set("mb-moods", moods);
    renderMoods();
  });
  renderMoods();
})();
