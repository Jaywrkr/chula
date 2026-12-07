// Chula — galería térmica. Estructura, visor, "Ver todo", contador y símbolos de la entrada.
(() => {
  const F = window.CHULA_FOTOS;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const dos = (n) => String(n).padStart(2, "0");
  const src = (f, s) => `/assets/img/${f.src}${s ? "-s" : ""}.webp`;

  const CAPS = [
    { id: "calle", num: "01", t: "Calle", fecha: "Julio 2023", fotos: [...F.hero, ...F.calle],
      p: "Grafiti, una puerta azul, una tienda de películas y una librería que ya no cabe en sí misma." },
    { id: "azulejo", num: "02", t: "Azulejo", fecha: "Julio 2023", fotos: F.azulejo,
      p: "Una pared de azulejos dibujados a mano y prendas que parecen salir del mismo dibujo." },
    { id: "estudio", num: "03", t: "Estudio", fecha: "Noviembre 2023", fotos: F.estudio,
      p: "Fondo crema y nada que distraiga. Solo la ropa y quien la lleva." },
  ];
  const todas = [];
  const PATRON = ["r1a", "r2", "r1b", "r3"];
  const CUANTAS = { r1a: 1, r1b: 1, r2: 2, r3: 3, rh: 1 };

  const cont = $("#capitulos");
  CAPS.forEach((c) => {
    const sec = document.createElement("section");
    sec.className = "cap"; sec.id = c.id;
    sec.innerHTML = `<header class="cap-cab">
        <span class="num">${c.num}</span><h2>${c.t}</h2><p>${c.p}</p>
        <div class="meta mono"><span>${c.fecha}</span><span>${c.fotos.length} fotos</span></div>
      </header>`;
    let i = 0, k = 0;
    const lista = c.fotos;
    while (i < lista.length) {
      let tipo = lista[i].w > lista[i].h ? "rh" : PATRON[k++ % PATRON.length];
      let n = CUANTAS[tipo];
      // una foto horizontal no entra en par o trío: se queda sola
      const grupo = [];
      for (let j = 0; j < n && i < lista.length; j++) {
        if (j > 0 && lista[i].w > lista[i].h) break;
        grupo.push(lista[i++]);
      }
      if (grupo.length === 1 && tipo !== "rh") tipo = grupo[0].w > grupo[0].h ? "rh" : (tipo === "r1b" ? "r1b" : "r1a");
      if (grupo.length === 2 && tipo === "r3") tipo = "r2";
      const fila = document.createElement("div");
      fila.className = `fila ${tipo}`;
      grupo.forEach((f) => {
        const idx = todas.length, n = todas.filter((x) => x.cap === c).length + 1;
        todas.push({ ...f, cap: c, n });
        const fig = document.createElement("figure");
        fig.className = "foto"; fig.dataset.i = idx;
        fig.style.cssText = `--ar:${f.w} / ${f.h}`;
        fig.innerHTML = `<div class="marco"><img loading="lazy" decoding="async" alt="${c.t}, foto ${n} de ${lista.length}"
          srcset="${src(f, 1)} 800w, ${src(f)} 1800w" sizes="(min-width:900px) 40vw, 50vw" src="${src(f, 1)}"></div>
          <figcaption class="mono"><span class="n">${c.num}.${dos(n)}</span><span>${c.t}</span></figcaption>
          <button aria-label="Ver foto ${n} de ${c.t} en grande"></button>`;
        $("button", fig).addEventListener("click", () => abrir(idx));
        fila.appendChild(fig);
      });
      sec.appendChild(fila);
    }
    const sig = CAPS[CAPS.indexOf(c) + 1];
    const fin = document.createElement("div");
    fin.className = "fin-cap mono";
    fin.innerHTML = `<span>Fin de ${c.t}</span><span>${sig ? `Sigue: ${sig.num} ${sig.t}` : "Sigue: Líneas"}</span>`;
    sec.appendChild(fin);
    cont.appendChild(sec);
  });
  const figs = $$(".foto");

  // Contador de descubiertas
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

  // Entrada: al tocar brotan los símbolos de Chula en color térmico
  const intro = $(".intro");
  const STK = ["estrella-0", "estrella-1", "estrellab-0", "estrellab-1", "corazon-0", "corazon-1", "c-0", "c-1", "cb-0", "cb-1"];
  STK.forEach((s) => { new Image().src = `/assets/stickers/${s}.webp`; });
  let puestos = 0;
  function brotar(x, y, n) {
    const r = intro.getBoundingClientRect();
    for (let k = 0; k < n; k++) {
      const im = document.createElement("img");
      im.className = "sticker"; im.alt = "";
      im.src = `/assets/stickers/${STK[(Math.random() * STK.length) | 0]}.webp`;
      const base = Math.min(innerWidth, 900) * (0.14 + Math.random() * 0.16);
      im.style.width = `${base}px`;
      const dx = (Math.random() - 0.5) * base * 1.6, dy = (Math.random() - 0.5) * base * 1.6;
      im.style.setProperty("--x", `${x - r.left + dx - base / 2}px`);
      im.style.setProperty("--y", `${y - r.top + dy - base / 2}px`);
      im.style.setProperty("--r", `${(Math.random() - 0.5) * 70}deg`);
      im.style.setProperty("--s", (0.7 + Math.random() * 0.6).toFixed(2));
      im.style.animationDelay = `${k * 60}ms`;
      intro.appendChild(im);
      puestos++;
    }
    const sobran = $$(".sticker", intro);
    if (sobran.length > 70) sobran.slice(0, sobran.length - 70).forEach((e) => e.remove());
    $("#pista").textContent = puestos > 12 ? "Baja para ver las fotos" : "Sigue tocando";
  }
  intro.addEventListener("pointerdown", (e) => brotar(e.clientX, e.clientY, 3));

  // Ver todo
  const indice = $("#indice");
  $("#indice-grupos").innerHTML = CAPS.map((c) => `<div class="grupo"><h3><span>${c.num} ${c.t}</span><span class="mono gris">${c.fotos.length} fotos</span></h3><div class="grilla">${
    todas.map((f, i) => f.cap === c ? `<button type="button" data-i="${i}" aria-label="${c.t} ${f.n}"><img loading="lazy" src="${src(f, 1)}" alt=""></button>` : "").join("")
  }</div></div>`).join("");
  function abrirIndice() { indice.classList.add("abierto"); indice.setAttribute("aria-hidden", "false"); root.style.overflow = "hidden"; $(".cerrar-i").focus(); }
  function cerrarIndice() { indice.classList.remove("abierto"); indice.setAttribute("aria-hidden", "true"); root.style.overflow = ""; }
  $("#ver-todo").addEventListener("click", abrirIndice);
  $(".cerrar-i").addEventListener("click", cerrarIndice);
  indice.addEventListener("click", (e) => {
    const b = e.target.closest("[data-i]"); if (!b) return;
    const i = +b.dataset.i;
    cerrarIndice();
    figs[i].scrollIntoView({ block: "center" });
    abrir(i);
  });

  // Visor: la foto original, a color
  const visor = $("#visor"), vImg = $(".esc img", visor);
  let pos = 0, previo = null;
  function pintar() {
    const f = todas[pos];
    vImg.classList.add("carga");
    vImg.style.setProperty("--c", f.c);
    const pre = new Image();
    pre.onload = () => { vImg.src = pre.src; vImg.classList.remove("carga"); };
    pre.src = src(f);
    vImg.alt = `${f.cap.t}, foto ${f.n} de ${f.cap.fotos.length}`;
    $(".v-cap", visor).textContent = `${f.cap.num} ${f.cap.t} · ${dos(f.n)}/${dos(f.cap.fotos.length)}`;
    $(".v-tot", visor).textContent = `${pos + 1} de ${todas.length}`;
    descubrir(pos);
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
    if (!indice.classList.contains("abierto")) root.style.overflow = "";
    previo && previo.focus({ preventScroll: true });
  }
  const paso = (d) => { pos = (pos + d + todas.length) % todas.length; pintar(); };
  $(".v-cerrar", visor).addEventListener("click", cerrar);
  $(".v-ant", visor).addEventListener("click", () => paso(-1));
  $(".v-sig", visor).addEventListener("click", () => paso(1));
  addEventListener("keydown", (e) => {
    if (visor.classList.contains("abierto")) {
      if (e.key === "Escape") cerrar();
      if (e.key === "ArrowRight") paso(1);
      if (e.key === "ArrowLeft") paso(-1);
    } else if (indice.classList.contains("abierto") && e.key === "Escape") cerrarIndice();
  });
  let x0 = null;
  visor.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  visor.addEventListener("touchend", (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) paso(dx < 0 ? 1 : -1);
  });
  $(".cab .marca").addEventListener("click", (e) => { e.preventDefault(); scrollTo({ top: 0, behavior: "smooth" }); });
})();
