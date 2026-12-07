// Chula — Línea Chula. Sin dependencias.
(() => {
  const FOTOS = window.CHULA_FOTOS;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;

  // Estaciones de la Línea Chula
  const EST = [
    { id: "inicio", cod: "C00", t: "Entrada", kana: "入口", c: "var(--lima)" },
    { id: "calle", cod: "C01", t: "Calle", kana: "カジェ", c: "var(--amarillo)", fecha: "Sesión I · Jul 2023",
      p: "Grafiti, una puerta azul, una tienda de películas y una librería que ya no cabe en sí misma." },
    { id: "azulejo", cod: "C02", t: "Azulejo", kana: "アスレホ", c: "var(--magenta)", fecha: "Sesión II · Jul 2023",
      p: "Una pared de azulejos dibujados a mano y prendas que parecen salir del mismo dibujo." },
    { id: "estudio", cod: "C03", t: "Estudio", kana: "エストゥディオ", c: "var(--cian)", fecha: "Sesión III · Nov 2023",
      p: "Fondo crema y nada que distraiga. Solo la ropa y quien la lleva." },
    { id: "glam", cod: "C04", t: "Líneas", kana: "乗換", c: "var(--morado)" },
    { id: "fin", cod: "C05", t: "Fin", kana: "終点", c: "var(--verde)" },
  ];
  const RITMO = [
    { h: "76%", al: "flex-start", wm: "86%", lado: "" },
    { h: "56%", al: "flex-end", wm: "62%", lado: "d" },
    { h: "68%", al: "center", wm: "74%", lado: "c" },
    { h: "82%", al: "flex-end", wm: "88%", lado: "" },
    { h: "52%", al: "flex-start", wm: "58%", lado: "d" },
    { h: "70%", al: "center", wm: "78%", lado: "" },
  ];
  const src = (f, s) => `/assets/img/${f.src}${s ? "-s" : ""}.webp`;
  const dos = (n) => String(n).padStart(2, "0");
  const todas = [];

  // Portada
  const hero = FOTOS.hero[0];
  todas.push({ ...hero, est: EST[0], n: 0, de: 0 });
  $("#portada-foto button").addEventListener("click", () => abrir(0));
  $("#ruta").innerHTML = EST.slice(1, 4).map((e) =>
    `<button type="button" data-ir="${e.id}" style="--c:${e.c}"><b>${e.cod}</b>${e.t}</button>`).join("");

  // Estaciones con fotos
  const cont = $("#capitulos");
  [1, 2, 3].forEach((k, ci) => {
    const e = EST[k], ant = EST[k - 1], sig = EST[k + 1];
    const lista = FOTOS[e.id];
    const sec = document.createElement("section");
    sec.className = "cap"; sec.id = e.id;
    sec.style.setProperty("--acento", e.c);
    sec.innerHTML = `<div class="pin"><div class="track">
      <header class="cartel">
        <div class="placa" role="img" aria-label="Estación ${e.t}">
          <div class="cuerpo">
            <span class="cod">C<small>${e.cod.slice(1)}</small></span>
            <span class="kana" lang="ja">${e.kana}</span>
            <span class="rom">${e.t}</span>
          </div>
          <div class="vecinas"><span>← ${ant.t}<span class="jp" lang="ja">${ant.kana}</span></span><span>${sig.t} →<span class="jp" lang="ja">${sig.kana}</span></span></div>
        </div>
        <h2 class="sr" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">${e.t}</h2>
        <p>${e.p}</p>
        <div class="meta mono"><i></i>${e.fecha}<span>·</span>${lista.length} fotos</div>
      </header></div></div>`;
    const track = $(".track", sec);
    lista.forEach((f, i) => {
      const r = RITMO[(i + ci * 2) % RITMO.length];
      const idx = todas.length;
      todas.push({ ...f, est: e, n: i + 1, de: lista.length });
      const horiz = f.w > f.h;
      const fig = document.createElement("figure");
      fig.className = `foto ${r.lado}`;
      fig.style.cssText = `--ar:${f.w} / ${f.h};--c:${f.c};--h:${horiz ? "50%" : r.h};--al:${r.al};--wm:${horiz ? "100%" : r.wm}`;
      fig.innerHTML = `<div class="marco"><img loading="lazy" decoding="async" alt="${e.t}, foto ${i + 1} de ${lista.length}"
        srcset="${src(f, 1)} 800w, ${src(f)} 1800w" sizes="(min-width:900px) 46vw, 88vw" src="${src(f, 1)}"></div>
        <figcaption class="mono"><span class="i">${e.cod} · ${dos(i + 1)} / ${dos(lista.length)}</span><span>${e.t}</span></figcaption>
        <button aria-label="Ver foto ${i + 1} de ${e.t} en grande"></button>`;
      $("button", fig).addEventListener("click", () => abrir(idx));
      track.appendChild(fig);
    });
    const fin = document.createElement("div");
    fin.className = "fin-cap mono";
    fin.innerHTML = `<span class="jp" lang="ja">${sig.kana}</span><span class="flecha">→</span><span>Próxima: ${sig.t}</span>`;
    track.appendChild(fin);
    cont.appendChild(sec);
  });

  // Contacto
  const c = window.CHULA_CONTACTO || {};
  let h = "";
  if (c.instagram) h += `<a class="btn" target="_blank" rel="noopener" href="https://instagram.com/${c.instagram}">Instagram</a>`;
  if (c.whatsapp) h += `<a class="btn" target="_blank" rel="noopener" href="https://wa.me/${c.whatsapp}">Escribir por WhatsApp</a>`;
  $("#contacto").innerHTML = h;

  // Neón de entrada y de cierre
  const intro = $(".intro"), neon = $(".intro .neon");
  const prender = () => {
    neon.classList.add("on");
    setTimeout(() => { neon.classList.add("vivo"); intro.classList.add("listo"); }, reduce ? 0 : 2000);
  };
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => setTimeout(prender, 250));
  const lema = $(".cierre .lema");
  new IntersectionObserver((es, o) => es.forEach((x) => {
    if (x.isIntersecting) { lema.classList.add("on"); o.disconnect(); }
  }), { threshold: 0.5 }).observe(lema);

  // Aparición en celular
  const io = new IntersectionObserver((es) => es.forEach((x) => {
    if (x.isIntersecting) { x.target.classList.add("ve"); io.unobserve(x.target); }
  }), { rootMargin: "0px 0px -8% 0px", threshold: 0.1 });
  $$(".foto").forEach((f) => io.observe(f));

  // Rollo horizontal (escritorio): la ventana del tren
  const caps = $$(".cap");
  const mq = matchMedia("(min-width:900px)");
  let medidas = [];
  function medir() {
    medidas = caps.map((sec) => {
      const track = $(".track", sec);
      if (!mq.matches) { sec.style.height = ""; track.style.transform = ""; return null; }
      const dist = Math.max(0, track.scrollWidth - innerWidth);
      sec.style.height = `${dist + innerHeight}px`;
      return { sec, track, dist };
    });
    mover();
  }

  // Línea de metro
  const via = $("#via");
  const secs = EST.map((e) => document.getElementById(e.id));
  EST.forEach((e, i) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "est"; b.dataset.ir = e.id;
    b.style.cssText = `left:${(i / (EST.length - 1)) * 100}%;--c:${e.c}`;
    b.innerHTML = `<i></i><span>${e.cod} ${e.t}</span>`;
    b.setAttribute("aria-label", `Ir a ${e.t}`);
    via.appendChild(b);
  });
  const ests = $$(".metro .est");
  let actual = -1;
  function mover() {
    const y = scrollY, H = innerHeight;
    medidas.forEach((m) => {
      if (!m) return;
      const top = m.sec.offsetTop, alto = m.sec.offsetHeight;
      const p = Math.min(1, Math.max(0, (y - top) / (alto - H || 1)));
      m.track.style.transform = `translate3d(${-p * m.dist}px,0,0)`;
    });
    // progreso por tramos entre estaciones
    const tops = secs.map((s) => s.offsetTop);
    const finDoc = root.scrollHeight - H;
    let i = 0;
    while (i < tops.length - 1 && y + H * 0.4 >= tops[i + 1]) i++;
    const desde = i === 0 ? 0 : tops[i] - H * 0.4;
    const hasta = i < tops.length - 1 ? tops[i + 1] - H * 0.4 : finDoc;
    const frac = i === tops.length - 1 ? 1 : Math.min(1, Math.max(0, (y - desde) / (hasta - desde || 1)));
    const p = ((i + frac) / (EST.length - 1)) * 100;
    via.style.setProperty("--p", `${p}%`);
    $(".metro .hecho").style.setProperty("--p", `${p}%`);
    if (i !== actual) {
      actual = i;
      const e = EST[i];
      root.style.setProperty("--acento", e.c);
      $("#m-cod").textContent = e.cod;
      $("#m-nom").textContent = e.t;
      ests.forEach((b, k) => b.classList.toggle("aqui", k === i));
    }
  }
  let tick = false;
  addEventListener("scroll", () => { if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; mover(); }); } }, { passive: true });
  addEventListener("resize", medir);
  mq.addEventListener("change", medir);
  addEventListener("load", medir);
  medir();
  document.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-ir]");
    if (!b) return;
    const s = document.getElementById(b.dataset.ir);
    scrollTo({ top: s.id === "inicio" ? 0 : s.offsetTop + (mq.matches && s.classList.contains("cap") ? 2 : -20), behavior: reduce ? "auto" : "smooth" });
  });
  $(".cab .ico").addEventListener("click", (ev) => { ev.preventDefault(); scrollTo({ top: 0, behavior: "smooth" }); });

  // Cursor estrella
  if (root.classList.contains("raton")) {
    const cur = $(".cursor");
    let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;
    addEventListener("pointermove", (ev) => {
      mx = ev.clientX; my = ev.clientY;
      cur.classList.toggle("ver", !!ev.target.closest(".foto"));
    }, { passive: true });
    (function loop() {
      cx += (mx - cx) * 0.22; cy += (my - cy) * 0.22;
      cur.style.transform = `translate3d(${cx}px,${cy}px,0)`;
      requestAnimationFrame(loop);
    })();
  }

  // Visor con etiqueta
  const visor = $("#visor"), vImg = $(".esc img", visor);
  let pos = 0, previo = null;
  function pintar() {
    const f = todas[pos], e = f.est;
    visor.style.setProperty("--acento", e.c);
    $(".etiqueta", visor).style.setProperty("--e", e.c);
    vImg.classList.add("carga");
    vImg.style.setProperty("--c", f.c);
    const pre = new Image();
    pre.onload = () => { vImg.src = pre.src; vImg.classList.remove("carga"); };
    pre.src = src(f);
    vImg.alt = f.n ? `${e.t}, foto ${f.n} de ${f.de}` : "Portada de Chula";
    $(".v-cap", visor).textContent = f.n ? `${e.cod} · ${e.t}` : "C00 · Portada";
    $(".v-dato", visor).textContent = f.n ? `${e.cod} ${e.t} · Foto ${dos(f.n)}/${dos(f.de)}` : "C00 Portada · Foto 00";
    $(".v-tot", visor).textContent = `${pos + 1} de ${todas.length}`;
    [pos - 1, pos + 1].forEach((k) => { if (todas[k]) new Image().src = src(todas[k]); });
  }
  function abrir(i) {
    previo = document.activeElement; pos = i; pintar();
    visor.classList.add("abierto"); visor.setAttribute("aria-hidden", "false");
    root.style.overflow = "hidden";
    $(".v-cerrar", visor).focus();
  }
  function cerrar() {
    visor.classList.remove("abierto"); visor.setAttribute("aria-hidden", "true");
    root.style.overflow = "";
    previo && previo.focus({ preventScroll: true });
  }
  const paso = (d) => { pos = (pos + d + todas.length) % todas.length; pintar(); };
  $(".v-cerrar", visor).addEventListener("click", cerrar);
  $(".v-ant", visor).addEventListener("click", () => paso(-1));
  $(".v-sig", visor).addEventListener("click", () => paso(1));
  addEventListener("keydown", (ev) => {
    if (!visor.classList.contains("abierto")) return;
    if (ev.key === "Escape") cerrar();
    if (ev.key === "ArrowRight") paso(1);
    if (ev.key === "ArrowLeft") paso(-1);
  });
  let x0 = null;
  visor.addEventListener("touchstart", (ev) => { x0 = ev.touches[0].clientX; }, { passive: true });
  visor.addEventListener("touchend", (ev) => {
    if (x0 === null) return;
    const dx = ev.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) paso(dx < 0 ? 1 : -1);
  });
})();
