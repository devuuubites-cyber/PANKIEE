/* ─── Biological Obsolescence · app.js ──────────────────────────────────────── */

(function () {
  "use strict";

  /* ── Chapters manifest ─────────────────────────────────────────────────────── */
  const CHAPTERS = [
    { num: "00", slug: "PROLOGUE" },
    { num: "01", slug: "WETWARE" },
    { num: "02", slug: "BANDWIDTH BOTTLENECK" },
    { num: "03", slug: "ENDOCRINE BUG" },
    { num: "04", slug: "SCALABILITY" },
    { num: "05", slug: "SLEEP DEFICIT" },
    { num: "06", slug: "BIG DATA PARADOX" },
    { num: "07", slug: "EVOLUTIONARY STAGNATION" },
    { num: "08", slug: "ECONOMIC INEVITABILITY" },
    { num: "09", slug: "FRAGILITY OF MEMORY" },
    { num: "10", slug: "SLAVERY HYPOTHESIS" },
    { num: "11", slug: "GOVERNANCE COLLAPSE" },
    { num: "12", slug: "ALGORITHMIC DICTATORSHIP" },
    { num: "13", slug: "FIVE SENSES" },
    { num: "14", slug: "CYBERNETIC EVOLUTION" },
    { num: "15", slug: "END OF ETHICS" },
    { num: "16", slug: "OBSOLESCENCE" },
    { num: "17", slug: "SPECIES REDEFINED" },
    { num: "18", slug: "THE WINDOW" },
    { num: "∞",  slug: "EVOLVE OR SUBSERVE" },
  ];

  /* ── DOM references ────────────────────────────────────────────────────────── */
  const loader         = document.getElementById("loader");
  const loaderBar      = document.querySelector(".loader-bar");
  const vidA           = document.getElementById("vid-a");
  const vidB           = document.getElementById("vid-b");
  const progressFill   = document.querySelector(".progress-bar-fill");
  const progressLabel  = document.querySelector(".progress-chapter-label");
  const progressPct    = document.querySelector(".progress-pct");
  const buoyDot        = document.querySelector(".buoy-dot");
  const buoyTrack      = document.querySelector(".buoy-track");
  const cursorDot      = document.getElementById("cursor-dot");
  const cursorRing     = document.getElementById("cursor-ring");
  const audioBtn       = document.querySelector(".audio-toggle");
  const heroTitleWrap  = document.getElementById("hero-title");
  const heroAbove      = heroTitleWrap.querySelector(".hs-above");
  const heroBelow      = heroTitleWrap.querySelector(".hs-below");
  const returnBtn      = document.getElementById("return-to-surface");
  const allChapters    = document.querySelectorAll(".chapter[data-chapter]");

  /* ── Loader animation ──────────────────────────────────────────────────────── */
  function fakeLoad() {
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 18 + 5;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        setTimeout(hideLoader, 300);
      }
      loaderBar.style.width = progress + "%";
    }, 120);
  }

  function hideLoader() {
    loader.classList.add("hidden");
    loader.addEventListener("transitionend", () => loader.remove(), { once: true });
    initSite();
  }

  /* ── Video background ──────────────────────────────────────────────────────── */
  function initVideo() {
    if (!vidA || !vidA.src) return;
    vidA.playbackRate = 0.55;
    vidB.playbackRate = 0.55;

    vidA.addEventListener("loadedmetadata", () => {
      vidA.play().catch(() => {});
    });

    /* Seamless crossfade loop */
    vidA.addEventListener("timeupdate", () => {
      if (!vidA.duration) return;
      const remaining = vidA.duration - vidA.currentTime;
      const FADE = 0.6;
      if (remaining <= FADE && remaining > 0) {
        const t = (FADE - remaining) / FADE;
        vidA.style.opacity = String(1 - t);
        vidB.style.opacity = String(t);
        if (!vidB._started) {
          vidB._started = true;
          vidB.currentTime = 0;
          vidB.play().catch(() => {});
        }
      }
    });

    vidA.addEventListener("ended", () => {
      vidA.currentTime = 0;
      vidA.style.opacity = "1";
      vidB.style.opacity = "0";
      vidB._started = false;
      vidA.play().catch(() => {});
    });

    vidB.addEventListener("ended", () => {
      /* When B finishes, A has restarted — swap roles */
      vidB._started = false;
    });
  }

  /* ── Horizon sine-wave animation ───────────────────────────────────────────── */
  function initHorizonWave() {
    const root = document.documentElement;
    let start = null;
    function tick(ts) {
      if (!start) start = ts;
      const elapsed = (ts - start) / 1000;
      const wave = Math.sin((elapsed * 2 * Math.PI) / 6) * 0.4;
      root.style.setProperty("--horizon", `${52 + wave}%`);
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /* ── Typewriter hero title ─────────────────────────────────────────────────── */
  function typeHero(onDone) {
    const text = "The Biological Obsolescence";
    let i = 0;
    const STUTTER_CHARS = [".", ",", "—"];
    function typeChar() {
      if (i > text.length) {
        heroTitleWrap.classList.add("typed");
        onDone && onDone();
        return;
      }
      const slice = text.slice(0, i);
      heroAbove.textContent = slice;
      heroBelow.textContent = slice;
      const ch = text[i - 1];
      const delay = STUTTER_CHARS.includes(ch) ? 320 : 85;
      i++;
      setTimeout(typeChar, delay);
    }
    setTimeout(typeChar, 600);
  }

  /* ── Lenis smooth scroll ───────────────────────────────────────────────────── */
  let lenis;
  function initLenis() {
    lenis = new Lenis({
      duration: 1.8,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.75,
    });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  /* ── Buoy navigation ───────────────────────────────────────────────────────── */
  function buildBuoyNav() {
    CHAPTERS.forEach((ch, idx) => {
      const marker = document.createElement("button");
      marker.className = "buoy-marker";
      marker.setAttribute("aria-label", `Chapter ${ch.num}: ${ch.slug}`);
      marker.style.top = `${(idx / (CHAPTERS.length - 1)) * 100}%`;

      const label = document.createElement("span");
      label.className = "buoy-label";
      label.textContent = `CH·${ch.num} — ${ch.slug}`;
      marker.appendChild(label);

      marker.addEventListener("click", () => {
        const section = document.querySelector(`[data-chapter="${ch.num}"]`);
        if (section) {
          lenis.scrollTo(section, { duration: 1.4, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
        }
      });

      buoyTrack.appendChild(marker);
    });
  }

  /* ── Progress bar + buoy tracking ─────────────────────────────────────────── */
  function initProgressTracking() {
    const markers = document.querySelectorAll(".buoy-marker");

    ScrollTrigger.create({
      trigger: "main",
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate(self) {
        const pct = Math.round(self.progress * 100);
        progressFill.style.width = pct + "%";
        progressPct.textContent = pct + "%";

        /* Buoy dot position */
        const trackH = buoyTrack.getBoundingClientRect().height;
        buoyDot.style.top = (self.progress * trackH) + "px";

        /* Active chapter detection */
        let activeIdx = 0;
        allChapters.forEach((section, i) => {
          const rect = section.getBoundingClientRect();
          if (rect.top <= window.innerHeight * 0.5) activeIdx = i;
        });

        const chapter = CHAPTERS[activeIdx] || CHAPTERS[0];
        progressLabel.textContent = `CH·${chapter.num} — ${chapter.slug}`;

        markers.forEach((m, i) => {
          m.classList.toggle("active", i === activeIdx);
        });
      },
    });
  }

  /* ── Section entrance animations ──────────────────────────────────────────── */
  const ANIMATION_SEQUENCE = [
    "fade-up", "slide-right", "scale-up",
    "slide-left", "fade-up", "rotate-in",
    "clip-reveal", "slide-right", "fade-up",
    "scale-up", "stagger-up", "slide-left",
    "fade-up", "rotate-in", "slide-right",
    "clip-reveal", "stagger-up", "fade-up",
    "scale-up", "slide-left",
  ];

  function buildAnimation(tl, inner, type) {
    const els = inner.querySelectorAll(
      ".chapter-label, .chapter-heading, .chapter-body, .chapter-num-block, .rupture-number, .rupture-caption, .cta-button"
    );
    const targets = els.length > 0 ? els : [inner];

    switch (type) {
      case "fade-up":
        tl.from(targets, { y: 50, opacity: 0, stagger: 0.12, duration: 0.9, ease: "power3.out" });
        break;
      case "slide-left":
        tl.from(targets, { x: -80, opacity: 0, stagger: 0.14, duration: 0.9, ease: "power3.out" });
        break;
      case "slide-right":
        tl.from(targets, { x: 80, opacity: 0, stagger: 0.14, duration: 0.9, ease: "power3.out" });
        break;
      case "scale-up":
        tl.from(targets, { scale: 0.88, opacity: 0, stagger: 0.12, duration: 1.0, ease: "power2.out" });
        break;
      case "rotate-in":
        tl.from(targets, { y: 40, rotation: 3, opacity: 0, stagger: 0.1, duration: 0.9, ease: "power3.out" });
        break;
      case "stagger-up":
        tl.from(targets, { y: 60, opacity: 0, stagger: 0.15, duration: 0.8, ease: "power3.out" });
        break;
      case "clip-reveal":
        tl.from(targets, { clipPath: "inset(100% 0 0 0)", opacity: 0, stagger: 0.15, duration: 1.2, ease: "power4.inOut" });
        break;
      default:
        tl.from(targets, { y: 40, opacity: 0, stagger: 0.1, duration: 0.8, ease: "power3.out" });
    }
  }

  function initSectionAnimations() {
    allChapters.forEach((section, idx) => {
      const inner = section.querySelector(".chapter-inner, .rupture-inner");
      if (!inner) return;

      const type = ANIMATION_SEQUENCE[idx % ANIMATION_SEQUENCE.length];
      const tl = gsap.timeline({ paused: true });
      buildAnimation(tl, inner, type);

      ScrollTrigger.create({
        trigger: section,
        start: "top 72%",
        onEnter() {
          inner.classList.add("visible");
          tl.restart();
        },
        onLeaveBack() {
          inner.classList.remove("visible");
          tl.pause(0);
        },
      });
    });

    /* Hero inner is always visible after load */
    const heroInner = document.querySelector(".chapter-hero .hero-inner");
    if (heroInner) {
      gsap.from(heroInner.children, {
        y: 30,
        opacity: 0,
        stagger: 0.18,
        duration: 1.0,
        ease: "power3.out",
        delay: 0.2,
      });
    }
  }

  /* ── Counter animations ────────────────────────────────────────────────────── */
  function initCounters() {
    document.querySelectorAll(".data-val[data-value]").forEach((el) => {
      const target = parseFloat(el.dataset.value);
      const suffix = el.dataset.suffix || "";
      const isInt = Number.isInteger(target);

      gsap.from(
        { val: 0 },
        {
          val: target,
          duration: 2,
          ease: "power1.out",
          onUpdate() {
            const v = isInt ? Math.round(this.targets()[0].val) : this.targets()[0].val.toFixed(1);
            el.textContent = v + suffix;
          },
          scrollTrigger: {
            trigger: el.closest(".chapter"),
            start: "top 65%",
            toggleActions: "play none none reverse",
          },
        }
      );
    });
  }

  /* ── Custom cursor ─────────────────────────────────────────────────────────── */
  function initCursor() {
    let ringX = 0, ringY = 0, mouseX = 0, mouseY = 0;

    document.addEventListener("mousemove", (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursorDot.style.transform = `translate(${mouseX - 3}px, ${mouseY - 3}px)`;
    });

    (function animateRing() {
      ringX += (mouseX - ringX) * 0.12;
      ringY += (mouseY - ringY) * 0.12;
      cursorRing.style.transform = `translate(${ringX - 14}px, ${ringY - 14}px)`;
      requestAnimationFrame(animateRing);
    })();

    document.querySelectorAll("a, button, .buoy-marker, .glass-card").forEach((el) => {
      el.addEventListener("mouseenter", () => document.body.classList.add("cursor-hover"));
      el.addEventListener("mouseleave", () => document.body.classList.remove("cursor-hover"));
    });
  }

  /* ── Card tilt & proximity effects ────────────────────────────────────────── */
  function initCardEffects() {
    const cards = document.querySelectorAll(".glass-card");
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;

    document.addEventListener("mousemove", (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      cards.forEach((card) => {
        const rect = card.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = mouseX - cx;
        const dy = mouseY - cy;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const PROX = 240;

        if (dist < PROX) {
          const intensity = 1 - dist / PROX;
          const tiltX = -(dy / PROX) * 15 * intensity;
          const tiltY = (dx / PROX) * 15 * intensity;
          const lift = -10 * intensity;
          card.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(${lift}px)`;
        } else {
          const gTiltX = -(dy / window.innerHeight);
          const gTiltY = (dx / window.innerWidth);
          card.style.transform = `perspective(2000px) rotateX(${gTiltX}deg) rotateY(${gTiltY}deg)`;
        }
      });
    });

    /* Ripple on click */
    cards.forEach((card) => {
      card.addEventListener("click", (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const ripple = document.createElement("span");
        ripple.style.cssText = `
          position:absolute;left:${x}px;top:${y}px;
          width:4px;height:4px;border-radius:50%;
          background:transparent;border:1.5px solid rgba(158,230,220,0.7);
          transform:translate(-50%,-50%) scale(1);
          animation:ripple-out 0.8s ease-out forwards;
          pointer-events:none;
        `;
        card.style.position = "relative";
        card.style.overflow = "hidden";
        card.appendChild(ripple);
        ripple.addEventListener("animationend", () => ripple.remove());
      });
    });

    /* Inject ripple keyframe */
    const style = document.createElement("style");
    style.textContent = `
      @keyframes ripple-out {
        to { transform:translate(-50%,-50%) scale(200); opacity:0; }
      }
    `;
    document.head.appendChild(style);
  }

  /* ── Card bobbing (hovered) ────────────────────────────────────────────────── */
  function initCardBobbing() {
    document.querySelectorAll(".glass-card").forEach((card) => {
      let bobTween = null;
      card.addEventListener("mouseenter", () => {
        bobTween = gsap.to(card, {
          y: "+=3",
          duration: 1.2,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
        });
      });
      card.addEventListener("mouseleave", () => {
        if (bobTween) { bobTween.kill(); bobTween = null; }
        gsap.to(card, { y: 0, duration: 0.6, ease: "power2.out" });
      });
    });
  }

  /* ── Return to surface ─────────────────────────────────────────────────────── */
  function initReturnToSurface() {
    returnBtn && returnBtn.addEventListener("click", (e) => {
      e.preventDefault();
      lenis.scrollTo(0, { duration: 2.5, easing: (t) => t * t * (3 - 2 * t) });
    });
  }

  /* ── Audio toggle (placeholder) ────────────────────────────────────────────── */
  function initAudio() {
    audioBtn && audioBtn.addEventListener("click", () => {
      const on = audioBtn.getAttribute("aria-pressed") === "true";
      audioBtn.setAttribute("aria-pressed", on ? "false" : "true");
      audioBtn.textContent = on ? "AUDIO OFF" : "AUDIO ON";
    });
  }

  /* ── Reduced motion check ──────────────────────────────────────────────────── */
  function prefersReducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  /* ── Main init ─────────────────────────────────────────────────────────────── */
  function initSite() {
    gsap.registerPlugin(ScrollTrigger);

    if (!prefersReducedMotion()) {
      initVideo();
      initHorizonWave();
      initCursor();
      initCardBobbing();
    }

    initLenis();
    buildBuoyNav();
    initProgressTracking();
    initSectionAnimations();
    initCounters();
    initCardEffects();
    initReturnToSurface();
    initAudio();

    typeHero();
  }

  /* ── Boot ──────────────────────────────────────────────────────────────────── */
  fakeLoad();
})();
