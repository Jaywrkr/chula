// Chula v0.9 — cursor propio, sonido del obturador opcional, movimiento: scroll suave, textos que entran palabra por palabra, fotos que se revelan con máscara,
// paso entre páginas (la foto viaja de una página a la otra) y elementos de marca detrás de las fotos.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const pag = document.body.dataset.pag;
  const dos = (n) => String(n).padStart(2, "0");
  const src = (f, s) => `/assets/img/${f.src}${s ? "-s" : ""}.webp`;
  const grande = (f) => `/assets/img/${f.src}${innerWidth * (devicePixelRatio || 1) > 1700 ? "-xl" : ""}.webp`;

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
  // mientras la pantalla de carga está puesta, no se baja
  if (lenis && root.classList.contains("cargando")) {
    parar();
    new MutationObserver((m, o) => { if (!root.classList.contains("cargando")) { seguir(); o.disconnect(); } }).observe(root, { attributes: true, attributeFilter: ["class"] });
  }

  // ── Sonido del obturador (apagado por defecto; se recuerda en este navegador)
  const SON = { on: false, ctx: null, ruido: null, ult: 0 };
  const btnSon = $("#sonido");
  const guardar = (v) => { try { localStorage.setItem("chula-sonido", v ? "1" : "0"); } catch (e) {} };
  function preparar() {
    if (SON.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    SON.ctx = new AC();
    const n = Math.floor(SON.ctx.sampleRate * 0.05);
    SON.ruido = SON.ctx.createBuffer(1, n, SON.ctx.sampleRate);
    const d = SON.ruido.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
  }
  function golpe(t, vol, frec) {
    const c = SON.ctx, src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    src.buffer = SON.ruido; f.type = "bandpass"; f.frequency.value = frec; f.Q.value = 0.9;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
    src.connect(f).connect(g).connect(c.destination); src.start(t);
  }
  SON.clic = () => {
    if (!SON.on || !SON.ctx) return;
    const ahora = performance.now(); if (ahora - SON.ult < 60) return; SON.ult = ahora;
    const t = SON.ctx.currentTime;
    golpe(t, 0.5, 3200 + Math.random() * 600); golpe(t + 0.038, 0.28, 1900 + Math.random() * 300);
  };
  function ponerSonido(v) {
    SON.on = v; btnSon.setAttribute("aria-pressed", v); btnSon.classList.toggle("on", v);
    $(".sn-t", btnSon).textContent = v ? "Sonido sí" : "Sonido";
  }
  btnSon.addEventListener("click", () => {
    preparar(); if (SON.ctx && SON.ctx.state === "suspended") SON.ctx.resume();
    ponerSonido(!SON.on); guardar(SON.on); SON.clic();
  });
  try { if (localStorage.getItem("chula-sonido") === "1") {
    ponerSonido(true);
    // el navegador pide un gesto antes de sonar: se prepara con el primer toque o clic
    addEventListener("pointerdown", () => { preparar(); SON.ctx && SON.ctx.resume(); }, { once: true });
  } } catch (e) {}
  window.CHULA_SONIDO = SON;

  // ── Cursor propio (solo con mouse)
  if (matchMedia("(pointer:fine)").matches && !reduce) {
    const cur = document.createElement("div");
    cur.className = "cur"; cur.setAttribute("aria-hidden", "true"); cur.innerHTML = '<span class="cur-t"></span>';
    document.body.append(cur); root.classList.add("con-cursor");
    const ETQ = [[".obt-pin", "◀ Dispara ▶"], [".cap, .lista a[data-col]", "Entrar"], [".sig", "Siguiente"], [".f, .ch-foto, .indice .grilla button", "Ver"]];
    let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y, visto = false;
    addEventListener("pointermove", (e) => {
      x = e.clientX; y = e.clientY;
      if (!visto) { visto = true; cx = x; cy = y; cur.classList.add("ve"); }
      const t = e.target;
      let etq = "";
      for (const [sel, txt] of ETQ) if (t.closest && t.closest(sel)) { etq = txt; break; }
      cur.classList.toggle("txt", !!etq);
      cur.classList.toggle("link", !etq && !!(t.closest && t.closest("a, button")));
      cur.classList.toggle("osc", !!(t.closest && t.closest(".obt-pin, .panel, .collab, .cortina, .pie")));
      if (etq) $(".cur-t", cur).textContent = etq;
    }, { passive: true });
    document.addEventListener("pointerleave", () => cur.classList.remove("ve"));
    addEventListener("pointerdown", () => cur.classList.add("pres"));
    addEventListener("pointerup", () => cur.classList.remove("pres"));
    const seguirCur = () => { cx += (x - cx) * 0.22; cy += (y - cy) * 0.22; cur.style.transform = `translate3d(${cx}px,${cy}px,0)`; requestAnimationFrame(seguirCur); };
    requestAnimationFrame(seguirCur);
  }

  // sonido al entrar a otra página
  document.addEventListener("click", (e) => { const a = e.target.closest("a[href^='/']"); if (a) SON.clic(); }, true);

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
  const els = $$(".el"), crece = $$("[data-crece]"), barra = $("#barra"), sellos = $$(".sello"), piezas = $$(".pz").map((e) => ((e._v = parseFloat(getComputedStyle(e).getPropertyValue("--v")) || 0), e));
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
      piezas.forEach((e) => {
        const r = e.parentElement.getBoundingClientRect();
        if (r.bottom < -H || r.top > H * 2) return;
        const d = r.top + r.height / 2 - H / 2;
        e.style.setProperty("--y", (d * e._v).toFixed(1));
      });
      sellos.forEach((e) => {
        const r = e.getBoundingClientRect();
        if (r.bottom < 0 || r.top > H) return;
        e.style.transform = `rotate(${((r.top - H / 2) * 0.035).toFixed(2)}deg)`;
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
    // con margen: solo cambia tras 12 px seguidos en una dirección, y al llegar al final no se mueve
    // (antes el rebote del scroll al final la hacía temblar)
    const fin = document.documentElement.scrollHeight - innerHeight - 4;
    const dy = y - ultimoY;
    if (barra && Math.abs(dy) >= 12 && y < fin) {
      const ocultar = dy > 0 && y > innerHeight * 0.9 && !$(".abierto");
      if (ocultar !== barra.classList.contains("oculta")) barra.classList.toggle("oculta", ocultar);
      ultimoY = y;
    } else if (y <= innerHeight * 0.9) { barra && barra.classList.remove("oculta"); ultimoY = y; }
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
  if (!h) $("#pie-contacto").hidden = true;

  // ── Pie: volver arriba y sellos que quedan al pasar el mouse (o tocar)
  $("#arriba").addEventListener("click", () => { if (lenis) lenis.scrollTo(0, { duration: 2 }); else scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); });
  const capa = $("#pie-sellos"), pie = $(".pie");
  const PZS = [["insignia-c", 0.92], ["insignia-estrella", 1], ["insignia-corazon", 0.789], ["estrella-s", 1], ["corazon-sagrado", 0.729], ["c", 0.884]];
  let px0 = null, py0 = null, k = 0;
  function sellar(x, y) {
    const r = pie.getBoundingClientRect();
    const [n, ar] = PZS[k++ % PZS.length];
    const i = document.createElement("i");
    i.style.cssText = `left:${x - r.left}px;top:${y - r.top}px;--mask:url(/assets/arte/${n}.webp);--ar:${ar};--w:${50 + Math.random() * 60}px;--r:${(Math.random() * 50 - 25).toFixed(0)}deg`;
    capa.append(i);
    setTimeout(() => i.remove(), 1900);
    while (capa.children.length > 16) capa.firstChild.remove();
    SON.clic();
  }
  if (!reduce) {
    pie.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      if (px0 === null || Math.hypot(e.clientX - px0, e.clientY - py0) > 110) { sellar(e.clientX, e.clientY); px0 = e.clientX; py0 = e.clientY; }
    });
    pie.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse" && !e.target.closest("a,button")) sellar(e.clientX, e.clientY); });
  }

  // ── Ver todo (cuadrícula de todas las fotos)
  const indice = $("#indice");
  let indiceListo = false;
  const armarIndice = () => { if (indiceListo) return; indiceListo = true; $("#indice-grupos").innerHTML = COLS.map((c) => `<div class="grupo" id="g-${c.id}"><h3><span>${c.num} ${c.t}</span><a class="mono" href="/${c.id}/">Abrir colección →</a></h3><div class="grilla">${
    c.lista.map((f) => { const i = todas.findIndex((x) => x.src === f.src); return `<button type="button" data-abrir="${i}" aria-label="${c.t} ${todas[i].n}"><img loading="lazy" src="${src(f, 1)}" alt=""></button>`; }).join("")}</div></div>`).join(""); };
  const abrirIndice = (id) => { armarIndice(); indice.classList.add("abierto"); indice.setAttribute("aria-hidden", "false"); root.style.overflow = "hidden"; parar(); if (id) $(`#g-${id}`).scrollIntoView(); else indice.scrollTop = 0; $(".cerrar-i").focus(); };
  const cerrarIndice = () => { indice.classList.remove("abierto"); indice.setAttribute("aria-hidden", "true"); root.style.overflow = ""; seguir(); };
  $("#ver-todo").addEventListener("click", () => abrirIndice(pag !== "home" ? pag : ""));
  $(".cerrar-i").addEventListener("click", cerrarIndice);

  // ── Visor
  const visor = $("#visor"), vImg = $(".esc img", visor);
  let pos = 0, previo = null;
  function pintar() {
    const f = todas[pos];
    vImg.classList.add("carga"); vImg.style.setProperty("--c", f.c);
    const pre = new Image(); pre.onload = () => { vImg.src = pre.src; vImg.classList.remove("carga"); }; pre.src = grande(f);
    vImg.alt = `${f.col.t}, foto ${f.n}`;
    $(".v-cap", visor).textContent = `${f.col.num} ${f.col.t} · ${dos(f.n)}/${dos(f.col.lista.length)}`;
    $(".v-tot", visor).textContent = `${pos + 1} de ${todas.length}`;
    [pos - 1, pos + 1].forEach((k) => { if (todas[k]) new Image().src = grande(todas[k]); });
  }
  function abrir(i) { previo = document.activeElement; pos = i; pintar(); visor.classList.add("abierto"); visor.setAttribute("aria-hidden", "false"); root.style.overflow = "hidden"; parar(); $(".v-cerrar", visor).focus(); }
  function cerrar() { visor.classList.remove("abierto"); visor.setAttribute("aria-hidden", "true"); if (!indice.classList.contains("abierto")) { root.style.overflow = ""; seguir(); } previo && previo.focus({ preventScroll: true }); }
  const paso = (d) => { pos = (pos + d + todas.length) % todas.length; pintar(); SON.clic(); };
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
