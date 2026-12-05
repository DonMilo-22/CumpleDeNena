(() => {
  // ---------- Cuenta regresiva ----------
  // Termina a las 00:00 del 30 de diciembre (hora del celular/compu de quien la abre).
  // Durante todo el 30 de diciembre se muestra "¡Feliz cumple!".
  const BIRTH_MONTH = 11; // diciembre (enero = 0)
  const BIRTH_DAY = 30;

  const now0 = new Date();
  let year = now0.getFullYear();
  // Si el cumple de este año ya pasó por completo, cuenta hacia el del próximo año.
  if (now0 >= new Date(year, BIRTH_MONTH, BIRTH_DAY + 1)) year += 1;
  const target = new Date(year, BIRTH_MONTH, BIRTH_DAY, 0, 0, 0);
  const birthdayEnds = new Date(year, BIRTH_MONTH, BIRTH_DAY + 1, 0, 0, 0);

  const els = {
    d: document.querySelector('[data-unit="d"]'),
    h: document.querySelector('[data-unit="h"]'),
    m: document.querySelector('[data-unit="m"]'),
    s: document.querySelector('[data-unit="s"]'),
  };
  const title = document.getElementById("title");
  const dateNote = document.getElementById("dateNote");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pad = (n) => String(n).padStart(2, "0");
  let celebrated = false;

  function setNum(el, value) {
    if (el.textContent === value) return;
    el.textContent = value;
    if (!reduceMotion) {
      el.classList.remove("tick");
      void el.offsetWidth;
      el.classList.add("tick");
    }
  }

  function celebrate() {
    if (celebrated) return;
    celebrated = true;
    document.body.classList.add("is-birthday");
    title.innerHTML =
      '<span class="title-line">¡Feliz</span><span class="title-line">cumple,</span><span class="title-line">Nena!</span>';
    dateNote.textContent = "Hoy es tu día 💗";
    document.title = "¡Feliz cumple, Nena!";
    heartRain();
  }

  function tick() {
    const now = new Date();
    const diff = target - now;
    if (diff <= 0) {
      if (now < birthdayEnds) celebrate();
      return;
    }
    const total = Math.floor(diff / 1000);
    setNum(els.d, pad(Math.floor(total / 86400)));
    setNum(els.h, pad(Math.floor((total % 86400) / 3600)));
    setNum(els.m, pad(Math.floor((total % 3600) / 60)));
    setNum(els.s, pad(total % 60));
  }

  tick();
  setInterval(tick, 1000);

  // ---------- Lluvia de corazones (solo el día del cumple) ----------
  function heartRain() {
    if (reduceMotion) return;
    const box = document.getElementById("confetti");
    const colors = ["#ff6fb5", "#b45cf0", "#cfa8ff", "#f0457f", "#ffe1ef"];
    let count = 0;
    const timer = setInterval(() => {
      for (let i = 0; i < 4; i++) {
        const h = document.createElement("i");
        h.style.left = Math.random() * 100 + "vw";
        h.style.setProperty("--k", (0.6 + Math.random() * 1.4).toFixed(2));
        h.style.setProperty("--c", colors[(Math.random() * colors.length) | 0]);
        h.style.setProperty("--d", (4 + Math.random() * 4).toFixed(1) + "s");
        h.style.setProperty("--x", (Math.random() * 160 - 80).toFixed(0) + "px");
        h.style.setProperty("--rot", (Math.random() * 540 - 270).toFixed(0) + "deg");
        h.addEventListener("animationend", () => h.remove());
        box.appendChild(h);
      }
      if (++count > 60) clearInterval(timer);
    }, 220);
  }

  // ---------- Tendedero de fotos ----------
  const fotos = Array.isArray(window.FOTOS) ? window.FOTOS : [];
  const track = document.getElementById("track");
  const section = document.getElementById("recuerdos");
  const chapter = document.getElementById("chapter");
  const bar = document.getElementById("progressBar");
  const heartSvg =
    '<svg viewBox="0 0 120 108" aria-hidden="true"><path d="M60 104C28 82 4 62 4 34 4 16 18 4 34 4c11 0 20 6 26 15C66 10 75 4 86 4c16 0 30 12 30 30 0 28-24 48-56 70z"/></svg>';

  let lastGroup = null;
  fotos.forEach((f, i) => {
    const li = document.createElement("li");
    const fig = document.createElement("figure");
    fig.className = "polaroid";
    fig.style.setProperty("--r", ((i * 37) % 9) - 4 + "deg");
    fig.dataset.group = f.grupo || "";
    if (lastGroup !== null && f.grupo !== lastGroup) fig.classList.add("group-start");
    lastGroup = f.grupo;

    const frame = document.createElement("div");
    frame.className = "frame";
    if (f.src) {
      const img = document.createElement("img");
      img.src = f.src;
      img.alt = f.texto || "Foto";
      img.loading = "lazy";
      img.decoding = "async";
      frame.appendChild(img);
    } else {
      frame.innerHTML = `<div class="placeholder">${heartSvg}<span>Aquí va una foto</span></div>`;
    }
    fig.appendChild(frame);

    const cap = document.createElement("figcaption");
    cap.textContent = f.texto || "";
    fig.appendChild(cap);

    li.appendChild(fig);
    track.appendChild(li);
  });

  const items = [...track.querySelectorAll(".polaroid")];
  let maxShift = 0;

  function layout() {
    maxShift = Math.max(0, track.scrollWidth - window.innerWidth);
    // 1px de scroll vertical = 1px de desplazamiento horizontal, más una pantalla
    section.style.height = maxShift + window.innerHeight + "px";
    update();
  }

  function update() {
    const rect = section.getBoundingClientRect();
    const range = section.offsetHeight - window.innerHeight;
    const p = range > 0 ? Math.min(1, Math.max(0, -rect.top / range)) : 0;
    track.style.transform = `translate3d(${-p * maxShift}px,0,0)`;
    bar.style.width = p * 100 + "%";

    // el grupo cuya foto está más cerca del centro de la pantalla da el título
    const mid = window.innerWidth / 2;
    let best = null;
    let bestDist = Infinity;
    for (const el of items) {
      const r = el.getBoundingClientRect();
      const d = Math.abs(r.left + r.width / 2 - mid);
      if (d < bestDist) { bestDist = d; best = el; }
    }
    if (best && best.dataset.group && chapter.textContent !== best.dataset.group) {
      chapter.textContent = best.dataset.group;
    }
  }

  let raf = 0;
  window.addEventListener("scroll", () => {
    if (!raf) raf = requestAnimationFrame(() => { raf = 0; update(); });
  }, { passive: true });
  window.addEventListener("resize", layout);
  window.addEventListener("load", layout);
  layout();
})();
