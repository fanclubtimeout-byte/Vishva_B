/* VISHVA B. — creative motion system
   Lightweight canvas particles, pointer glow, parallax and scroll reveals.
   Respects reduced-motion preferences and keeps content usable without JS. */
(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.documentElement.classList.add("js-enabled");

  // Scroll reveal: reveal content as it enters the viewport.
  if ("IntersectionObserver" in window) {
    const revealTargets = document.querySelectorAll(
      ".process-card, .skill-item, .work-lane, .project-card, .youtube-links a, .archive-group, .contact-content"
    );
    revealTargets.forEach((item) => item.classList.add("reveal"));
    const observer = new IntersectionObserver((entries, activeObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          activeObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -35px 0px" });
    revealTargets.forEach((item) => observer.observe(item));
  }

  if (reduceMotion) return;

  // Ambient pointer glow.
  const glow = document.createElement("div");
  glow.className = "cursor-glow";
  document.body.appendChild(glow);
  let pointerX = innerWidth * 0.5, pointerY = innerHeight * 0.35;
  let glowX = pointerX, glowY = pointerY;
  window.addEventListener("pointermove", (event) => {
    pointerX = event.clientX;
    pointerY = event.clientY;
  }, { passive: true });

  // Decorative canvas particles — no external libraries or assets required.
  const canvas = document.createElement("canvas");
  canvas.id = "motion-canvas";
  canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);
  const ctx = canvas.getContext("2d", { alpha: true });
  let width = 0, height = 0, dpr = 1, particles = [];
  const palette = ["255,112,160", "112,105,255", "39,195,203", "255,166,86", "173,113,255"];
  const count = Math.min(64, Math.max(28, Math.floor(innerWidth / 22)));

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.7);
    width = innerWidth; height = innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width, y: Math.random() * height,
      r: 1.2 + Math.random() * 2.8,
      vx: (Math.random() - .5) * .23, vy: (Math.random() - .5) * .23,
      phase: Math.random() * Math.PI * 2,
      color: palette[Math.floor(Math.random() * palette.length)]
    }));
  }
  function draw() {
    ctx.clearRect(0, 0, width, height);
    glowX += (pointerX - glowX) * .075;
    glowY += (pointerY - glowY) * .075;
    glow.style.transform = `translate(${glowX - 150}px,${glowY - 150}px)`;
    particles.forEach((p, i) => {
      p.x += p.vx; p.y += p.vy; p.phase += .012;
      if (p.x < -12) p.x = width + 12;
      if (p.x > width + 12) p.x = -12;
      if (p.y < -12) p.y = height + 12;
      if (p.y > height + 12) p.y = -12;
      const radius = p.r + Math.sin(p.phase) * .55;
      ctx.beginPath();
      ctx.fillStyle = `rgba(${p.color},${.16 + (Math.sin(p.phase) + 1) * .09})`;
      ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
      ctx.fill();
      // Connect only nearby particles for a subtle constellation effect.
      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j], dx = p.x - q.x, dy = p.y - q.y;
        const distance = Math.hypot(dx, dy);
        if (distance < 105) {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(${p.color},${(1 - distance / 105) * .075})`;
          ctx.lineWidth = .7;
          ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
        }
      }
    });
    requestAnimationFrame(draw);
  }
  resize();
  window.addEventListener("resize", resize, { passive: true });
  requestAnimationFrame(draw);

  // Gentle hero parallax follows the pointer, without affecting reading or clicks.
  const orbit = document.querySelector(".hero-orbit");
  if (orbit && window.matchMedia("(pointer:fine)").matches) {
    window.addEventListener("pointermove", (event) => {
      const x = (event.clientX / innerWidth - .5) * 12;
      const y = (event.clientY / innerHeight - .5) * 12;
      orbit.style.marginLeft = `${x}px`;
      orbit.style.marginTop = `${y}px`;
    }, { passive: true });
  }
})();
