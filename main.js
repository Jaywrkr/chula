// Chula — galería. Sin dependencias.
(() => {
  const FOTOS = window.CHULA_FOTOS;
  const CAPS = [
    { id: "calle", num: "01", t: "Calle", jp: "街", acc: "var(--amarillo)", fecha: "Sesión I · Jul 2023",
      p: "Grafiti, una puerta azul, una tienda de películas y una librería que ya no cabe en sí misma." },
    { id: "azulejo", num: "02", t: "Azulejo", jp: "タイル", acc: "var(--magenta)", fecha: "Sesión II · Jul 2023",
      p: "Una pared de azulejos dibujados a mano y prendas que parecen salir del mismo dibujo." },
    { id: "estudio", num: "03", t: "Estudio", jp: "スタジオ", acc: "var(--morado)", fecha: "Sesión III · Nov 2023",
      p: "Fondo crema y nada que distraiga. Solo la ropa y quien la lleva." },
  ];
  // Ritmo editorial: alto y alineación en escritorio, ancho y lado en celular.
  const RITMO = [
    { h: "74%", al: "flex-start", wm: "84%", lado: "" },
    { h: "54%", al: "flex-end", wm: "62%", lado: "d" },
    { h: "66%", al: "center", wm: "74%", lado: "c" },
    { h: "80%", al: "flex-end", wm: "88%", lado: "" },
    { h: "50%", al: "flex-start", wm: "58%", lado: "d" },
    { h: "70%", al: "center", wm: "78%", lado: "" },
  ];
  const $ = (s, r = document) => r.querySelector(s);
  const todas = []; // para el visor
  const src = (f, s) => `assets/img/${f.src}${s ? "-s" : ""}.webp`;

  const hero = FOTOS.hero[0];
  todas.push({ ...hero, cap: "portada", acc: "var(--tinta)", t: "Portada" });
  const ph = $("#portada-foto");
  ph.style.setProperty("--c", hero.c);
  ph.querySelector("img").srcset = `${src(hero, 1)} 800w, ${src(hero)} 1800w`;
  ph.querySelector("button").addEventListener("click", () => abrir(0));

  // Capítulos
  const main = $("#capitulos");
  CAPS.forEach((c, ci) => {
    const lista = FOTOS[c.id];
    const sec = document.createElement("section");
    sec.className = "cap"; sec.id = c.id; sec.dataset.acc = c.acc;
    sec.style.setProperty("--acento", c.acc);
    sec.innerHTML = `<div class="pin"><div class="track">
      <header class="cab-cap">
        <div class="num">${c.num}</div>
        <div style="display:grid;gap:22px">
          <h2>${c.t}<span class="vert" lang="ja">${c.jp}</span></h2>
          <p>${c.p}</p>
          <div class="meta mono"><i></i>${c.fecha}<span>·</span>${lista.length} fotos</div>
        </div>
      </header></div></div>`;
    const track = $(".track", sec);
    lista.forEach((f, i) => {
      const r = RITMO[(i + ci * 2) % RITMO.length];
      const idx = todas.length;
      todas.push({ ...f, cap: c.t, acc: c.acc, n: i + 1, de: lista.length });
      const fig = document.createElement("figure");
      fig.className = `foto ${r.lado}`;
      const ar = `${f.w} / ${f.h}`;
      const horiz = f.w > f.h;
      fig.style.cssText = `--ar:${ar};--c:${f.c};--h:${horiz ? "48%" : r.h};--al:${r.al};--wm:${horiz ? "100%" : r.wm}`;
      fig.innerHTML = `<div class="marco"><img loading="lazy" decoding="async" alt="${c.t}, foto ${i + 1} de ${lista.length}"
        srcset="${src(f, 1)} 800w, ${src(f)} 1800w" sizes="(min-width:900px) 46vw, 88vw" src="${src(f, 1)}"></div>
        <figcaption class="mono"><span class="i">${String(i + 1).padStart(2, "0")} / ${String(lista.length).padStart(2, "0")}</span><span>${c.t}</span></figcaption>
        <button aria-label="Ver foto ${i + 1} de ${c.t} en grande"></button>`;
      $("button", fig).addEventListener("click", () => abrir(idx));
      track.appendChild(fig);
    });
    const sig = CAPS[ci + 1];
    const fin = document.createElement("div");
    fin.className = "fin-cap";
    fin.innerHTML = sig
      ? `<span class="vert" lang="ja">${sig.jp}</span><span class="mono">Sigue · ${sig.num} ${sig.t}</span>`
      : `<span class="vert" lang="ja">美ら</span><span class="mono">Fin del rollo</span>`;
    track.appendChild(fin);
    main.appendChild(sec);
  });

  // Aparición
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("ve"); io.unobserve(e.target); }
  }), { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
  document.querySelectorAll(".foto").forEach((f) => io.observe(f));

  // Rollo horizontal en escritorio
  const caps = [...document.querySelectorAll(".cap")];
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
  const barra = $(".barra");
  const botones = [...document.querySelectorAll(".cab nav button")];
  let ticking = false;
  function mover() {
    ticking = false;
    const y = scrollY;
    let activo = -1;
    medidas.forEach((m, i) => {
      const sec = caps[i];
      const top = sec.offsetTop, alto = sec.offsetHeight;
      if (y + innerHeight * 0.5 >= top && y + innerHeight * 0.5 < top + alto) activo = i;
      if (!m) return;
      const p = Math.min(1, Math.max(0, (y - top) / (alto - innerHeight || 1)));
      m.track.style.transform = `translate3d(${-p * m.dist}px,0,0)`;
    });
    botones.forEach((b, i) => b.setAttribute("aria-current", i === activo ? "true" : "false"));
    const prog = y / (document.documentElement.scrollHeight - innerHeight || 1);
    barra.style.transform = `scaleX(${prog})`;
    barra.style.background = activo >= 0 ? CAPS[activo].acc : "var(--tinta)";
  }
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(mover); } }, { passive: true });
  addEventListener("resize", medir);
  mq.addEventListener("change", medir);
  addEventListener("load", medir);
  medir();
  botones.forEach((b, i) => b.addEventListener("click", () => {
    scrollTo({ top: caps[i].offsetTop + (mq.matches ? 2 : -40), behavior: "smooth" });
  }));
  $(".cab .ico").addEventListener("click", (e) => { e.preventDefault(); scrollTo({ top: 0, behavior: "smooth" }); });

  // Visor
  const visor = $("#visor"), vImg = $("img", visor);
  let actual = 0, previo = null;
  function pintar() {
    const f = todas[actual];
    visor.style.setProperty("--acento", f.acc);
    vImg.classList.add("carga");
    vImg.style.setProperty("--c", f.c);
    const pre = new Image();
    pre.onload = () => { vImg.src = pre.src; vImg.classList.remove("carga"); };
    pre.src = src(f);
    vImg.alt = f.cap === "portada" ? "Portada de Chula" : `${f.cap}, foto ${f.n} de ${f.de}`;
    $(".v-cap", visor).textContent = f.n ? `${f.cap} · ${String(f.n).padStart(2, "0")} / ${String(f.de).padStart(2, "0")}` : "Chula · Portada";
    $(".v-tot", visor).textContent = `${actual + 1} de ${todas.length}`;
    [actual - 1, actual + 1].forEach((k) => { if (todas[k]) new Image().src = src(todas[k]); });
  }
  function abrir(i) {
    previo = document.activeElement; actual = i; pintar();
    visor.classList.add("abierto"); visor.setAttribute("aria-hidden", "false");
    document.documentElement.style.overflow = "hidden";
    $(".v-cerrar", visor).focus();
  }
  function cerrar() {
    visor.classList.remove("abierto"); visor.setAttribute("aria-hidden", "true");
    document.documentElement.style.overflow = "";
    previo && previo.focus({ preventScroll: true });
  }
  const paso = (d) => { actual = (actual + d + todas.length) % todas.length; pintar(); };
  $(".v-cerrar", visor).addEventListener("click", cerrar);
  $(".v-ant", visor).addEventListener("click", () => paso(-1));
  $(".v-sig", visor).addEventListener("click", () => paso(1));
  addEventListener("keydown", (e) => {
    if (!visor.classList.contains("abierto")) return;
    if (e.key === "Escape") cerrar();
    if (e.key === "ArrowRight") paso(1);
    if (e.key === "ArrowLeft") paso(-1);
  });
  let x0 = null;
  visor.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  visor.addEventListener("touchend", (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) paso(dx < 0 ? 1 : -1);
  });
})();
