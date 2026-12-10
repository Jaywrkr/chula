// Chula v0.8 — movimiento: scroll suave, textos que entran palabra por palabra, fotos que se revelan con máscara,
// paso entre páginas (la foto viaja de una página a la otra) y elementos de marca detrás de las fotos.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const pag = document.body.dataset.pag;
  const dos = (n) => String(n).padStart(2, "0");
  const src = (f, s) => `/assets/img/${f.src}${s ? "-s" : ""}.webp`;

  // ── Datos: todas las fotos en el mismo orden que el generador
  const COLS = window.CHULA_COLS;
  const todas = [];
  COLS.forEach((c) => c.lista.forEach((f, k) => todas.push({ ...f, col: c, n: k + 1 })));

  // ── Scroll suave
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 4), anchors: { offset: -60 } });
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  const parar = () => lenis && lenis.stop();
  const seguir = () => lenis && lenis.start();

  // ── Partir textos en palabras (títulos) y animar las palabras de los textos justificados
  let n = 0;
  $$("[data-split]").forEach((el) => {
    let i = 0;
    const partir = (nodo) => {
      [...nodo.childNodes].forEach((h) => {
        if (h.nodeType === 3) {
          const frag = document.createDocumentFragment();
          h.textContent.split(/(\s+)/).forEach((w) => {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.append(" "); return; }
            const s = document.createElement("span"); s.className = "w";
            const d = document.createElement("span"); d.textContent = w; d.style.setProperty("--i", i++);
            s.append(d); frag.append(s);
          });
          h.replaceWith(frag);
        } else if (h.nodeType === 1) partir(h);
      });
    };
    el.setAttribute("aria-label", el.textContent.trim());
    partir(el);
    el.setAttribute("data-rev", "");
    n++;
  });
  $$(".just").forEach((p) => $$("b", p).forEach((b, i) => { b.innerHTML = `<i style="--i:${i}">${b.innerHTML}</i>`; }));

  // ── Aparecer al llegar
  const io = new IntersectionObserver((es) => es.forEach((x) => {
    if (x.isIntersecting) { x.target.classList.add("ve"); io.unobserve(x.target); }
  }), { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
  $$("[data-rev], .just, .el").forEach((e) => io.observe(e));
  // título de la colección: entra al cargar
  requestAnimationFrame(() => setTimeout(() => $$(".ch").forEach((e) => e.classList.add("ve")), 80));

  // ── Movimiento ligado al scroll: elementos de marca (parallax) y fotos que crecen
  const els = $$(".el"), crece = $$("[data-crece]"), barra = $("#barra");
  let ultimoY = scrollY;
  function alBajar() {
    const H = innerHeight;
    if (!reduce) {
      els.forEach((e) => {
        const r = e.parentElement.parentElement.getBoundingClientRect();
        if (r.bottom < -H || r.top > H * 2) return;
        const d = r.top + r.height / 2 - H / 2;
        e.style.transform = `translate3d(0,${(d * +e.dataset.v).toFixed(1)}px,0) rotate(${(d * +e.dataset.v * 0.02).toFixed(2)}deg)`;
      });
      crece.forEach((e) => {
        const r = e.getBoundingClientRect();
        if (r.bottom < 0 || r.top > H) return;
        const p = Math.min(1, Math.max(0, (H - r.top) / (H * 0.85)));
        e.style.setProperty("--p", p.toFixed(3));
      });
    }
    // la barra se esconde al bajar y vuelve al subir
    const y = scrollY;
    if (barra) barra.classList.toggle("oculta", y > ultimoY && y > innerHeight * 0.9 && !$(".abierto"));
    ultimoY = y;
  }
  if (lenis) lenis.on("scroll", alBajar); else addEventListener("scroll", alBajar, { passive: true });
  addEventListener("resize", alBajar);
  crece.forEach((e) => e.style.setProperty("--p", reduce ? 1 : 0));
  alBajar();

  // ── Lista de colecciones con foto flotante
  const flota = $("#flota"), lista = $("#lista");
  if (lista) {
    const porSrc = Object.fromEntries(todas.map((f) => [f.src, f]));
    lista.addEventListener("pointerover", (e) => {
      const a = e.target.closest("a"); if (!a) return;
      $("img", flota).src = src(porSrc[a.dataset.p], 1); flota.classList.add("on");
    });
    lista.addEventListener("pointermove", (e) => {
      const r = $("#colecciones").getBoundingClientRect();
      flota.style.top = `${e.clientY - r.top}px`;
      flota.style.left = `${Math.min(Math.max(e.clientX - r.left + 120, 200), r.width - 200)}px`;
    });
    lista.addEventListener("pointerleave", () => flota.classList.remove("on"));
    // al entrar a una colección desde la lista, la foto flotante es la que viaja a la otra página
    lista.addEventListener("click", (e) => {
      const a = e.target.closest("a[data-col]"); if (!a || !flota.classList.contains("on")) return;
      const nombre = `foto-${a.dataset.col}`;
      $$(`[style*="${nombre}"]`).forEach((x) => (x.style.viewTransitionName = "none"));
      flota.style.viewTransitionName = nombre;
    });
  }

  // ── Paso entre páginas: si el navegador no tiene transición entre páginas, una cortina roja
  const conVT = "onpageswap" in window;
  if (!conVT && !reduce) {
    const cort = $(".cortina");
    if (sessionStorage.getItem("chula-cortina")) {
      sessionStorage.removeItem("chula-cortina");
      cort.classList.add("cubre");
      requestAnimationFrame(() => requestAnimationFrame(() => { cort.classList.remove("cubre"); cort.classList.add("sale"); }));
    }
    document.addEventListener("click", (e) => {
      const a = e.target.closest("a[href^='/']");
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey || a.target) return;
      const u = new URL(a.href);
      if (u.pathname === location.pathname) return;
      e.preventDefault();
      sessionStorage.setItem("chula-cortina", "1");
      cort.classList.remove("sale"); cort.classList.add("entra");
      setTimeout(() => (location.href = a.href), 520);
    });
    addEventListener("pageshow", (e) => { if (e.persisted) cort.classList.remove("entra", "cubre"); });
  }

  // ── Contacto
  const cc = window.CHULA_CONTACTO || {};
  let h = "";
  if (cc.instagram) h += `<a class="btn" target="_blank" rel="noopener" href="https://instagram.com/${cc.instagram}">Instagram</a>`;
  if (cc.whatsapp) h += `<a class="btn linea" target="_blank" rel="noopener" href="https://wa.me/${cc.whatsapp}">Escribir por WhatsApp</a>`;
  $("#acc").innerHTML = h;

  // ── Ver todo (cuadrícula de todas las fotos)
  const indice = $("#indice");
  $("#indice-grupos").innerHTML = COLS.map((c) => `<div class="grupo" id="g-${c.id}"><h3><span>${c.num} ${c.t}</span><a class="mono" href="/${c.id}/">Abrir colección →</a></h3><div class="grilla">${
    c.lista.map((f) => { const i = todas.findIndex((x) => x.src === f.src); return `<button type="button" data-abrir="${i}" aria-label="${c.t} ${todas[i].n}"><img loading="lazy" src="${src(f, 1)}" alt=""></button>`; }).join("")}</div></div>`).join("");
  const abrirIndice = (id) => { indice.classList.add("abierto"); indice.setAttribute("aria-hidden", "false"); root.style.overflow = "hidden"; parar(); if (id) $(`#g-${id}`).scrollIntoView(); else indice.scrollTop = 0; $(".cerrar-i").focus(); };
  const cerrarIndice = () => { indice.classList.remove("abierto"); indice.setAttribute("aria-hidden", "true"); root.style.overflow = ""; seguir(); };
  $("#ver-todo").addEventListener("click", () => abrirIndice(pag !== "home" ? pag : ""));
  $(".cerrar-i").addEventListener("click", cerrarIndice);

  // ── Visor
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
  function abrir(i) { previo = document.activeElement; pos = i; pintar(); visor.classList.add("abierto"); visor.setAttribute("aria-hidden", "false"); root.style.overflow = "hidden"; parar(); $(".v-cerrar", visor).focus(); }
  function cerrar() { visor.classList.remove("abierto"); visor.setAttribute("aria-hidden", "true"); if (!indice.classList.contains("abierto")) { root.style.overflow = ""; seguir(); } previo && previo.focus({ preventScroll: true }); }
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
