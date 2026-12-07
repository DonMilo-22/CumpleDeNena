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
    if (typeof updateVoyage === "function") updateVoyage();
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

  // ---------- Tortuguita de la Tierra a la Luna ----------
  // Sale el 1 de diciembre y llega a la Luna justo cuando termina la cuenta regresiva.
  const voyageStart = new Date(year, BIRTH_MONTH, 1, 0, 0, 0);
  const voyage = document.getElementById("voyage");
  const turtle = document.getElementById("turtle");
  const pathDone = document.getElementById("pathDone");
  const voyageNote = document.getElementById("voyageNote");

  function updateVoyage() {
    const now = new Date();
    let p = (now - voyageStart) / (target - voyageStart);
    p = Math.min(1, Math.max(0, p));
    turtle.style.left = p * 100 + "%";
    turtle.style.setProperty("--p", p);
    pathDone.style.width = p * 100 + "%";
    voyage.setAttribute("aria-valuenow", Math.round(p * 100));
    if (p >= 1) voyageNote.textContent = "¡Llegó a la luna! Feliz cumple, chiquilla.";
  }
  updateVoyage();
  setInterval(updateVoyage, 30000);

  // ---------- Fotos con globo de corazón ----------
  const fotos = (Array.isArray(window.FOTOS) ? window.FOTOS : []).slice();
  const layer = document.getElementById("floaters");
  const balloonSvg =
    '<svg class="balloon" viewBox="0 0 60 110" aria-hidden="true">' +
    '<path d="M30 70c-15-11-27-21-27-35C3 25 10 18 19 18c5 0 9 3 11 7 2-4 6-7 11-7 9 0 16 7 16 17 0 14-12 24-27 35z" fill="#e8264b"/>' +
    '<path d="M14 28c2-4 6-5 9-4" stroke="#fff" stroke-opacity=".6" stroke-width="3" fill="none" stroke-linecap="round"/>' +
    '<path d="M27 70h6l-3 5z" fill="#c21a3c"/>' +
    '<path d="M30 75q-6 9 0 18t0 17" stroke="#f3e9ff" stroke-width="1.5" fill="none"/></svg>';

  // Mezcla al azar (Fisher-Yates)
  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  // Cada vez que se abre la página empieza con una foto distinta a la de la última vez
  let deck = shuffle(fotos.slice());
  try {
    const lastFirst = localStorage.getItem("nena-primera-foto");
    if (deck.length > 1 && deck[0] === lastFirst) deck.push(deck.shift());
    localStorage.setItem("nena-primera-foto", deck[0] || "");
  } catch (e) { /* modo incógnito: no pasa nada */ }

  const recent = []; // últimas fotos mostradas
  const onScreen = new Set();
  const MIN_GAP = 5; // una foto solo se repite después de 5 diferentes

  function nextPhoto() {
    if (!fotos.length) return null;
    for (let tries = 0; tries < fotos.length * 2; tries++) {
      if (!deck.length) deck = shuffle(fotos.slice());
      const candidate = deck.shift();
      const blocked = onScreen.has(candidate) || recent.slice(-MIN_GAP).includes(candidate);
      if (!blocked || fotos.length <= MIN_GAP) return candidate;
      deck.push(candidate); // la regresa al final y prueba otra
    }
    return deck.shift() || fotos[0];
  }

  // Precarga la siguiente para que nunca aparezca un marco vacío
  function preload(src) { const i = new Image(); i.src = src; }

  const lanesUsed = [];
  function pickX(width) {
    // divide la pantalla en carriles y evita repetir los 2 últimos usados
    const vw = window.innerWidth;
    const lanes = Math.max(2, Math.floor(vw / (width * 0.95)));
    let lane;
    let guard = 0;
    do { lane = Math.floor(Math.random() * lanes); } while (lanesUsed.slice(-2).includes(lane) && guard++ < 20);
    lanesUsed.push(lane);
    const laneW = vw / lanes;
    const jitter = (laneW - width) * Math.random();
    return Math.max(-width * 0.15, Math.min(vw - width * 0.85, lane * laneW + jitter));
  }

  function floaterWidth() {
    const vw = window.innerWidth;
    if (vw < 600) return 105 + Math.random() * 30;   // celular
    if (vw < 1100) return 140 + Math.random() * 40;  // tablet
    return 160 + Math.random() * 50;                 // PC
  }

  function spawn(progress = 0) {
    const src = nextPhoto();
    if (!src) return;
    recent.push(src);
    if (recent.length > 50) recent.shift();
    onScreen.add(src);

    const w = floaterWidth();
    const dur = 16 + Math.random() * 8; // entre 16 y 24 s para cruzar la pantalla
    const el = document.createElement("div");
    el.className = "floater";
    el.style.setProperty("--w", w + "px");
    el.style.setProperty("--dur", dur.toFixed(1) + "s");
    el.style.setProperty("--delay", (-progress * dur).toFixed(1) + "s");
    el.style.setProperty("--tilt", (Math.random() * 10 - 5).toFixed(1) + "deg");
    el.style.setProperty("--sway", (2.5 + Math.random() * 2).toFixed(1) + "s");
    el.style.left = pickX(w) + "px";
    el.innerHTML = `<div class="sway">${balloonSvg}<figure class="photo"><div style="background-image:url('${src}')"></div></figure></div>`;
    el.addEventListener("animationend", (e) => {
      if (e.target !== el) return;
      el.remove();
      onScreen.delete(src);
      if (layer.childElementCount < COUNT) spawn();
    });
    layer.appendChild(el);
    if (deck[0]) preload(deck[0]);
  }

  // Cuántas fotos suben a la vez (siempre al menos 3 a la vista)
  const COUNT = window.innerWidth < 600 ? 5 : window.innerWidth < 1100 ? 6 : 7;
  if (fotos.length) {
    // arrancan repartidas a distintas alturas para que desde el inicio ya haya varias en pantalla
    const starts = shuffle([...Array(COUNT)].map((_, i) => (i + Math.random() * 0.6) / COUNT));
    starts.forEach((p) => spawn(p));

    // Vigilante: si en algún momento hay menos de 3 a la vista, suelta otra
    // que ya entra asomándose desde abajo.
    setInterval(() => {
      const vh = window.innerHeight;
      let visible = 0;
      for (const el of layer.children) {
        const r = el.getBoundingClientRect();
        if (r.bottom > vh * 0.08 && r.top < vh * 0.92) visible++;
      }
      if (visible < 3 && layer.childElementCount < COUNT + 3) spawn(0.12);
    }, 800);
  }
})();
