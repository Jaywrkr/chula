// Chula v0.4 — home con sellos, tiras de sesiones, interludios con material de la marca, contador, Ver todo y visor.
(() => {
  const F = window.CHULA_FOTOS;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const toque = root.classList.contains("toque");
  const reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const dos = (n) => String(n).padStart(2, "0");
  const src = (f, s) => `/assets/img/${f.src}${s ? "-s" : ""}.webp`;
  const azar = (a) => a[(Math.random() * a.length) | 0];
  const mezclar = (a) => a.map((v) => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
  const PASTEL = ["var(--p1)", "var(--p2)", "var(--p3)", "var(--p4)", "var(--p5)", "var(--p6)"];

  // ── Home: collage térmico iridiscente que cambia en cada visita + sellos blancos + detalles ──
  const home = $("#inicio"), collage = $("#collage"), sellos = $("#sellos"), detalles = $("#detalles");
  const PERSONAS = Array.from({ length: 20 }, (_, i) => `/assets/collage/p${dos(i)}.webp`);
  const FORMAS = ["s-estrella", "s-corazon", "s-c"].map((n) => `/assets/collage/${n}.webp`);
  let piezas = [];
  function armarCollage() {
    collage.innerHTML = ""; piezas = [];
    const movil = home.clientWidth < 700;
    const N = movil ? 12 : 15;
    const lista = mezclar(PERSONAS).slice(0, N - 2).concat(mezclar(FORMAS).slice(0, 2));
    const orden = mezclar(lista);
    const W = home.clientWidth, H = home.clientHeight;
    orden.forEach((url, k) => {
      const forma = url.includes("/s-");
      const alto = H * (forma ? 0.26 + Math.random() * 0.16 : (movil ? 0.34 : 0.42) + Math.random() * (movil ? 0.24 : 0.34));
      const ancho = alto * 0.62;
      const x = movil ? Math.random() * (W - ancho * 0.4) - ancho * 0.3 : ((k + Math.random() * 0.8) / orden.length) * (W + ancho * 0.6) - ancho * 0.8;
      const arriba = k % 2 === 1;
      const y = arriba ? H * (-0.08 + Math.random() * (movil ? 0.42 : 0.3)) : H - alto * (0.55 + Math.random() * 0.5);
      const d = document.createElement("div");
      d.className = "pieza";
      d.style.cssText = `height:${alto}px;left:${x}px;top:${y}px;z-index:${forma ? 5 : (Math.random() * 4) | 0};animation-delay:${200 + k * 70}ms`;
      d.innerHTML = `<img src="${url}" alt="" draggable="false" style="--r:${((Math.random() - 0.5) * (forma ? 40 : 14)).toFixed(1)}deg">`;
      collage.appendChild(d);
      piezas.push({ el: d, prof: 0.3 + Math.random() * 1.2 });
    });
    // detallitos de marca
    const DET = [
      ["cruz", "+"], ["cruz", "+"], ["cruz", "+"], ["est", "✶"], ["est", "✶"],
      ["pill", "Self love is the best love"], ["pill r", "No gender clothes"], ["pill b", "Tan especial como tú"],
      ["cod", "C01 — Calle"], ["cod", "C02 — Azulejo"], ["cod", "C03 — Estudio"], ["", "Nº 2022"], ["", "S · M · L · XL"],
      ["barra", ""], ["regla", ""], ["circ", "Chula<br>Collab"], ["jp", "美ら"],
    ];
    detalles.innerHTML = mezclar(DET).slice(0, movil ? 9 : DET.length).map(([c, t], k) =>
      `<span class="det ${c}" style="--x:${(4 + Math.random() * 86).toFixed(1)}%;--y:${(6 + Math.random() * 76).toFixed(1)}%;--r:${c.includes("pill") || c === "cod" ? ((Math.random() - 0.5) * 16).toFixed(1) : 0}deg;animation-delay:${900 + k * 60}ms">${t}</span>`).join("");
  }
  armarCollage();
  let rz; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(armarCollage, 300); });
  // las piezas se mueven un poco con el mouse (profundidad)
  if (!toque && !reduce) home.addEventListener("pointermove", (e) => {
    const r = home.getBoundingClientRect();
    const mx = (e.clientX - r.left) / r.width - 0.5, my = (e.clientY - r.top) / r.height - 0.5;
    piezas.forEach((p) => { p.el.style.transform = `translate(${(-mx * 22 * p.prof).toFixed(1)}px,${(-my * 14 * p.prof).toFixed(1)}px)`; });
  });

  const SELLOS = [
    { m: "/assets/brand/icono.svg", ar: 1, t: [50, 120] },
    { m: "/assets/brand/icono.svg", ar: 1, t: [30, 70] },
    { m: "/assets/brand/chula.svg", ar: 4.6, t: [140, 280] },
    { m: "/assets/brand/estrella.svg", ar: 1, t: [40, 110] },
    { m: "/assets/brand/estrella.svg", ar: 1, t: [20, 50] },
    { m: "/assets/brand/corazon.svg", ar: 0.73, t: [50, 110] },
    { m: "/assets/brand/colab-tigres.png", ar: 1.15, t: [140, 240] },
    { m: "/assets/brand/script-chula.png", ar: 2.5, t: [140, 260] },
  ];
  let puestos = 0, ultimo = null;
  function sellar(x, y) {
    const s = azar(SELLOS);
    const escala = Math.min(1, home.clientWidth / 900) * 0.8 + 0.2;
    const w = (s.t[0] + Math.random() * (s.t[1] - s.t[0])) * escala, h = w / s.ar;
    const el = document.createElement("span");
    el.className = "sello";
    el.style.cssText = `width:${w}px;height:${h}px;--mask:url(${s.m});--x:${x - w / 2}px;--y:${y - h / 2}px;--r:${((Math.random() - 0.5) * 50).toFixed(1)}deg`;
    sellos.appendChild(el);
    puestos++;
    const todos = sellos.children;
    if (todos.length > 80) { const v = todos[0]; v.classList.add("sale"); setTimeout(() => v.remove(), 800); }
    $("#pista").textContent = puestos > 24 ? "Baja para ver las sesiones ↓" : (toque ? "Desliza el dedo · deja tu sello" : "Pasa el mouse · deja tu sello");
  }
  function mover(cx, cy, paso) {
    const r = home.getBoundingClientRect();
    const x = cx - r.left, y = cy - r.top;
    if (x < 0 || y < 0 || x > r.width || y > r.height) return;
    if (!ultimo || Math.hypot(x - ultimo[0], y - ultimo[1]) > paso) { sellar(x, y); ultimo = [x, y]; }
  }
  home.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") mover(e.clientX, e.clientY, 65); });
  home.addEventListener("pointerdown", (e) => { const r = home.getBoundingClientRect(); sellar(e.clientX - r.left, e.clientY - r.top); ultimo = null; });
  home.addEventListener("touchmove", (e) => { const t = e.touches[0]; mover(t.clientX, t.clientY, 55); }, { passive: true });
  home.addEventListener("pointerleave", () => { ultimo = null; });
  $("#pista").textContent = toque ? "Desliza el dedo · deja tu sello" : "Pasa el mouse · deja tu sello";

  // ── Sesiones en tiras + interludios ──
  const CAPS = [
    { id: "calle", num: "01", t: "Calle", fecha: "Julio 2023", fotos: [...F.hero, ...F.calle],
      p: "Grafiti, una puerta azul, una tienda de películas y una librería que ya no cabe en sí misma." },
    { id: "azulejo", num: "02", t: "Azulejo", fecha: "Julio 2023", fotos: F.azulejo,
      p: "Una pared de azulejos dibujados a mano y prendas que parecen salir del mismo dibujo." },
    { id: "estudio", num: "03", t: "Estudio", fecha: "Noviembre 2023", fotos: F.estudio,
      p: "Fondo crema y nada que distraiga. Solo la ropa y quien la lleva." },
  ];
  const FRASES = ["Self love is the best love", "No gender clothes", "Tan especial como tú", "Streetwear", "Chula × Juan Joloja", "Edición especial"];
  const INTER = [
    () => `<div class="cinta" aria-hidden="true"><div>${[...FRASES, ...FRASES].map((f) => `<span>${f}</span><span class="e">✶</span>`).join("")}</div></div>`,
    () => `<section class="inter" aria-label="Chula Collab">
        <span class="arte" style="--mask:url(/assets/brand/colab-tigres.png);--ar:1.15"></span>
        <div class="txt"><span class="mono gris">Chula Collab · Edición especial</span>
          <p class="grande">Chula<br><b>× Juan Joloja</b></p>
          <p>Ilustración de Juan Joloja para la colección Collab: dos tigres, una estrella y la marca en el medio.</p></div>
      </section>`,
    () => `<section class="inter" aria-label="No gender clothes">
        <div class="txt"><span class="mono gris">Chula · Streetwear</span>
          <p class="grande">No gender<br><b>clothes.</b></p>
          <p>Ropa para quien la quiera usar.</p></div>
        <span class="arte" style="--mask:url(/assets/brand/script-chula.png);--ar:2.5;--c:var(--rojo)"></span>
      </section>`,
  ];
  const ORDEN = mezclar([0, 1, 2]); // cada visita reparte el material en otro orden
  const todas = [];
  const cont = $("#capitulos");
  CAPS.forEach((c, ci2) => {
    const sec = document.createElement("section");
    sec.className = "tira"; sec.id = c.id;
    sec.innerHTML = `<header class="tira-cab">
        <span class="num">${c.num}</span>
        <div class="tx"><h2>${c.t}</h2><p>${c.p}</p><span class="mono gris">${c.fecha} · ${c.fotos.length} fotos</span></div>
        <div class="ctl"><button type="button" class="btn" data-dir="-1" aria-label="Fotos anteriores de ${c.t}">←</button><button type="button" class="btn" data-dir="1" aria-label="Más fotos de ${c.t}">→</button></div>
      </header><div class="carril" tabindex="0" aria-label="Fotos de ${c.t}"></div>`;
    const carril = $(".carril", sec);
    c.fotos.forEach((f, k) => {
      const idx = todas.length;
      todas.push({ ...f, cap: c, n: k + 1 });
      const fig = document.createElement("figure");
      fig.className = "foto"; fig.dataset.i = idx;
      fig.style.cssText = `--ar:${f.w} / ${f.h}`;
      fig.innerHTML = `<div class="marco"><img loading="lazy" decoding="async" draggable="false" alt="${c.t}, foto ${k + 1} de ${c.fotos.length}"
        srcset="${src(f, 1)} 800w, ${src(f)} 1800w" sizes="40vw" src="${src(f, 1)}"></div>
        <figcaption class="mono"><span class="n">${c.num}.${dos(k + 1)}</span><span>${c.t}</span></figcaption>
        <button aria-label="Ver foto ${k + 1} de ${c.t} en grande"></button>`;
      $("button", fig).addEventListener("click", (e) => { if (carril.dataset.movido === "1") { e.preventDefault(); return; } abrir(idx); });
      carril.appendChild(fig);
    });
    const sig = CAPS[ci2 + 1];
    carril.insertAdjacentHTML("beforeend", `<div class="fin-carril mono"><span>Fin de ${c.t}</span><span>${sig ? `Sigue ↓ ${sig.num} ${sig.t}` : "Sigue ↓"}</span></div>`);
    $$(".ctl button", sec).forEach((b) => b.addEventListener("click", () =>
      carril.scrollBy({ left: +b.dataset.dir * carril.clientWidth * 0.8, behavior: reduce ? "auto" : "smooth" })));
    // arrastrar con el mouse
    let x0 = null, s0 = 0;
    carril.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") return; x0 = e.clientX; s0 = carril.scrollLeft; carril.dataset.movido = "0"; });
    addEventListener("pointermove", (e) => {
      if (x0 === null) return;
      const dx = e.clientX - x0;
      if (Math.abs(dx) > 6) { carril.dataset.movido = "1"; carril.classList.add("arrastra"); }
      if (carril.dataset.movido === "1") carril.scrollLeft = s0 - dx;
    });
    addEventListener("pointerup", () => { if (x0 === null) return; x0 = null; carril.classList.remove("arrastra"); setTimeout(() => (carril.dataset.movido = "0"), 0); });
    cont.appendChild(sec);
    cont.insertAdjacentHTML("beforeend", INTER[ORDEN[ci2]]());
  });
  const figs = $$(".foto");

  // ── Contador de descubiertas ──
  const vistas = new Set();
  $("#c-t").textContent = todas.length;
  function descubrir(i) {
    if (vistas.has(i)) return;
    vistas.add(i);
    figs[i] && figs[i].classList.add("descubierta");
    $("#c-n").textContent = dos(vistas.size);
    $(".cont .barra").style.setProperty("--p", vistas.size / todas.length);
    const b = $(`#indice [data-i="${i}"]`); b && b.classList.add("ok");
    window.dispatchEvent(new CustomEvent("chula:descubierta", { detail: i }));
  }
  window.CHULA = { todas, figs, descubrir, vistas };

  // Contacto
  const cc = window.CHULA_CONTACTO || {};
  let h = "";
  if (cc.instagram) h += `<a class="btn" target="_blank" rel="noopener" href="https://instagram.com/${cc.instagram}">Instagram</a>`;
  if (cc.whatsapp) h += `<a class="btn" target="_blank" rel="noopener" href="https://wa.me/${cc.whatsapp}">Escribir por WhatsApp</a>`;
  $("#contacto").innerHTML = h;

  // ── Ver todo ──
  const indice = $("#indice");
  $("#indice-grupos").innerHTML = CAPS.map((c) => `<div class="grupo"><h3><span>${c.num} ${c.t}</span><span class="mono gris">${c.fotos.length} fotos</span></h3><div class="grilla">${
    todas.map((f, i) => f.cap === c ? `<button type="button" data-i="${i}" aria-label="${c.t} ${f.n}"><img loading="lazy" src="${src(f, 1)}" alt=""></button>` : "").join("")
  }</div></div>`).join("");
  const abrirIndice = () => { indice.classList.add("abierto"); indice.setAttribute("aria-hidden", "false"); root.style.overflow = "hidden"; $(".cerrar-i").focus(); };
  const cerrarIndice = () => { indice.classList.remove("abierto"); indice.setAttribute("aria-hidden", "true"); root.style.overflow = ""; };
  $("#ver-todo").addEventListener("click", abrirIndice);
  $(".cerrar-i").addEventListener("click", cerrarIndice);
  indice.addEventListener("click", (e) => {
    const b = e.target.closest("[data-i]"); if (!b) return;
    const i = +b.dataset.i; cerrarIndice();
    figs[i].scrollIntoView({ block: "center", inline: "center" });
    abrir(i);
  });

  // ── Visor: la foto original a color ──
  const visor = $("#visor"), vImg = $(".esc img", visor);
  let pos = 0, previo = null;
  function pintar() {
    const f = todas[pos];
    vImg.classList.add("carga"); vImg.style.setProperty("--c", f.c);
    const pre = new Image();
    pre.onload = () => { vImg.src = pre.src; vImg.classList.remove("carga"); };
    pre.src = src(f);
    vImg.alt = `${f.cap.t}, foto ${f.n} de ${f.cap.fotos.length}`;
    $(".v-cap", visor).textContent = `${f.cap.num} ${f.cap.t} · ${dos(f.n)}/${dos(f.cap.fotos.length)}`;
    $(".v-tot", visor).textContent = `${pos + 1} de ${todas.length}`;
    descubrir(pos);
    [pos - 1, pos + 1].forEach((k) => { if (todas[k]) new Image().src = src(todas[k]); });
  }
  function abrir(i) { previo = document.activeElement; pos = i; pintar(); visor.classList.add("abierto"); visor.setAttribute("aria-hidden", "false"); root.style.overflow = "hidden"; $(".v-cerrar", visor).focus(); }
  function cerrar() { visor.classList.remove("abierto"); visor.setAttribute("aria-hidden", "true"); if (!indice.classList.contains("abierto")) root.style.overflow = ""; previo && previo.focus({ preventScroll: true }); }
  const paso = (d) => { pos = (pos + d + todas.length) % todas.length; pintar(); };
  $(".v-cerrar", visor).addEventListener("click", cerrar);
  $(".v-ant", visor).addEventListener("click", () => paso(-1));
  $(".v-sig", visor).addEventListener("click", () => paso(1));
  addEventListener("keydown", (e) => {
    if (visor.classList.contains("abierto")) {
      if (e.key === "Escape") cerrar(); if (e.key === "ArrowRight") paso(1); if (e.key === "ArrowLeft") paso(-1);
    } else if (indice.classList.contains("abierto") && e.key === "Escape") cerrarIndice();
  });
  let tx0 = null;
  visor.addEventListener("touchstart", (e) => { tx0 = e.touches[0].clientX; }, { passive: true });
  visor.addEventListener("touchend", (e) => { if (tx0 === null) return; const dx = e.changedTouches[0].clientX - tx0; tx0 = null; if (Math.abs(dx) > 50) paso(dx < 0 ? 1 : -1); });
  $(".cab .marca").addEventListener("click", (e) => { e.preventDefault(); scrollTo({ top: 0, behavior: "smooth" }); });
})();
