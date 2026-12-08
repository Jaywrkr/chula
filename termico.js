// Chula — fotos térmicas en WebGL.
// Base: la foto en gris con textura de puntos. Donde pasa el mouse o el dedo, aparece la paleta Chula
// (rojo iridiscente: vino, rojo, naranja y brillos celeste y rosado) y se va enfriando sola. Si no hay WebGL, quedan las fotos normales.
(() => {
  const C = window.CHULA; if (!C) return;
  let pendiente = false;
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const canvas = document.createElement("canvas");
  canvas.className = "gl";
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: false });
  if (!gl) return;

  const VS = `attribute vec2 a;uniform vec4 uR;uniform vec2 uV;varying vec2 vUv;
    void main(){vUv=a;vec2 p=uR.xy+a*uR.zw;vec2 c=p/uV*2.0-1.0;gl_Position=vec4(c.x,-c.y,0.0,1.0);}`;
  const FS = `precision highp float;
    uniform sampler2D uT;uniform sampler2D uH;uniform vec4 uR;uniform vec2 uV;uniform float uDpr;uniform float uPx;uniform float uFull;
    varying vec2 vUv;
    float b2(vec2 a){a=floor(a);return fract(dot(a,vec2(0.5,a.y*0.75)));}
    float bayer(vec2 a){return b2(0.5*a)*0.25+b2(a);}
    vec3 paleta(float t){
      if(t<0.130)return mix(vec3(0.090,0.016,0.125),vec3(0.294,0.039,0.322),clamp((t-0.000)/0.130,0.,1.));
      if(t<0.250)return mix(vec3(0.294,0.039,0.322),vec3(0.561,0.051,0.204),clamp((t-0.130)/0.120,0.,1.));
      if(t<0.370)return mix(vec3(0.561,0.051,0.204),vec3(0.839,0.063,0.122),clamp((t-0.250)/0.120,0.,1.));
      if(t<0.490)return mix(vec3(0.839,0.063,0.122),vec3(1.000,0.122,0.176),clamp((t-0.370)/0.120,0.,1.));
      if(t<0.600)return mix(vec3(1.000,0.122,0.176),vec3(1.000,0.353,0.227),clamp((t-0.490)/0.110,0.,1.));
      if(t<0.690)return mix(vec3(1.000,0.353,0.227),vec3(1.000,0.702,0.278),clamp((t-0.600)/0.090,0.,1.));
      if(t<0.760)return mix(vec3(1.000,0.702,0.278),vec3(1.000,0.902,0.427),clamp((t-0.690)/0.070,0.,1.));
      if(t<0.830)return mix(vec3(1.000,0.902,0.427),vec3(0.624,0.949,0.659),clamp((t-0.760)/0.070,0.,1.));
      if(t<0.900)return mix(vec3(0.624,0.949,0.659),vec3(0.435,0.839,1.000),clamp((t-0.830)/0.070,0.,1.));
      if(t<0.960)return mix(vec3(0.435,0.839,1.000),vec3(1.000,0.702,0.902),clamp((t-0.900)/0.060,0.,1.));
      return mix(vec3(1.000,0.702,0.902),vec3(1.000,0.957,0.941),clamp((t-0.960)/0.040,0.,1.));
    }
    void main(){
      vec2 celda=floor(gl_FragCoord.xy/uPx);
      vec2 centro=(celda+0.5)*uPx;
      vec2 sp=vec2(centro.x,uV.y*uDpr-centro.y)/uDpr;
      vec2 uv=clamp((sp-uR.xy)/uR.zw,0.0,1.0);
      float l=dot(texture2D(uT,uv).rgb,vec3(.299,.587,.114));
      l=clamp((l-.05)/.88,0.,1.);
      float t=bayer(celda)-0.5;
      float g=floor(l*4.0+0.5+t)/4.0;
      vec3 gris=vec3(mix(.14,.93,clamp(g,0.,1.)));
      float q=clamp(floor(l*10.0+0.5+t)/10.0,0.,1.);
      vec3 term=paleta(q);
      float h=texture2D(uH,vUv).a;
      float m=max(uFull,smoothstep(.12,.55,h));
      gl_FragColor=vec4(mix(gris,term,m),1.0);
    }`;
  function sh(t, s) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(o); return o; }
  let prog;
  try {
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw gl.getProgramInfoLog(prog);
  } catch (e) { console.warn("Chula térmico:", e); return; }
  gl.useProgram(prog);
  const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  const aL = gl.getAttribLocation(prog, "a"); gl.enableVertexAttribArray(aL); gl.vertexAttribPointer(aL, 2, gl.FLOAT, false, 0, 0);
  const U = {}; ["uT", "uH", "uR", "uV", "uDpr", "uPx", "uFull"].forEach((n) => (U[n] = gl.getUniformLocation(prog, n)));
  gl.uniform1i(U.uT, 0); gl.uniform1i(U.uH, 1);

  function texturaVacia() {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }
  const items = C.figs.map((fig, i) => {
    const f = C.todas[i];
    const hw = 48, hh = Math.max(24, Math.round(48 * f.h / f.w));
    const hc = document.createElement("canvas"); hc.width = hw; hc.height = hh;
    return { i, fig, marco: fig.querySelector(".marco"), f, tex: null, cargando: false, hc, hx: hc.getContext("2d"), htex: null, sucio: true, frio: 999, calor: 0, full: 0, fullObj: 0, visto: false };
  });
  function cargar(it) {
    if (it.tex || it.cargando) return;
    it.cargando = true;
    const im = new Image();
    im.onload = () => {
      it.tex = texturaVacia(); gl.bindTexture(gl.TEXTURE_2D, it.tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
      it.htex = texturaVacia(); it.sucio = true; it.cargando = false; pedir();
    };
    im.onerror = () => { it.cargando = false; };
    im.src = `/assets/img/${it.f.src}-s.webp`;
  }
  function soltar(it) {
    if (it.tex) { gl.deleteTexture(it.tex); gl.deleteTexture(it.htex); it.tex = it.htex = null; }
  }
  // pintar calor en coordenadas de la foto (0..1)
  function calentar(it, u, v, fuerza) {
    const { hx, hc } = it, r = hc.width * 0.3;
    const x = u * hc.width, y = v * hc.height;
    const g = hx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(0,0,0,${0.5 * fuerza})`); g.addColorStop(1, "rgba(0,0,0,0)");
    hx.globalCompositeOperation = "source-over"; hx.fillStyle = g;
    hx.fillRect(x - r, y - r, r * 2, r * 2);
    it.sucio = true; it.frio = 0; it.calor += fuerza;
    if (it.calor > 26 && !C.vistas.has(it.i)) C.descubrir(it.i);
    pedir();
  }
  window.addEventListener("chula:descubierta", (e) => {
    const it = items[e.detail]; if (!it) return;
    it.fullObj = 1; setTimeout(() => { it.fullObj = 0; pedir(); }, 1600); pedir();
  });

  document.body.appendChild(canvas);
  root.classList.add("gl");
  let W, H, dpr;
  function tam() {
    dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height); pedir();
  }
  tam(); addEventListener("resize", tam);

  // calor con el mouse o el dedo
  function en(x, y, fuerza) {
    for (const it of items) {
      const r = it.marco.getBoundingClientRect();
      if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) {
        calentar(it, (x - r.left) / r.width, (y - r.top) / r.height, fuerza);
      }
    }
  }
  addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") en(e.clientX, e.clientY, 0.55); }, { passive: true });
  addEventListener("touchstart", (e) => { for (const t of e.touches) en(t.clientX, t.clientY, 0.9); }, { passive: true });
  addEventListener("touchmove", (e) => { for (const t of e.touches) en(t.clientX, t.clientY, 0.6); }, { passive: true });
  addEventListener("scroll", pedir, { passive: true, capture: true });

  // pista: cuando una foto llega al centro por primera vez, aparece una mancha de color
  const io = new IntersectionObserver((es) => es.forEach((x) => {
    if (!x.isIntersecting) return;
    const it = items[+x.target.closest(".foto").dataset.i];
    if (it.visto) return; it.visto = true;
    const u = 0.3 + Math.random() * 0.4, v = 0.3 + Math.random() * 0.4;
    let k = 0; const p = () => { if (!it.tex) return setTimeout(p, 120); calentar(it, u, v, 0.35); if (++k < 6) setTimeout(p, 70); }; p();
  }), { threshold: 0.6 });
  items.forEach((it) => io.observe(it.marco));

  function pedir() { if (!pendiente) { pendiente = true; requestAnimationFrame(cuadro); } }
  function cuadro() {
    pendiente = false;
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    if (document.getElementById("visor").classList.contains("abierto") || document.getElementById("indice").classList.contains("abierto")) return;
    gl.uniform2f(U.uV, W, H); gl.uniform1f(U.uDpr, dpr); gl.uniform1f(U.uPx, Math.max(2, Math.round((W < 900 ? 2 : 2.5) * dpr)));
    let vivo = false;
    for (const it of items) {
      const r = it.marco.getBoundingClientRect();
      const cerca = r.bottom > -H * 1.5 && r.top < H * 2.5;
      const lejos = r.bottom < -H * 5 || r.top > H * 6;
      if (lejos) { soltar(it); continue; }
      if (cerca) cargar(it);
      // enfriar
      if (it.frio < 260) {
        it.frio++;
        it.hx.globalCompositeOperation = "destination-out";
        it.hx.fillStyle = reduce ? "rgba(0,0,0,1)" : "rgba(0,0,0,0.022)";
        it.hx.fillRect(0, 0, it.hc.width, it.hc.height);
        it.sucio = true; vivo = true;
        if (it.frio === 260) { it.hx.clearRect(0, 0, it.hc.width, it.hc.height); it.calor *= 0.5; }
      }
      const obj = it.fullObj;
      if (Math.abs(it.full - obj) > 0.002) { it.full += (obj - it.full) * (obj > it.full ? 0.12 : 0.05); vivo = true; } else it.full = obj;
      if (!it.tex || r.bottom < 0 || r.top > H || r.right < 0 || r.left > W) continue;
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, it.htex);
      if (it.sucio) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, it.hc); it.sucio = false; }
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, it.tex);
      gl.uniform4f(U.uR, r.left, r.top, r.width, r.height);
      gl.uniform1f(U.uFull, it.full);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    if (vivo) pedir();
  }
  ["visor", "indice"].forEach((id) => new MutationObserver(pedir).observe(document.getElementById(id), { attributes: true }));
  canvas.addEventListener("webglcontextlost", () => root.classList.remove("gl"));
  pedir();
})();
