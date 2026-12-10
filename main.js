// Chula v0.6 — colecciones. Fotos tal cual; la marca va encima (logo) y detrás (elementos que se mueven al bajar).
(() => {
  const F = window.CHULA_FOTOS;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const dos = (n) => String(n).padStart(2, "0");
  const src = (f, s) => `/assets/img/${f.src}${s ? "-s" : ""}.webp`;
  const LOGO = $(".barra .logo svg").outerHTML;

  const COLS = [
    { id: "calle", num: "01", t: "Calle", fecha: "Julio 2023", lista: [...F.hero, ...F.calle],
      sel: ["calle-05", "calle-12", "calle-17", "calle-08", "calle-03", "calle-15", "calle-10", "calle-14"],
      j: [["Grafiti,", "una", "puerta", "azul"], ["y", "una", "librería", "que"], ["ya", "no", "cabe", "en", "sí", "misma."]],
      fondo: [["colab-tigres.png", 1.15, "60%", "16%", "40vw"], ["icono.svg", 1, "4%", "38%", "18vw"], ["script-chula.png", 2.5, "30%", "70%", "44vw", "var(--rosa)"], ["estrella.svg", 1, "80%", "86%", "9vw"]] },
    { id: "azulejo", num: "02", t: "Azulejo", fecha: "Julio 2023", lista: F.azulejo,
      sel: ["azulejo-03", "azulejo-06", "azulejo-04", "azulejo-08", "azulejo-01", "azulejo-05", "azulejo-10", "azulejo-02"],
      j: [["Una", "pared", "de", "azulejos"], ["dibujados", "a", "mano", "y"], ["prendas", "del", "mismo", "dibujo."]],
      fondo: [["corazon.svg", 0.73, "-6%", "4%", "34vw"], ["chula.svg", 4.6, "36%", "44%", "70vw", "var(--rosa)"], ["estrella.svg", 1, "74%", "18%", "14vw"], ["icono.svg", 1, "6%", "82%", "12vw"]] },
    { id: "estudio", num: "03", t: "Estudio", fecha: "Noviembre 2023", lista: F.estudio,
      sel: ["estudio-10", "estudio-03", "estudio-12", "estudio-07", "estudio-13", "estudio-05", "estudio-11", "estudio-16"],
      j: [["Fondo", "crema", "y", "nada"], ["que", "distraiga.", "Solo", "la"], ["ropa", "y", "quien", "la", "lleva."]],
      fondo: [["script-chula.png", 2.5, "-8%", "6%", "58vw"], ["colab-tigres.png", 1.15, "60%", "46%", "40vw", "var(--rosa)"], ["corazon.svg", 0.73, "4%", "62%", "16vw"], ["estrella.svg", 1, "86%", "4%", "10vw"]] },
  ];

  // todas las fotos (para el visor y "Ver todo")
  const todas = [];
  const idxDe = {};
  COLS.forEach((c) => c.lista.forEach((f, k) => { idxDe[f.src] = todas.length; todas.push({ ...f, col: c, n: k + 1 }); }));
  const buscar = (s) => todas[idxDe[s]];

  // Lista de colecciones (Miyabi)
  const portadas = { calle: "hero-01", azulejo: "azulejo-03", estudio: "estudio-10" };
  $("#lista").innerHTML = COLS.map((c) => `<li><a href="#${c.id}" data-p="${portadas[c.id]}">
      <img class="mini" src="${src(buscar(portadas[c.id]), 1)}" alt="" loading="lazy">
      <span class="n">${c.num}</span><span class="t">${c.t.toLowerCase()}</span><span class="c">${c.fecha} · ${c.lista.length} fotos</span><span class="v">Ver colección</span></a></li>`).join("")
    + `<li><a href="#collab" data-p="estudio-03"><img class="mini" src="${src(buscar("estudio-03"), 1)}" alt="" loading="lazy"><span class="n">04</span><span class="t">collab</span><span class="c">Juan Joloja</span><span class="v">Ver</span></a></li>`;
  const flota = $("#flota"), lista = $("#lista");
  lista.addEventListener("pointerover", (e) => {
    const a = e.target.closest("a"); if (!a) return;
    $("img", flota).src = src(buscar(a.dataset.p), 1); flota.classList.add("on");
  });
  lista.addEventListener("pointermove", (e) => { const r = $("#colecciones").getBoundingClientRect(); flota.style.top = `${e.clientY - r.top}px`; flota.style.left = `${Math.min(Math.max(e.clientX - r.left + 120, 200), r.width - 200)}px`; });
  lista.addEventListener("pointerleave", () => flota.classList.remove("on"));

  // Colecciones con su diagramación
  const fig = (f, extra = "") => {
    const i = idxDe[f.src];
    return `<figure class="f" style="--ar:${f.w} / ${f.h}"><div class="m"><img loading="lazy" decoding="async" alt="${f.col.t}, foto ${f.n}" srcset="${src(f, 1)} 800w, ${src(f)} 1800w" sizes="(min-width:900px) 50vw, 100vw" src="${src(f, 1)}"></div>${extra}
      <figcaption class="mono"><span>${f.col.num}.${dos(f.n)}</span><span>${f.col.t}</span></figcaption><button type="button" data-abrir="${i}" aria-label="Ver ${f.col.t} ${f.n} en grande"></button></figure>`;
  };
  const sobre = (blanco) => `<span class="sobre svg ${blanco ? "bl" : ""}" aria-hidden="true">${LOGO}</span><span class="lin" aria-hidden="true"><i></i><i></i><i style="width:70%"></i></span>`;
  const cont = $("#cols");
  COLS.forEach((c) => {
    const s = c.sel.map(buscar);
    const sec = document.createElement("section");
    sec.className = "col"; sec.id = c.id;
    sec.innerHTML = `<div class="fondo" aria-hidden="true">${c.fondo.map(([m, ar, x, y, w, col], k) =>
        `<span class="el" data-v="${[0.18, -0.12, 0.28, -0.22][k]}" style="--mask:url(/assets/brand/${m});--ar:${ar};--x:${x};--y:${y};--w:${w};${col ? `--c:${col}` : ""}"></span>`).join("")}</div>
      <header class="col-cab"><h2 class="tit"><small>${c.num} — ${c.fecha} · ${c.lista.length} fotos</small>${c.t}</h2>
        <p class="just">${c.j.map((l) => `<span>${l.map((w) => `<b>${w}</b>`).join("")}</span>`).join("")}</p></header>
      <div class="fila a">${fig(s[0])}<div class="lado">${fig(s[1], sobre(false))}<p class="just it"><span><b>Colección</b><b>${c.t}</b></span><span><b>${c.fecha}</b></span></p></div></div>
      <div class="panel"><span class="pm svg" aria-hidden="true">${LOGO}</span>${fig(s[2])}<span class="pt mono">${c.num} — ${c.t}<br>Self love is the best love</span></div>
      <div class="fila b">${fig(s[3])}${fig(s[4], sobre(true))}</div>
      <div class="mas"><span class="mono">${c.num} ${c.t} · 5 de ${c.lista.length} fotos</span><button type="button" class="btn" data-ver="${c.id}">Ver toda la colección</button></div>`;
    cont.appendChild(sec);
  });

  // Elementos de marca: aparecen al llegar y se mueven a otra velocidad que las fotos
  const els = $$(".el"), portada = $("#portada");
  const io = new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting) { x.target.classList.add("ve"); io.unobserve(x.target); } }), { threshold: 0.05 });
  els.forEach((e) => io.observe(e)); io.observe(portada);
  let tick = false;
  function mover() {
    tick = false;
    if (reduce) return;
    const H = innerHeight;
    els.forEach((e) => {
      const r = e.parentElement.parentElement.getBoundingClientRect();
      if (r.bottom < -H || r.top > H * 2) return;
      const d = (r.top + r.height / 2 - H / 2);
      e.style.transform = `translate3d(0,${(d * +e.dataset.v).toFixed(1)}px,0) rotate(${(d * +e.dataset.v * 0.02).toFixed(2)}deg)`;
    });
  }
  addEventListener("scroll", () => { if (!tick) { tick = true; requestAnimationFrame(mover); } }, { passive: true });
  mover();

  // Contacto
  const cc = window.CHULA_CONTACTO || {};
  let h = "";
  if (cc.instagram) h += `<a class="btn" target="_blank" rel="noopener" href="https://instagram.com/${cc.instagram}">Instagram</a>`;
  if (cc.whatsapp) h += `<a class="btn linea" target="_blank" rel="noopener" href="https://wa.me/${cc.whatsapp}">Escribir por WhatsApp</a>`;
  $("#acc").innerHTML = h;

  // Ver todo
  const indice = $("#indice");
  $("#indice-grupos").innerHTML = COLS.map((c) => `<div class="grupo" id="g-${c.id}"><h3><span>${c.num} ${c.t}</span><span class="mono">${c.lista.length} fotos</span></h3><div class="grilla">${
    c.lista.map((f) => `<button type="button" data-abrir="${idxDe[f.src]}" aria-label="${c.t} ${todas[idxDe[f.src]].n}"><img loading="lazy" src="${src(f, 1)}" alt=""></button>`).join("")}</div></div>`).join("");
  const abrirIndice = (id) => { indice.classList.add("abierto"); indice.setAttribute("aria-hidden", "false"); root.style.overflow = "hidden"; if (id) $(`#g-${id}`).scrollIntoView(); else indice.scrollTop = 0; $(".cerrar-i").focus(); };
  const cerrarIndice = () => { indice.classList.remove("abierto"); indice.setAttribute("aria-hidden", "true"); root.style.overflow = ""; };
  $("#ver-todo").addEventListener("click", () => abrirIndice());
  $(".cerrar-i").addEventListener("click", cerrarIndice);

  // Visor
  const visor = $("#visor"), vImg = $(".esc img", visor);
  let pos = 0, previo = null;
  function pintar() {
    const f = todas[pos];
    vImg.classList.add("carga"); vImg.style.setProperty("--c", f.c);
    const pre = new Image(); pre.onload = () => { vImg.src = pre.src; vImg.classList.remove("carga"); }; pre.src = src(f);
    vImg.alt = `${f.col.t}, foto ${f.n}`;
    $(".v-cap", visor).textContent = `${f.col.num} ${f.col.t} · ${dos(f.n)}/${dos(f.col.lista.length)}`;
    $(".v-tot", visor).textContent = `${pos + 1} de ${todas.length}`;
    [pos - 1, pos + 1].forEach((k) => { if (todas[k]) new Image().src = src(todas[k]); });
  }
  function abrir(i) { previo = document.activeElement; pos = i; pintar(); visor.classList.add("abierto"); visor.setAttribute("aria-hidden", "false"); root.style.overflow = "hidden"; $(".v-cerrar", visor).focus(); }
  function cerrar() { visor.classList.remove("abierto"); visor.setAttribute("aria-hidden", "true"); if (!indice.classList.contains("abierto")) root.style.overflow = ""; previo && previo.focus({ preventScroll: true }); }
  const paso = (d) => { pos = (pos + d + todas.length) % todas.length; pintar(); };
  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-abrir]"); if (a) { abrir(+a.dataset.abrir); return; }
    const v = e.target.closest("[data-ver]"); if (v) abrirIndice(v.dataset.ver);
  });
  $(".v-cerrar", visor).addEventListener("click", cerrar);
  $(".v-ant", visor).addEventListener("click", () => paso(-1));
  $(".v-sig", visor).addEventListener("click", () => paso(1));
  addEventListener("keydown", (e) => {
    if (visor.classList.contains("abierto")) { if (e.key === "Escape") cerrar(); if (e.key === "ArrowRight") paso(1); if (e.key === "ArrowLeft") paso(-1); }
    else if (indice.classList.contains("abierto") && e.key === "Escape") cerrarIndice();
  });
  let tx0 = null;
  visor.addEventListener("touchstart", (e) => { tx0 = e.touches[0].clientX; }, { passive: true });
  visor.addEventListener("touchend", (e) => { if (tx0 === null) return; const dx = e.changedTouches[0].clientX - tx0; tx0 = null; if (Math.abs(dx) > 50) paso(dx < 0 ? 1 : -1); });
})();
