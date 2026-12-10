// Chula — "El obturador". Portada a pantalla completa: al mover el mouse, deslizar el dedo o inclinar el teléfono,
// las fotos de las sesiones pasan cuadro por cuadro como una ráfaga de cámara. Las fotos no se alteran: solo cambia cuál se ve.
// La pantalla de carga cuenta los cuadros y se abre como la cortina de una cámara.
(() => {
  const $ = (s) => document.querySelector(s);
  const reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const toque = matchMedia("(pointer:coarse)").matches;
  const snd = () => window.CHULA_SONIDO && window.CHULA_SONIDO.clic();
  const cuadros = [];
  window.CHULA_COLS.forEach((c) => c.lista.forEach((f, k) => cuadros.push({ ...f, num: c.num, t: c.t, k: k + 1 })));
  const N = cuadros.length;
  const obt = $("#obt"), pin = $(".obt-pin"), cv = $("#obt-c"), ctx = cv.getContext("2d"), flash = $("#obt-flash");
  const barra = $("#barra"), marca = $(".obt-marca");
  const chico = innerWidth < 700;
  // ráfaga con la versión media; cuando la foto se queda quieta, se cambia por la grande (nítida en pantallas grandes)
  const url = (f) => `/assets/img/${f.src}${chico ? "-s" : ""}.webp`;
  const urlNitida = (f) => `/assets/img/${f.src}${chico ? "" : "-xl"}.webp`;
  const nitidas = {};
  const VEL = ["1/125s", "1/160s", "1/200s", "1/250s", "1/320s", "1/500s"], AP = ["ƒ1.8", "ƒ2.2", "ƒ2.8", "ƒ4"], ISO = ["ISO 100", "ISO 200", "ISO 400"];
  const datos = (i) => `${VEL[i % VEL.length]} · ${AP[(i * 7) % AP.length]} · ${ISO[(i * 5) % ISO.length]}`;
  const dos = (n) => String(n).padStart(2, "0");

  // ── Pantalla de carga: solo al llegar de afuera (no al volver desde una colección)
  const carga = $("#carga");
  const vieneDeAdentro = document.referrer && new URL(document.referrer).origin === location.origin;
  const conCarga = carga && !vieneDeAdentro && !reduce;
  if (!conCarga && carga) carga.remove();
  const PRIMEROS = 12;
  let abierta = !conCarga, t0 = performance.now();
  if (conCarga) document.documentElement.classList.add("cargando");
  function progreso(listas) {
    if (abierta) return;
    const p = Math.min(1, listas / PRIMEROS);
    $("#carga-n").textContent = String(Math.round(p * 100)).padStart(3, "0");
    $("#carga-b").style.transform = `scaleX(${p})`;
    const i = Math.min(listas, N - 1);
    $("#carga-d").textContent = `${cuadros[i].num}.${dos(cuadros[i].k)} · ${datos(i)}`;
    if (p >= 1) abrir();
  }
  function abrir() {
    if (abierta) return;
    abierta = true;
    const espera = Math.max(0, 1400 - (performance.now() - t0));
    setTimeout(() => {
      (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
        carga.classList.add("abre");
        document.documentElement.classList.remove("cargando");
        setTimeout(() => carga.remove(), 1300);
        cargarResto(); pedirNitida();
      });
    }, espera);
  }
  if (conCarga) setTimeout(abrir, 6000); // nunca más de 6 s esperando

  // ── Cuadros: primero los necesarios, el resto después y de a pocos
  const imgs = new Array(N);
  let listas = 0, pedidos = 0;
  function pedir(i) {
    const im = new Image();
    im.decoding = "async";
    im.onload = im.onerror = () => {
      if (im.naturalWidth) imgs[i] = im;
      listas++; progreso(listas);
      if (i === actual || listas === 1) pintar();
      if (abierta && pedidos < N) pedir(pedidos++);
    };
    im.src = url(cuadros[i]);
  }
  for (; pedidos < PRIMEROS; pedidos++) pedir(pedidos);
  function cargarResto() { for (let k = 0; k < 3 && pedidos < N; k++) pedir(pedidos++); }
  if (!conCarga) addEventListener("load", () => { cargarResto(); pedirNitida(); }, { once: true });

  // ── Marcas de cuadros (como contador de película)
  $("#obt-reg").innerHTML = cuadros.map((f, i) => `<i class="${i > 0 && cuadros[i - 1].num !== f.num ? "sep" : ""}"></i>`).join("");
  const ticks = [...document.querySelectorAll("#obt-reg i")];

  function tam() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.round(pin.clientWidth * dpr); cv.height = Math.round(pin.clientHeight * dpr);
    pintar();
  }
  let actual = 0;
  function cercana(i) { for (let d = 0; d < N; d++) { if (imgs[(i + d) % N]) return (i + d) % N; if (imgs[(i - d + N) % N]) return (i - d + N) % N; } return -1; }
  function pintar() {
    const j = cercana(actual); if (j < 0) return;
    const im = nitidas[j] || imgs[j], iw = im.naturalWidth, ih = im.naturalHeight;
    const s = Math.max(cv.width / iw, cv.height / ih);
    const w = iw * s, h = ih * s;
    ctx.drawImage(im, (cv.width - w) / 2, Math.min(0, (cv.height - h) * 0.3), w, h);
    const f = cuadros[actual];
    $("#obt-col").textContent = `${f.num} · ${f.t}`;
    $("#obt-n").textContent = `${f.num}.${dos(f.k)}`;
    $("#obt-exp").textContent = datos(actual);
    ticks.forEach((t, k) => t.classList.toggle("on", k === actual));
  }
  let ultimoFlash = 0;
  let tNitida = 0;
  function pedirNitida() {
    clearTimeout(tNitida);
    tNitida = setTimeout(() => {
      const i = actual; if (nitidas[i] || !abierta) return;
      const im = new Image(); im.decoding = "async";
      im.onload = () => { nitidas[i] = im; if (i === actual) pintar(); };
      im.src = urlNitida(cuadros[i]);
    }, 450);
  }
  function ir(d, conFlash) {
    actual = (actual + d + N) % N;
    pintar(); pedirNitida();
    const ahora = performance.now();
    if (conFlash && ahora - ultimoFlash > 70) {
      ultimoFlash = ahora;
      if (!reduce) { flash.classList.remove("on"); void flash.offsetWidth; flash.classList.add("on"); }
      snd();
    }
  }

  // ── El mouse o el dedo es el obturador: cada tramo de movimiento lateral dispara un cuadro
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
  const pista = $("#obt-pista");
  pista.textContent = toque ? "Desliza · dispara" : "Mueve el mouse · dispara";

  // ── En el teléfono: inclinarlo de lado a lado dispara la ráfaga
  const btnInc = $("#obt-inclina");
  let g0 = null, gAcum = 0, prog = 0;
  function alInclinar(e) {
    if (e.gamma == null || prog > 0.5) { g0 = e.gamma; return; }
    if (g0 !== null) {
      gAcum += e.gamma - g0;
      while (Math.abs(gAcum) >= 2.6) {
        ir(Math.sign(gAcum), true); gAcum -= Math.sign(gAcum) * 2.6;
        if (navigator.vibrate) navigator.vibrate(4);
      }
      quieto = performance.now();
    }
    g0 = e.gamma;
  }
  function activarInclinacion() {
    addEventListener("deviceorientation", alInclinar);
    btnInc.hidden = true;
    pista.textContent = "Inclina · dispara";
  }
  if (toque && "DeviceOrientationEvent" in window && !reduce) {
    if (typeof DeviceOrientationEvent.requestPermission === "function") {
      // iPhone: pide permiso con un toque
      btnInc.hidden = false;
      btnInc.addEventListener("click", () => {
        DeviceOrientationEvent.requestPermission().then((r) => {
          if (r === "granted") activarInclinacion();
          else { btnInc.textContent = "Sin permiso: desliza el dedo"; setTimeout(() => (btnInc.hidden = true), 2200); }
        }).catch(() => (btnInc.hidden = true));
      });
    } else activarInclinacion();
  }

  // ── Si nadie toca nada, la ráfaga avanza sola y despacio
  setInterval(() => { if (!reduce && abierta && performance.now() - quieto > 1800 && prog < 0.5 && document.visibilityState === "visible") ir(1, false); }, 1600);

  // ── Al bajar, la foto se encoge y deja paso a la web
  function alBajar() {
    const r = obt.getBoundingClientRect();
    prog = Math.min(1, Math.max(0, -r.top / (obt.offsetHeight - innerHeight || 1)));
    if (!reduce) {
      cv.style.transform = `scale(${(1 - prog * 0.45).toFixed(3)})`;
      marca.style.transform = `translateY(${(prog * -18).toFixed(1)}vh)`;
    }
    barra.classList.toggle("solida", r.bottom < 70);
  }
  addEventListener("scroll", alBajar, { passive: true });
  addEventListener("resize", tam);
  tam(); alBajar();
})();
