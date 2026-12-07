// Chula — fotos en WebGL: se curvan con la velocidad del tren y se separan en neón al pasar el mouse.
// Solo en computadora con mouse, con WebGL y sin "reducir movimiento". Si algo falla, quedan las fotos normales.
(() => {
  const root = document.documentElement;
  if (!root.classList.contains("raton") || innerWidth < 900) return;
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;

  const canvas = document.createElement("canvas");
  canvas.className = "gl";
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: false, antialias: true });
  if (!gl) return;

  const VS = `
    attribute vec2 a;
    uniform vec4 uR;      // x, y, w, h en píxeles
    uniform vec2 uV;      // tamaño de la ventana
    uniform vec2 uVel;    // velocidad en píxeles por cuadro
    uniform float uHov;
    varying vec2 vUv;
    void main(){
      vUv = a;
      vec2 p = uR.xy + a * uR.zw;
      float bx = sin(a.y * 3.14159);
      float by = sin(a.x * 3.14159);
      p.x -= bx * clamp(uVel.x, -28.0, 28.0) * 1.1;
      p.y -= by * clamp(uVel.y, -28.0, 28.0) * 1.1;
      vec2 c = p / uV * 2.0 - 1.0;
      gl_Position = vec4(c.x, -c.y, 0.0, 1.0);
    }`;
  const FS = `
    precision highp float;
    uniform sampler2D uT;
    uniform vec2 uVel;
    uniform float uHov;
    uniform float uShow;
    uniform vec3 uAcc;
    uniform vec2 uM;      // mouse en coordenadas uv
    uniform float uTime;
    varying vec2 vUv;
    void main(){
      // revelado desde abajo, como una persiana
      if (vUv.y < 1.0 - uShow) discard;
      vec2 uv = vUv;
      float d = distance(uv, uM);
      uv += (uv - uM) * uHov * 0.03 * smoothstep(0.6, 0.0, d);
      vec2 off = clamp(uVel, -28.0, 28.0) * 0.00045 + vec2(0.005, 0.0) * uHov;
      float r = texture2D(uT, uv + off).r;
      float g = texture2D(uT, uv).g;
      float b = texture2D(uT, uv - off).b;
      vec3 col = vec3(r, g, b);
      float glow = uHov * 0.10 * smoothstep(0.55, 0.0, d);
      col += uAcc * glow;
      float scan = 0.015 * uHov * sin((vUv.y + uTime * 0.2) * 900.0);
      gl_FragColor = vec4(col + scan, 1.0);
    }`;
  function sh(t, s) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(o); return o; }
  let prog;
  try {
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw gl.getProgramInfoLog(prog);
  } catch (e) { console.warn("Chula GL:", e); return; }
  gl.useProgram(prog);

  // malla de 24×24 para que la curva sea suave
  const N = 24, pts = [], idx = [];
  for (let y = 0; y <= N; y++) for (let x = 0; x <= N; x++) pts.push(x / N, y / N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * (N + 1) + x;
    idx.push(i, i + 1, i + N + 1, i + 1, i + N + 2, i + N + 1);
  }
  const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pts), gl.STATIC_DRAW);
  const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
  const aLoc = gl.getAttribLocation(prog, "a");
  gl.enableVertexAttribArray(aLoc); gl.vertexAttribPointer(aLoc, 2, gl.FLOAT, false, 0, 0);
  const U = {}; ["uR", "uV", "uVel", "uHov", "uShow", "uAcc", "uM", "uTime", "uT"].forEach((n) => (U[n] = gl.getUniformLocation(prog, n)));

  // colores de acento por estación
  const ACC = { calle: [1, .85, 0], azulejo: [.97, 0, 1], estudio: [0, .98, 1], def: [.91, .99, .18] };

  const items = [...document.querySelectorAll(".foto")].map((fig) => {
    const img = fig.querySelector("img");
    const cap = fig.closest(".cap");
    return { fig, img, marco: fig.querySelector(".marco"), tex: null, ok: false, prev: null, vel: [0, 0], hov: 0, show: 0, visto: false, acc: ACC[cap ? cap.id : "def"], m: [.5, .5] };
  });
  function cargar(it) {
    if (it.tex || !it.img.complete || !it.img.naturalWidth) return;
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, it.img); } catch (e) { return; }
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    it.tex = t; it.ok = true;
  }
  // cargar las imágenes antes de que entren (el lazy load nativo no sirve con la opacidad en cero)
  items.forEach((it) => { it.img.loading = "eager"; it.img.addEventListener("load", () => cargar(it)); });

  document.body.appendChild(canvas);
  root.classList.add("gl");

  let W = 0, H = 0, dpr = 1;
  function tam() {
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    W = innerWidth; H = innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    gl.viewport(0, 0, canvas.width, canvas.height);
  }
  tam(); addEventListener("resize", tam);

  let mx = -1, my = -1;
  addEventListener("pointermove", (e) => { mx = e.clientX; my = e.clientY; }, { passive: true });

  const visor = document.getElementById("visor");
  const t0 = performance.now();
  function frame() {
    requestAnimationFrame(frame);
    if (innerWidth < 900) { gl.clear(gl.COLOR_BUFFER_BIT); return; }
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    if (visor.classList.contains("abierto")) return;
    gl.uniform2f(U.uV, W, H);
    gl.uniform1f(U.uTime, (performance.now() - t0) / 1000);
    for (const it of items) {
      const r = it.marco.getBoundingClientRect();
      const fuera = r.right < -200 || r.left > W + 200 || r.bottom < -200 || r.top > H + 200;
      if (it.prev) {
        const vx = r.left - it.prev[0], vy = r.top - it.prev[1];
        it.vel[0] += (vx - it.vel[0]) * 0.12; it.vel[1] += (vy - it.vel[1]) * 0.12;
      }
      it.prev = [r.left, r.top];
      if (fuera) continue;
      if (!it.ok) { cargar(it); if (!it.ok) continue; }
      const dentro = mx >= r.left && mx <= r.right && my >= r.top && my <= r.bottom;
      it.hov += ((dentro ? 1 : 0) - it.hov) * 0.08;
      if (dentro) { it.m[0] = (mx - r.left) / r.width; it.m[1] = (my - r.top) / r.height; }
      if (!it.visto && r.top < H * 0.92 && r.left < W * 0.95) it.visto = true;
      it.show += ((it.visto ? 1 : 0) - it.show) * 0.06;
      gl.bindTexture(gl.TEXTURE_2D, it.tex);
      gl.uniform4f(U.uR, r.left, r.top, r.width, r.height);
      gl.uniform2f(U.uVel, it.vel[0], it.vel[1]);
      gl.uniform1f(U.uHov, it.hov);
      gl.uniform1f(U.uShow, Math.min(1, it.show * 1.02));
      gl.uniform3f(U.uAcc, it.acc[0], it.acc[1], it.acc[2]);
      gl.uniform2f(U.uM, it.m[0], it.m[1]);
      gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
    }
  }
  canvas.addEventListener("webglcontextlost", () => root.classList.remove("gl"));
  requestAnimationFrame(frame);
})();
