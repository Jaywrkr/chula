// Chula — "El obturador". Portada a pantalla completa: al mover el mouse (o deslizar el dedo) las fotos de
// las sesiones pasan cuadro por cuadro como una ráfaga de cámara. Las fotos no se alteran: solo cambia cuál se ve.
(() => {
  const F = window.CHULA_FOTOS;
  const $ = (s) => document.querySelector(s);
  const reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const toque = matchMedia("(pointer:coarse)").matches;
  const SES = [["calle", "01", "Calle"], ["azulejo", "02", "Azulejo"], ["estudio", "03", "Estudio"]];
  const cuadros = [];
  SES.forEach(([id, num, t]) => (id === "calle" ? [...F.hero, ...F.calle] : F[id]).forEach((f, k) => cuadros.push({ ...f, num, t, k: k + 1 })));
  const N = cuadros.length;
  const obt = $("#obt"), pin = $(".obt-pin"), cv = $("#obt-c"), ctx = cv.getContext("2d"), flash = $("#obt-flash");
  const barra = $("#barra"), marca = $(".obt-marca");
  const chico = innerWidth < 700;
  const url = (f) => chico ? `/assets/img/${f.src}-s.webp` : `/assets/frames/${f.src}.webp`;

  // carga progresiva (primero los primeros cuadros)
  const imgs = new Array(N);
  let listas = 0;
  cuadros.forEach((f, i) => {
    const im = new Image();
    im.decoding = "async";
    im.onload = () => { imgs[i] = im; listas++; const c = $("#obt-carga"); if (c) { c.textContent = `Cargando la sesión · ${Math.round(listas / N * 100)}%`; if (i === actual || listas > 3) c.classList.add("fuera"); } if (i === actual) pintar(); };
    setTimeout(() => (im.src = url(f)), i < 6 ? 0 : 200 + i * 40);
  });

  // marcas de cuadros (como contador de película)
  $("#obt-reg").innerHTML = cuadros.map((f, i) => `<i class="${i > 0 && cuadros[i - 1].num !== f.num ? "sep" : ""}"></i>`).join("");
  const ticks = [...document.querySelectorAll("#obt-reg i")];
  const VEL = ["1/125s", "1/160s", "1/200s", "1/250s", "1/320s", "1/500s"], AP = ["ƒ1.8", "ƒ2.2", "ƒ2.8", "ƒ4"], ISO = ["ISO 100", "ISO 200", "ISO 400"];

  let W = 0, H = 0, dpr = 1;
  function tam() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = pin.clientWidth; H = pin.clientHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    pintar();
  }
  let actual = 0;
  function cercana(i) { for (let d = 0; d < N; d++) { if (imgs[(i + d) % N]) return (i + d) % N; if (imgs[(i - d + N) % N]) return (i - d + N) % N; } return -1; }
  function pintar() {
    const j = cercana(actual); if (j < 0) return;
    const im = imgs[j], iw = im.naturalWidth, ih = im.naturalHeight;
    const s = Math.max(cv.width / iw, cv.height / ih);
    const w = iw * s, h = ih * s;
    ctx.drawImage(im, (cv.width - w) / 2, Math.min(0, (cv.height - h) * 0.3), w, h);
    const f = cuadros[actual];
    $("#obt-col").textContent = `${f.num} · ${f.t}`;
    $("#obt-n").textContent = `${f.num}.${String(f.k).padStart(2, "0")}`;
    $("#obt-exp").textContent = `${VEL[actual % VEL.length]} · ${AP[(actual * 7) % AP.length]} · ${ISO[(actual * 5) % ISO.length]}`;
    ticks.forEach((t, k) => t.classList.toggle("on", k === actual));
  }
  let ultimoFlash = 0;
  function ir(d, conFlash) {
    actual = (actual + d + N) % N;
    pintar();
    const ahora = performance.now();
    if (conFlash && !reduce && ahora - ultimoFlash > 90) { ultimoFlash = ahora; flash.classList.remove("on"); void flash.offsetWidth; flash.classList.add("on"); }
  }

  // el mouse o el dedo es el obturador: cada tramo de movimiento lateral dispara un cuadro
  let acum = 0, px = null, quieto = performance.now();
  const PASO = toque ? 14 : 18;
  pin.addEventListener("pointermove", (e) => {
    if (px !== null) {
      acum += e.clientX - px;
      while (Math.abs(acum) >= PASO) { ir(Math.sign(acum), true); acum -= Math.sign(acum) * PASO; }
    }
    px = e.clientX; quieto = performance.now();
  });
  pin.addEventListener("pointerleave", () => { px = null; });
  pin.addEventListener("pointerup", () => { if (toque) px = null; });
  pin.addEventListener("pointerdown", (e) => { px = e.clientX; quieto = performance.now(); });
  $("#obt-pista").textContent = toque ? "Desliza · dispara" : "Mueve el mouse · dispara";

  // si nadie toca nada, la ráfaga avanza sola y despacio
  let prog = 0;
  setInterval(() => { if (!reduce && performance.now() - quieto > 1800 && prog < 0.5 && document.visibilityState === "visible") ir(1, false); }, 650);

  // al bajar, la foto se encoge y deja paso a la web
  function alBajar() {
    const r = obt.getBoundingClientRect();
    prog = Math.min(1, Math.max(0, -r.top / (obt.offsetHeight - innerHeight || 1)));
    if (!reduce) {
      cv.style.transform = `scale(${(1 - prog * 0.45).toFixed(3)})`;
      cv.style.borderRadius = "0";
      marca.style.transform = `translateY(${(prog * -18).toFixed(1)}vh)`;
    }
    barra.classList.toggle("solida", r.bottom < 70);
  }
  addEventListener("scroll", alBajar, { passive: true });
  addEventListener("resize", tam);
  tam(); alBajar();
})();
