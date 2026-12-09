/* Filmuminati – variant "Ringen".
   En ring av film som först syns utifrån, lutad, och som man sedan åker in i. */
import * as THREE from '../vendor/three.module.min.js';

/* Reglage */
const CONFIG = {
  radius: 10,        // ringens radie
  gap: 0.035,        // mellanrum mellan filmerna (radianer)
  tilt: 0.62,        // hur mycket ringen lutar i översikten (radianer)
  roll: -0.26,       // hur mycket den är vriden på snedden
  camFar: 20,        // kamerans avstånd i översikten
  heroGap: 0.42,     // avståndet mellan ordmärke, underrad och knappar, som andel av ordmärkets höjd
  camNear: -3.9,     // kamerans läge inne i ringen (negativt = närmare filmen)
  spin: 0.1,         // ringens egen fart i översikten (radianer per sekund)
  auto: 6,           // sekunder mellan filmbyten inne i ringen när ingen rör den
  look: 0.05,        // hur mycket kameran följer pekaren
  dimmed: 0.3,       // ljusstyrka på filmerna bredvid den valda
  travel: 1.4,       // hur många skärmhöjder resan in tar
  introText: 1.4,    // sekunder för rubrikens rader att svepas fram
  introStripAt: 0.7, // sekunder innan filmremsan börjar löpa under rubriken
  introCurlAt: 2.1,  // sekunder innan remsan börjar böja sig till en ring
  introCurl: 2.0,    // sekunder för remsan att sluta sig till ringen
  prismRest: 0.45,   // prismaljusets styrka utanför heron, som andel av styrkan i heron
  prismDark: 0.78,   // prismaljusets styrka i bakgrunden: lägre = mörkare
  prismSoft: 0.03,   // hur mjuka övergångarna i ljuset är
  prismGrain: 0.025, // kornighet i ljuset
  prismSway: 0.08,   // hur mycket ljuset vrider sig fram och tillbaka (varv)
  prismSpeed: 0.2,   // hur fort det vrider sig
  titleShift: 0,     // hur starkt ordmärket byter färg efter ljuset bakom (0 = inte alls)
  titleWidth: 0.5   // rubrikens bredd i heron, som andel av skärmens bredd
};

const pad2 = (n) => String(n).padStart(2, '0');
const EN = document.documentElement.lang === 'en';     // engelska sidan
const CAT = { Reklam: 'Commercial', Reklamfilm: 'Commercial' };
const FILMS = [
  { t: 'Vi är det svenska luftrummet', c: 'Luftfartsverket', e: 'https://player.vimeo.com/video/860405344?autoplay=1' },
  { t: 'Norrlands trä', c: 'Reklam', e: 'https://player.vimeo.com/video/395897005?autoplay=1' },
  { t: 'En större uppgift', c: 'Polismyndigheten', e: 'https://www.youtube-nocookie.com/embed/B6_EYw3Egm0?autoplay=1' },
  { t: 'Välkomna!', c: 'Scenkonstbolaget', e: 'https://player.vimeo.com/video/395897482?autoplay=1' },
  { t: 'Fånga julen', c: 'Birsta City', e: 'https://player.vimeo.com/video/484835872?autoplay=1' },
  { t: 'Democratic Relay', c: 'IDEA', e: 'https://player.vimeo.com/video/306984172?autoplay=1' },
  { t: 'Bli familjehem', c: 'Sundsvalls kommun', e: 'https://player.vimeo.com/video/902909964?autoplay=1' },
  { t: 'Din tjänstepension', c: 'SPV', e: 'https://player.vimeo.com/video/395895717?autoplay=1' },
  { t: 'Oh, it Hertz!', c: 'Trailer', e: 'https://www.youtube-nocookie.com/embed/x86YTZmGQ7g?autoplay=1' },
  { t: 'Processum - RI.SE', c: 'Reklamfilm', e: 'https://player.vimeo.com/video/721026551?h=9b1cc9ece9&autoplay=1' },
  { t: 'Stora maskiner', c: 'Sundsvalls Logistikpark', e: 'https://player.vimeo.com/video/901810411?autoplay=1' },
  { t: 'Bitchboy', c: 'Trailer', e: 'https://player.vimeo.com/video/166563798?autoplay=1' }
].map((f, i) => ({ ...f, src: `../assets/film-${pad2(i + 1)}.mp4` }));
const KUNDER = ['Bolagsverket', 'Canal+', 'Collectum', 'DIGG', 'Erikshjälpen', 'Gullers Group', 'International IDEA', 'Kriminalvården', 'Läkarmissionen', 'Norrdans', 'Michelin', 'Min Stora Dag', 'Riksbyggen', 'SCA', 'Scenkonstbolaget', 'Sekab', 'Skanska', 'SPV', 'Stellagalan', 'Sundsvalls kommun', 'Sundsvalls Logistikpark', 'SVT', 'Tibnor', 'TV4', 'PEAB', 'Polismyndigheten', 'PostNord', 'Prime Group', 'Processum', 'Upnorth Film'];
if (EN) FILMS.forEach(f => { f.c = CAT[f.c] || f.c; });

const $ = (s) => document.querySelector(s);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE = matchMedia('(hover:hover) and (pointer:fine)').matches;
const N = FILMS.length, STEP = Math.PI * 2 / N;
const mod = (n) => ((n % N) + N) % N;
const cursor = $('#cursor'), hint = $('#hint'), HINT = hint.textContent;

/* ---------- Filmvisning ---------- */
const lightbox = $('#lightbox'), lbFrame = $('#lightbox-frame');
let lastFocus = null;
function openFilm(i) {
  const f = FILMS[i];
  lastFocus = document.activeElement;
  lbFrame.innerHTML = `<iframe src="${f.e}" title="${f.t}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
  $('#lightbox-title').textContent = `${f.t} · ${f.c}`;
  lightbox.hidden = false; $('main').inert = true; $('#nav').inert = true;
  document.documentElement.style.overflow = 'hidden';
  $('#lightbox-close').focus();
  cursor.classList.remove('on');
}
function closeFilm() {
  if (lightbox.hidden) return;
  lightbox.hidden = true; lbFrame.innerHTML = ''; $('main').inert = false; $('#nav').inert = false;
  document.documentElement.style.overflow = '';
  if (lastFocus && lastFocus.focus) lastFocus.focus();
  lastTouch = performance.now();
}
$('#lightbox-close').addEventListener('click', closeFilm);
lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeFilm(); });

/* ---------- 3D-scenen ---------- */
THREE.ColorManagement.enabled = false;
const canvas = $('#gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
renderer.setClearColor(0x000000, 1);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 200);
const tiltG = new THREE.Group(), ring = new THREE.Group();
tiltG.add(ring); scene.add(tiltG);

let postersLoaded = 0, introHold = true;
const R = CONFIG.radius, LEN = STEP - CONFIG.gap, H = R * LEN * 9 / 16;
const geo = new THREE.CylinderGeometry(R, R, H, 40, 1, true, -LEN / 2, LEN);
const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const FRAG = `
  uniform sampler2D map; uniform float uBright, uAlpha, uReflect, uReady;
  varying vec2 vUv;
  void main(){
    vec2 uv = vUv;
    if (!gl_FrontFacing) uv.x = 1.0 - uv.x;           // rättvänd bild både utifrån och inifrån
    vec3 c = mix(vec3(0.1), texture2D(map, uv).rgb, uReady) * uBright;
    float a = uAlpha;
    if (uReflect > 0.001) a *= 0.26 * uReflect * (1.0 - smoothstep(0.0, 0.75, vUv.y));   // spegling i golvet som tonar ut
    gl_FragColor = vec4(c, a);
  }`;

const panels = FILMS.map((f, i) => {
  const v = document.createElement('video');
  v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto';
  v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
  v.src = f.src + '#t=2';
  const tex = new THREE.VideoTexture(v);
  tex.minFilter = THREE.LinearFilter; tex.magFilter = THREE.LinearFilter; tex.generateMipmaps = false;
  const uniforms = { map: { value: tex }, uBright: { value: 1 }, uAlpha: { value: 0 }, uReflect: { value: 0 }, uReady: { value: 0 } };
  const mat = new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, transparent: true });
  const pgeo = geo.clone(); pgeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), R * 5);
  const mesh = new THREE.Mesh(pgeo, mat); mesh.frustumCulled = false;
  mesh.rotation.y = -i * STEP + Math.PI;    // film 0 hamnar rakt fram när ringen står i noll, och nästa film ligger till höger
  mesh.userData.i = i;
  ring.add(mesh);
  // spegling under filmen
  const rUniforms = { map: uniforms.map, uBright: uniforms.uBright, uAlpha: uniforms.uAlpha, uReflect: { value: 1 }, uReady: uniforms.uReady };
  const rMat = new THREE.ShaderMaterial({ uniforms: rUniforms, vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, transparent: true, depthWrite: false });
  const refl = new THREE.Mesh(pgeo, rMat); refl.frustumCulled = false;
  refl.rotation.y = mesh.rotation.y; refl.scale.y = -1; refl.position.y = -(H + 0.1);
  ring.add(refl);
  const base = new Float32Array(pgeo.attributes.position.array), th = new Float32Array(base.length / 3);
  for (let k = 0; k < th.length; k++) th[k] = Math.atan2(base[k * 3], base[k * 3 + 2]);
  const p = { v, tex, mesh, refl, uniforms, ready: false, geo: pgeo, base, th };
  v.addEventListener('loadeddata', () => { p.ready = true; uniforms.map.value = tex; uniforms.uReady.value = 1; tex.needsUpdate = true; });
  // stillbilden visas direkt, så att ringen syns innan filmerna hunnit laddas
  const poster = new THREE.TextureLoader().load(`../assets/poster-${pad2(i + 1)}.jpg`, () => { postersLoaded++; if (!p.ready) { uniforms.map.value = poster; uniforms.uReady.value = 1; } });
  return p;
});
const meshes = panels.map((p) => p.mesh);
/* Filmremsan som blir en ring: m = 0 är en rak remsa, m = 1 den slutna ringen */
function bendPanel(p, i, rotNow, m) {
  let c = (-i * STEP + rotNow) % (Math.PI * 2); if (c > Math.PI) c -= Math.PI * 2; if (c < -Math.PI) c += Math.PI * 2;
  const rho = R / Math.max(m, 0.0005), pos = p.geo.attributes.position, arr = pos.array;
  for (let k = 0; k < p.th.length; k++) {
    const a = R * (c + p.th[k]) / rho;
    arr[k * 3] = -rho * Math.sin(a); arr[k * 3 + 2] = -R + rho * (1 - Math.cos(a));
  }
  pos.needsUpdate = true; p.mesh.rotation.y = 0; p.refl.rotation.y = 0;
}
function resetPanel(p, i) {
  p.geo.attributes.position.array.set(p.base); p.geo.attributes.position.needsUpdate = true;
  p.mesh.rotation.y = -i * STEP + Math.PI; p.refl.rotation.y = p.mesh.rotation.y;
}

/* Rubriken står mitt i ringen, i samma rum: ringens bortre del går bakom den och den närmaste framför.
   Varje rad är en egen skiva, så att de kan glida in från var sitt håll. */
// Ordmärket stort och spärrat, och under det en liten rad med vad de gör
const TITLE_LINES = [
  { text: 'FILMUMINATI', weight: 500, stretch: 'expanded', spacing: 0.07, px: 4096, width: 1 },
  { text: EN ? 'Award-winning film production.' : 'Prisvinnande filmproduktion.', weight: 400, stretch: 'normal', spacing: 0.012, px: 2048, width: 0.38 }
];
const titles = TITLE_LINES.map(() => {
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneMinusDstColorFactor, blendDst: THREE.OneMinusSrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    uniforms: { map: { value: null }, uOpacity: { value: 0 }, uReveal: { value: 0 }, uDir: { value: 1 }, uColor: { value: new THREE.Color(0xDAD7D4) }, uRes: { value: new THREE.Vector2(1, 1) }, uAspect: { value: 1 }, uRot: { value: 0 }, uShift: { value: CONFIG.titleShift }, uMode: { value: 0 }, uLight: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      uniform sampler2D map; uniform float uOpacity, uReveal, uDir, uAspect, uRot, uShift, uMode, uLight; uniform vec3 uColor; uniform vec2 uRes; varying vec2 vUv;
      vec3 ramp(float a){
        vec3 c = vec3(0.0);
        c = mix(c, vec3(0.02, 0.06, 0.09), smoothstep(0.05, 0.16, a));
        c = mix(c, vec3(0.19, 0.46, 0.57), smoothstep(0.14, 0.27, a));
        c = mix(c, vec3(0.267, 0.631, 0.776), smoothstep(0.27, 0.40, a));
        c = mix(c, vec3(0.60, 0.81, 0.89), smoothstep(0.42, 0.52, a));
        c = mix(c, vec3(0.86, 0.93, 0.95), smoothstep(0.50, 0.62, a));
        c = mix(c, vec3(0.30, 0.52, 0.64), smoothstep(0.64, 0.76, a));
        c = mix(c, vec3(0.03, 0.09, 0.12), smoothstep(0.74, 0.86, a));
        c = mix(c, vec3(0.0), smoothstep(0.84, 0.96, a));
        return c;
      }
      void main(){
        // texten byter färg efter prismaljuset bakom: vit mot det mörka, varmt guld mot det blå, och ett spektrum vid spetsen
        vec2 p = gl_FragCoord.xy / uRes * 2.0 - 1.0; p.x *= uAspect;
        float r = length(p), ang = fract(atan(p.y, -p.x) / 6.2831853 + uRot);
        vec3 pc = (ramp(fract(ang - 0.03)) + ramp(ang) + ramp(fract(ang + 0.03))) / 3.0;
        float mx = max(pc.r, max(pc.g, pc.b)), mn = min(pc.r, min(pc.g, pc.b));
        float sat = mx > 0.001 ? (mx - mn) / mx : 0.0;
        vec3 tint = vec3(1.0) - pc; tint /= max(max(tint.r, max(tint.g, tint.b)), 0.001);
        vec3 spec = 0.5 + 0.5 * cos(6.2831853 * (ang + vec3(0.0, 0.33, 0.67)) + 2.0);
        vec3 tcol = mix(uColor, tint * 0.97, clamp(sat * mx * 1.15, 0.0, 1.0) * uShift);
        tcol = mix(tcol, spec, exp(-r * r * 36.0) * 0.85 * uShift);
        float u = uDir > 0.0 ? vUv.x : 1.0 - vUv.x;
        float front = uReveal * 1.3;                                  // mjuk kant som sveper över raden
        float mask = 1.0 - smoothstep(front - 0.3, front, u);
        float al = texture2D(map, vUv).a * mask * uOpacity;
        if (uMode > 0.5) {
          // underraden: vit mot mörk bakgrund och nästan svart mot ljus, så att den alltid syns
          float lum = dot(pc, vec3(0.299, 0.587, 0.114)) * uLight;
          gl_FragColor = vec4(mix(vec3(1.0), vec3(0.03, 0.05, 0.06), smoothstep(0.13, 0.24, lum)), al);
        } else gl_FragColor = vec4(tcol * al, 1.0);                               // ordmärket: ljuset bakom vänder färgen i bokstäverna
      }`
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
  mesh.renderOrder = 10; mesh.visible = false; scene.add(mesh);
  return { mesh, mat, aspect: 6, width: 1 };
});
let titleReady = false, introStart = 0, visW = 30, stripY = -6, introDone = false, wasBent = false;
function drawTitle() {
  TITLE_LINES.forEach((L, i) => {
    const c = document.createElement('canvas'), x = c.getContext('2d');
    const setFont = (s) => {
      x.font = `${L.weight} ${s}px Archivo, system-ui, sans-serif`;
      if ('fontStretch' in x) x.fontStretch = L.stretch;
      if ('letterSpacing' in x) x.letterSpacing = (L.spacing * s) + 'px';
    };
    setFont(200);
    const fs = 200 * (L.px * 0.97) / x.measureText(L.text).width, Hc = Math.ceil(fs * 1.3);
    c.width = L.px; c.height = Hc; setFont(fs);
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    x.fillText(L.text, L.px / 2 + L.spacing * fs / 2, fs * 0.98);
    const tex = new THREE.CanvasTexture(c); tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    titles[i].mat.uniforms.map.value = tex; titles[i].mat.uniforms.uDir.value = i ? -1 : 1;
    titles[i].aspect = L.px / Hc; titles[i].width = L.width;
  });
  titles[1].mat.uniforms.uColor.value.set(0xB9B6B3);
  titleReady = true; introStart = performance.now();
  resize();
}
if (document.fonts && document.fonts.load) document.fonts.load('500 100px Archivo').then(drawTitle, drawTitle); else drawTitle();
window.replayIntro = () => { introStart = performance.now(); introDone = false; };   // spela startsekvensen igen (för test)

/* Ett mörkt prismaljus långt bak: bara en svag rörelse bakom ringen */
const prismMat = new THREE.ShaderMaterial({
  depthTest: false, depthWrite: false,
  uniforms: { uTime: { value: 0 }, uAmt: { value: 0 }, uAspect: { value: 1 }, uRot: { value: 0 }, uGrain: { value: CONFIG.prismGrain }, uDark: { value: CONFIG.prismDark }, uSoft: { value: CONFIG.prismSoft }, uCenter: { value: new THREE.Vector2() } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `
    precision highp float;
    uniform float uTime, uAmt, uAspect, uRot, uGrain, uDark, uSoft; uniform vec2 uCenter;
    varying vec2 vUv;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    vec3 ramp(float a){            // a = vinkel i varv: 0 vänster, 0.25 upp, 0.5 höger, 0.75 ner
      vec3 c = vec3(0.0);
      c = mix(c, vec3(0.02, 0.06, 0.09), smoothstep(0.05, 0.16, a));
      c = mix(c, vec3(0.19, 0.46, 0.57), smoothstep(0.14, 0.27, a));     // Filmuminatis blå, #44A1C6, lite djupare
      c = mix(c, vec3(0.267, 0.631, 0.776), smoothstep(0.27, 0.40, a));  // Filmuminatis blå, #44A1C6
      c = mix(c, vec3(0.60, 0.81, 0.89), smoothstep(0.42, 0.52, a));
      c = mix(c, vec3(0.86, 0.93, 0.95), smoothstep(0.50, 0.62, a));
      c = mix(c, vec3(0.30, 0.52, 0.64), smoothstep(0.64, 0.76, a));
      c = mix(c, vec3(0.03, 0.09, 0.12), smoothstep(0.74, 0.86, a));
      c = mix(c, vec3(0.0), smoothstep(0.84, 0.96, a));
      return c;
    }
    vec3 soft(float a){ return (ramp(fract(a - 2.0 * uSoft)) + ramp(fract(a - uSoft)) + ramp(a) + ramp(fract(a + uSoft)) + ramp(fract(a + 2.0 * uSoft))) / 5.0; }
    void main(){
      vec2 p = vUv * 2.0 - 1.0; p.x *= uAspect; p -= uCenter;
      float r = length(p);
      float a = fract(atan(p.y, -p.x) / 6.2831853 + uRot);
      vec3 col = soft(a);                                   // inga färgkanter: bara svart, blått och vitt
      col *= (1.0 - 0.2 * smoothstep(0.9, 2.2, r)) * uDark;   // mörk i mitten bakom texten och ut mot kanterna
      col += (hash(gl_FragCoord.xy + fract(uTime) * 91.7) - 0.5) * uGrain * (0.3 + length(col));
      gl_FragColor = vec4(col * uAmt, 1.0);
    }`
});
const prism = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), prismMat);
prism.frustumCulled = false; prism.renderOrder = -10; prism.visible = false; scene.add(prism);

titles.forEach((T) => { T.mat.uniforms.uAspect = prismMat.uniforms.uAspect; T.mat.uniforms.uRot = prismMat.uniforms.uRot; });
titles[1].mat.blending = THREE.NormalBlending; titles[1].mat.uniforms.uMode.value = 1;   // samma ljus som bakgrunden

/* Ringen ska ligga mitt i bilden trots att den lutar: räkna ut hur mycket den behöver flyttas */
const ringOff = new THREE.Vector2();
function centerRing(visH) {
  camera.position.set(0, 0, camFar); camera.rotation.set(0, 0, 0); camera.updateMatrixWorld(true);
  const e = new THREE.Euler(tiltBase, 0, CONFIG.roll), v = new THREE.Vector3();
  ringOff.set(0, 0);
  // ringens fyra ytterpunkter (vänster, höger, närmast, längst bort) ska ligga lika långt från bildens mitt
  for (let it = 0; it < 5; it++) {
    const pt = (a) => { v.set(Math.sin(a) * R, 0, Math.cos(a) * R).applyEuler(e); v.x += ringOff.x; v.y += ringOff.y; v.project(camera); return { x: v.x, y: v.y }; };
    const l = pt(-Math.PI / 2), r = pt(Math.PI / 2), n = pt(0), f = pt(Math.PI);
    ringOff.x -= (l.x + r.x + n.x + f.x) / 4 * visW / 2; ringOff.y -= (l.y + r.y + n.y + f.y) / 4 * visH / 2;
  }
}

/* Om-delens två böjda skärmar */
const PR = 7, PSPAN = 0.63, PSTEP = 0.84;
const photoG = new THREE.Group(); scene.add(photoG);
// En bild till texten: snöinspelningen. Scenbilden visas på Om oss-sidan
const photos = ['../assets/kontakt.jpg'].map((src, i) => {
  const uniforms = { map: { value: null }, uBright: { value: 1 }, uAlpha: { value: 0 }, uReflect: { value: 0 }, uReady: { value: 0 } };
  const mat = new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, transparent: true });
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(PR, PR, PR * PSPAN * 2 / 3, 40, 1, true, -PSPAN / 2, PSPAN), mat);
  mesh.rotation.y = Math.PI - i * PSTEP;
  photoG.add(mesh);
  const P = { mesh, uniforms, aspect: 0 };
  new THREE.TextureLoader().load(src, (tex) => {
    uniforms.map.value = tex; uniforms.uReady.value = 1;
    P.aspect = tex.image.width / tex.image.height;
    fitPhotos();
  });
  return P;
});

// På stående skärm fyller bilden hela bredden överst och texten ligger direkt under. Bildens höjd är det som blir över när texten har fått sin plats.
let omCamZ = 3.4, omPhotoY = 2.6, omPhotoH = 0;
function fitPhotos() {
  photos.forEach((p) => {
    if (!p.aspect) return;
    const arc = PR * PSPAN, h = omPhotoH || arc / p.aspect, disp = arc / h;
    const ru = Math.min(1, disp / p.aspect), rv = Math.min(1, p.aspect / disp);      // bilden beskärs i stället för att tryckas ihop
    const g = new THREE.CylinderGeometry(PR, PR, h, 40, 1, true, -PSPAN / 2, PSPAN), uv = g.attributes.uv;
    for (let k = 0; k < uv.count; k++) uv.setXY(k, (1 - ru) / 2 + uv.getX(k) * ru, (1 - rv) / 2 + uv.getY(k) * rv);
    p.mesh.geometry.dispose(); p.mesh.geometry = g;
  });
}
function omLayout() {
  const root = $('#om');
  root.classList.toggle('om-stack', portrait);
  if (!portrait) { root.style.removeProperty('--om-top'); omPhotoH = 0; fitPhotos(); return; }
  const textH = Math.max(0, ...[...root.querySelectorAll('.om-step.s2, .om-step.s3')].map((e) => e.offsetHeight));
  const top = 84, gap = 22, dots = 58;
  const hPx = Math.max(170, vh - top - gap - textH - gap - dots);
  const T = Math.tan(camera.fov * Math.PI / 360);
  omCamZ = PR * Math.sin(PSPAN / 2) / (T * vw / vh) - PR * Math.cos(PSPAN / 2);      // bildens kanter når precis skärmens kanter
  const visH = 2 * (PR + omCamZ) * T;
  omPhotoH = hPx / vh * visH;
  omPhotoY = (0.5 - (top + hPx / 2) / vh) * visH;
  root.style.setProperty('--om-top', (top + hPx + gap) + 'px');
  fitPhotos();
}

let tiltBase = CONFIG.tilt;
let vw = innerWidth, vh = innerHeight, portrait = false, camFar = CONFIG.camFar, camNear = CONFIG.camNear, journeyH = 1, omTop = 1, omH = 1, kontaktTop = 1, kunderTop = 1;
function resize() {
  vw = innerWidth; vh = innerHeight; portrait = vw / vh < 0.8;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, portrait ? 1.5 : 2));
  renderer.setSize(vw, vh, false);
  camera.aspect = vw / vh; camera.fov = portrait ? 62 : 45; camera.updateProjectionMatrix();
  prismMat.uniforms.uAspect.value = vw / vh;
  titles.forEach((T) => renderer.getDrawingBufferSize(T.mat.uniforms.uRes.value));
  camFar = portrait ? 29 : CONFIG.camFar; camNear = portrait ? -0.8 : CONFIG.camNear;
  tiltBase = portrait ? 0.98 : CONFIG.tilt;      // på mobil lutar ringen mer mot betraktaren, så att den fyller den höga skärmen
  journeyH = $('#journey').offsetHeight;
  omTop = $('#om').offsetTop; omH = $('#om').offsetHeight; kontaktTop = $('#kontakt').offsetTop; kunderTop = $('#kunder').offsetTop;
  fitMark();
  omLayout();
  const visH = 2 * camFar * Math.tan(camera.fov * Math.PI / 360);
  visW = visH * camera.aspect;
  const tw = visW * (portrait ? 0.74 : CONFIG.titleWidth);
  const hA = tw / titles[0].aspect, wB = tw * titles[1].width * (portrait ? 1.7 : 1), hB = wB / titles[1].aspect;
  // ordmärke, underrad och knappar står med samma avstånd emellan, och hela gruppen är centrerad i höjdled
  const gap = hA * CONFIG.heroGap, capA = hA * 0.554, capB = hB * 0.554, btnH = (vw <= 760 ? 48 : 56) / vh * visH;      // streckets höjd
  const topY = (capA + gap + capB + gap + btnH) / 2, tagTop = topY - capA - gap, btnTop = tagTop - capB - gap;
  titles[0].mesh.scale.set(tw, hA, 1); titles[0].mesh.position.y = topY - hA * 0.3;
  titles[1].mesh.scale.set(wB, hB, 1); titles[1].mesh.position.y = tagTop - hB * 0.3;
  $('#intro').style.setProperty('--btn-top', (vh / 2 - btnTop / visH * vh).toFixed(0) + 'px');
  stripY = -(hA * 0.5 + hB + H * 0.5 + (portrait ? 3.4 : 2.2));
  centerRing(visH);
  $('#intro').style.setProperty('--th', ((hA * 0.82 + hB * 1.25) / visH * vh).toFixed(0) + 'px');
}

/* ---------- Val av film ---------- */
let rot = -1.4, rotT = 0, sel = -1, lastTouch = performance.now(), wasGallery = false, autoOff = false;
const index = () => Math.round(rotT / STEP);
function select(i) { const k = index(); let d = mod(i - k); if (d > N / 2) d -= N; rotT = (k + d) * STEP; lastTouch = performance.now(); autoOff = true; }
function stepBy(d) { rotT = (index() + d) * STEP; lastTouch = performance.now(); autoOff = true; }
const cue = $('#intro-cue'); if (cue) cue.addEventListener('click', () => toGallery());
function toGallery() { scrollTo({ top: vh * (vw <= 760 ? 1 : CONFIG.travel + 0.1), behavior: REDUCE ? 'auto' : 'smooth' }); }

const chips = $('#chips');
const chipBtns = FILMS.map((f, i) => {
  const li = document.createElement('li'), b = document.createElement('button');
  b.type = 'button'; b.innerHTML = `<span>${pad2(i + 1)}</span>`; b.title = `${f.t}, ${f.c}`; b.setAttribute('aria-label', `${pad2(i + 1)} ${f.t}, ${f.c}`);
  b.style.backgroundImage = `url(../assets/poster-${pad2(i + 1)}.jpg)`;
  b.addEventListener('click', () => select(i));
  li.appendChild(b); chips.appendChild(li);
  return b;
});
/* Två lägen för filmerna: närbild (inne i ringen) och översikt (alla tolv på en gång) */
const ov = $('#ov'), ovGrid = $('#ov-grid'), viewToggle = $('#view-toggle'), viewZoom = $('#view-zoom'), viewAll = $('#view-all');
let ovOpen = false, ovAmt = 0;
const ovTiles = FILMS.map((f, i) => {
  const li = document.createElement('li'), b = document.createElement('button');
  b.type = 'button'; b.className = 'ov-tile'; b.style.setProperty('--i', i);
  b.setAttribute('aria-label', `${f.t}, ${f.c}`);
  b.innerHTML = `<span class="ov-media" style="background-image:url(../assets/poster-${pad2(i + 1)}.jpg)"></span><span class="ov-cap"><span class="t">${f.t}</span><span class="c">${f.c}</span></span>`;
  const media = b.firstChild; let vid = null;
  const play = () => { if (vid || REDUCE) return; vid = document.createElement('video'); vid.muted = true; vid.loop = true; vid.playsInline = true; vid.src = f.src; media.appendChild(vid); vid.play().catch(() => {}); };
  const stop = () => { if (vid) { vid.remove(); vid = null; } };
  b.addEventListener('pointerenter', () => { if (FINE) play(); });
  b.addEventListener('pointerleave', stop);
  b.addEventListener('click', () => { stop(); setOverview(false); select(i); });
  li.appendChild(b); ovGrid.appendChild(li);
  return b;
});
function setOverview(open) {
  ovOpen = open;
  ov.classList.toggle('open', open); ov.setAttribute('aria-hidden', open ? 'false' : 'true');
  viewZoom.classList.toggle('on', !open); viewAll.classList.toggle('on', open);
  viewZoom.setAttribute('aria-pressed', String(!open)); viewAll.setAttribute('aria-pressed', String(open));
  ovTiles.forEach((b, i) => { b.classList.toggle('cur', i === sel); b.tabIndex = open ? 0 : -1; });
  autoOff = true; cursor.classList.remove('on');
}
viewZoom.addEventListener('click', () => setOverview(false));
viewAll.addEventListener('click', () => setOverview(true));
ovTiles.forEach((b) => { b.tabIndex = -1; });

// knappen "Alla" sist i raden av småbilder öppnar översikten
const allLi = document.createElement('li'), allBtn = document.createElement('button');
allLi.className = 'chip-all-li'; allBtn.type = 'button'; allBtn.className = 'chip-all'; allBtn.id = 'gal-all';
allBtn.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="1" y="1" width="6" height="6" rx="1.2"/><rect x="9" y="1" width="6" height="6" rx="1.2"/><rect x="1" y="9" width="6" height="6" rx="1.2"/><rect x="9" y="9" width="6" height="6" rx="1.2"/></svg><span>' + (EN ? 'All' : 'Alla') + '</span>';
allBtn.setAttribute('aria-label', EN ? 'Show all films in an overview' : 'Visa alla filmer i en översikt');
allBtn.addEventListener('click', () => setOverview(true));
allLi.appendChild(allBtn); chips.appendChild(allLi);

$('#gal-prev').addEventListener('click', () => stepBy(-1));
$('#gal-next').addEventListener('click', () => stepBy(1));
$('#gal-play').addEventListener('click', () => openFilm(mod(index())));
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { if (ovOpen && lightbox.hidden) return setOverview(false); return closeFilm(); }
  if (!lightbox.hidden || tNow < 0.8 || scrollY >= journeyH - vh * 0.5) return;
  if (e.key === 'ArrowRight') stepBy(1); else if (e.key === 'ArrowLeft') stepBy(-1);
});

/* ---------- Dra, peka och klicka i scenen ---------- */
const stage = $('#stage'), ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
const look = { x: 0, y: 0, tx: 0, ty: 0 };
let dragging = false, dragX = 0, dragMoved = 0, tNow = 0, hoverI = -1;
function pick(e) {
  ndc.set((e.clientX / vw) * 2 - 1, -(e.clientY / vh) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hit = ray.intersectObjects(meshes, false)[0];
  return hit ? hit.object.userData.i : -1;
}
stage.addEventListener('pointerdown', (e) => {
  if (e.button || ovOpen || e.target.closest('a,button')) return;
  dragging = true; dragX = e.clientX; dragMoved = 0;
  try { stage.setPointerCapture(e.pointerId); } catch (err) {}
  stage.classList.add('drag');
});
stage.addEventListener('pointermove', (e) => {
  look.tx = (e.clientX / vw) * 2 - 1; look.ty = (e.clientY / vh) * 2 - 1;
  if (dragging) {
    const dx = e.clientX - dragX; dragX = e.clientX; dragMoved += Math.abs(dx);
    rotT += dx * (tNow < 0.5 ? 1 : -1) * 0.0032 * Math.max(1, 900 / vw);   // utifrån och inifrån vänder riktningen
    lastTouch = performance.now(); if (tNow > 0.5) autoOff = true;
    cursor.classList.remove('on');
  } else if (FINE) {
    hoverI = ovOpen || e.target.closest('a,button') ? -1 : pick(e);
    cursor.style.setProperty('--x', e.clientX + 'px'); cursor.style.setProperty('--y', e.clientY + 'px');
    cursor.textContent = tNow > 0.8 && hoverI === sel ? (EN ? 'Play' : 'Spela') : (EN ? 'Select' : 'Välj');
    hint.textContent = hoverI >= 0 ? `${pad2(hoverI + 1)}  ${FILMS[hoverI].t} · ${FILMS[hoverI].c}` : HINT;
    cursor.classList.toggle('on', hoverI >= 0 && lightbox.hidden);
  }
});
function dragEnd(e) {
  if (!dragging) return;
  dragging = false; stage.classList.remove('drag'); lastTouch = performance.now();
  if (dragMoved < 6 && e.type === 'pointerup') {
    const i = pick(e);
    if (i < 0) return;
    if (tNow > 0.8) { if (i === sel) openFilm(i); else select(i); }
    else { select(i); toGallery(); }
  }
}
stage.addEventListener('pointerup', dragEnd);
stage.addEventListener('pointercancel', dragEnd);
stage.addEventListener('pointerleave', () => { hoverI = -1; cursor.classList.remove('on'); hint.textContent = HINT; });

/* ---------- Kunder: namnen bildar ett moln som svävar, och tänds i en våg ---------- */
const flow = $('#k-flow');
const flowEls = KUNDER.map((n) => { const s = document.createElement('span'); s.className = 'k-name'; s.innerHTML = '<b><i></i></b>'; s.querySelector('i').textContent = n; flow.appendChild(s); return s; });
// Molnet: de största namnen läggs först i mitten, resten söker sig utåt längs en spiral tills de får plats utan att krocka
function cloud() {
  const W = flow.clientWidth, H = flow.clientHeight; if (!W || !H) return;
  const small = W < 620, padX = small ? 9 : 34, padY = small ? 9 : 24, amp = small ? 0.5 : 1;
  flow.style.fontSize = '';
  const base = parseFloat(getComputedStyle(flow).fontSize);
  for (let attempt = 0; attempt < 8; attempt++) {
    flow.style.fontSize = (base * Math.pow(0.93, attempt)).toFixed(2) + 'px';
    const items = flowEls.map((el, i) => {
      el.style.setProperty('--k', i % 7 === 0 ? (small ? 1.6 : 2.1) : i % 3 === 1 ? (small ? 1.25 : 1.45) : 1);
      return { el, i, w: el.offsetWidth, h: el.offsetHeight };
    }).sort((p, q) => q.w * q.h - p.w * p.h);
    const placed = [], cx = W / 2, cy = H / 2, sx = Math.max(1, W / H * 0.85), sy = Math.max(1, H / W * 0.8);      // molnet följer scenens form: brett på liggande skärm, högt på stående
    let ok = true;
    for (const it of items) {
      let done = false;
      for (let t = 0; t < 900 && !done; t += 0.12) {
        const r = 3.2 * t, x = cx + r * Math.cos(t) * sx - it.w / 2, y = cy + r * Math.sin(t) * sy - it.h / 2;
        if (x < 0 || y < 0 || x + it.w > W || y + it.h > H) continue;
        if (placed.some((q) => x < q.x + q.w + padX && x + it.w + padX > q.x && y < q.y + q.h + padY && y + it.h + padY > q.y)) continue;
        it.x = x; it.y = y; placed.push(it); done = true;
      }
      if (!done) { ok = false; break; }
    }
    if (!ok && attempt < 7) continue;
    const far = Math.hypot(cx, cy);
    placed.forEach((it) => {
      const st = it.el.style, i = it.i;
      st.setProperty('--x', it.x.toFixed(1) + 'px'); st.setProperty('--y', it.y.toFixed(1) + 'px');
      st.setProperty('--fx', ((4 + i * 37 % 8) * (i % 2 ? 1 : -1) * amp).toFixed(1) + 'px');
      st.setProperty('--fy', ((4 + i * 53 % 7) * (i % 3 ? 1 : -1) * amp).toFixed(1) + 'px');
      st.setProperty('--t', (7 + i * 13 % 6) + 's'); st.setProperty('--dl', (-(i * 1.7 % 8)).toFixed(1) + 's');
      st.setProperty('--d', (Math.hypot(it.x + it.w / 2 - cx, it.y + it.h / 2 - cy) / far * 1.1).toFixed(2) + 's');      // molnet växer fram inifrån och ut
    });
    break;
  }
}
let cloudT = 0;
if ('ResizeObserver' in window) new ResizeObserver(() => cloud()).observe(flow);      // lägg om namnen varje gång ytan faktiskt ändrar storlek
cloud(); addEventListener('resize', () => { cloud(); clearTimeout(cloudT); cloudT = setTimeout(() => { cloud(); omLayout(); }, 300); });      // en gång till när fönstret har satt sig, t.ex. när mobilen vrids if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { cloud(); omLayout(); });
let flowOn = false, flowI = 0, flowLast = 0;
new IntersectionObserver((es) => { flowOn = es[0].isIntersecting; }, { threshold: 0.1 }).observe(flow);

/* ---------- Siffror som rullar fram, siffra för siffra ---------- */
document.querySelectorAll('[data-count]').forEach((el) => {
  el.setAttribute('aria-label', el.dataset.count);
  el.innerHTML = String(el.dataset.count).split('').map((d, i) => `<span class="odo" aria-hidden="true"><span class="odo-col" style="--d:${d};--i:${i}">${Array.from({ length: 10 }, (_, k) => `<span>${k}</span>`).join('')}</span></span>`).join('');
});

/* ---------- Text som rör sig in ---------- */
const statement = $('#statement');
/* Om-rubriken lever: bokstäverna fälls upp en i taget med scrollen, och sväller där pekaren är.
   Utan pekare sveper en långsam våg genom texten. */
var ST_LINES = EN ? ['The power of film', 'is to stir', 'emotions.'] : ['Filmens styrka', 'är att väcka', 'känslor.'], ST_RADIUS = 170, ST_WIDTH = 25, ST_WEIGHT = 350;
statement.setAttribute('aria-label', ST_LINES.join(' '));
statement.innerHTML = ST_LINES.map(function (ln) {
  return '<span class="ln" aria-hidden="true">' + ln.split('').map(function (ch) { return ch === ' ' ? ' ' : '<span class="l">' + ch + '</span>'; }).join('') + '</span>';
}).join('');
var letters = [].slice.call(statement.querySelectorAll('.l')).map(function (el) { return { el: el, v: 0, x: 0, cx: 0, cy: 0 }; });
var ptr = { x: -9999, y: -9999, t: -1e9 };
addEventListener('pointermove', function (e) { ptr.x = e.clientX; ptr.y = e.clientY; ptr.t = performance.now(); }, { passive: true });
function statementTick(wp, now) {
  var n = letters.length, i, L, r;
  for (i = 0; i < n; i++) { r = letters[i].el.getBoundingClientRect(); letters[i].cx = r.left + r.width / 2; letters[i].cy = r.top + r.height / 2; }
  var idle = !FINE || now - ptr.t > 2500, sr = statement.getBoundingClientRect();
  var wx = sr.left + ((now / 4200) % 1.5 - 0.25) * sr.width, R = ST_RADIUS * (innerWidth < 760 ? 0.55 : 1);
  for (i = 0; i < n; i++) {
    L = letters[i];
    var e = REDUCE ? 1 : Math.min(8, Math.max(0, wp * (n + 8) - i)) / 8; e = 1 - Math.pow(1 - e, 3);
    var dx = L.cx - (idle ? wx : ptr.x), dy = idle ? 0 : L.cy - ptr.y;
    var target = REDUCE ? 0 : Math.exp(-(dx * dx + dy * dy) / (2 * R * R)) * (idle ? 0.55 : 1);
    L.v = L.v * 0.78 + (target - L.x) * 0.12; L.x += L.v;
    L.el.style.opacity = e;
    L.el.style.transform = e < 0.999 ? 'translateY(' + ((1 - e) * 0.45).toFixed(3) + 'em) rotateX(' + ((1 - e) * -88).toFixed(1) + 'deg)' : '';
    L.el.style.fontVariationSettings = '"wdth" ' + (100 + L.x * ST_WIDTH).toFixed(1) + ', "wght" ' + (500 + L.x * ST_WEIGHT).toFixed(0);
  }
}
function countUp(el) {
  const to = +el.dataset.count; if (REDUCE || !to) return;
  const t0 = performance.now();
  (function tick(now) {
    const p = clamp((now - t0) / 1400);
    el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(tick);
  })(t0);
}
const io = new IntersectionObserver((es) => {
  es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in'); io.unobserve(e.target);
    const c = e.target.querySelector('[data-count]'); if (c) countUp(c);
  });
}, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));

/* ---------- Bildrutan ---------- */
const nav = $('#nav'), intro = $('#intro'), gal = $('#gal');
const OM_ONE = true;   // Om-delen i ett steg: bara meningen och en länk. Sätt false (och ta bort CSS-blocket "Kortare startsida") för att få tillbaka två steg.
const omSteps = [...document.querySelectorAll('.om-step')];
const omDots = [...document.querySelectorAll('.om-dots button')];
omDots.forEach((b, i) => b.addEventListener('click', () => scrollTo({ top: omTop + (omH - vh) * [0.08, 0.8][i], behavior: REDUCE ? 'auto' : 'smooth' })));

const navLinks = {};      // menyn leder till undersidorna, så inget val markeras efter avsnitt
let navCur = '';
// Kontakt: uppgifterna som stora rader, och ordmärket stort i foten
const mark = $('#k-mark'), kRows = $('#k-rows');
const markIn = document.createElement('span'); mark.appendChild(markIn);
'FILMUMINATI'.split('').forEach((ch) => { const s = document.createElement('span'); s.textContent = ch; markIn.appendChild(s); });
const markEls = [...markIn.children];
new IntersectionObserver((es) => { if (es[0].isIntersecting) kRows.classList.add('in'); }, { threshold: 0.12 }).observe(kRows);
function fitMark() {
  mark.style.fontSize = '100px';
  const w = markIn.offsetWidth; if (w) mark.style.fontSize = (100 * mark.clientWidth / w * 0.955) + 'px';
}
function kontaktTick(dt) {
  const r = mark.getBoundingClientRect();
  if (r.top < vh && r.bottom > 0) {
    const q = REDUCE ? 1 : clamp((vh - r.top) / (r.height * 1.05));      // bokstäverna reser sig en i taget när foten kommer in
    markEls.forEach((el, i) => { const e = 1 - Math.pow(1 - clamp(q * 1.7 - i * 0.065), 3); el.style.transform = `translateY(${((1 - e) * 112).toFixed(1)}%)`; });
  }
}
new IntersectionObserver((es) => { if (es[0].isIntersecting) $('#kunder').classList.add('in'); }, { threshold: 0.25 }).observe($('#kunder'));
/* ---------- Textrörelser (efter exemplen "Scramble text", "Split text mask reveal" och "Ticker" på motion.dev) ---------- */
// bokstäverna blandas och faller på plats från vänster
const SCR = 'ABCDEFGHIJKLMNOPRSTUVÅÄÖ', scrLow = SCR.toLowerCase();
function scramble(el, text, dur = 650) {
  if (REDUCE) { el.textContent = text; return; }
  cancelAnimationFrame(el._scr || 0);
  const t0 = performance.now();
  (function tick(now) {
    const p = Math.min(1, (now - t0) / dur), fixed = Math.floor(p * text.length);
    let out = text.slice(0, fixed);
    for (let i = fixed; i < text.length; i++) {
      const ch = text[i];
      out += /[a-zåäö]/.test(ch) ? scrLow[(Math.random() * scrLow.length) | 0] : /[A-ZÅÄÖ]/.test(ch) ? SCR[(Math.random() * SCR.length) | 0] : /[0-9]/.test(ch) ? ((Math.random() * 10) | 0) : ch;
    }
    el.textContent = out;
    if (p < 1) el._scr = requestAnimationFrame(tick); else el.textContent = text;
  })(t0);
}
// orden reser sig ur varsin lucka när texten kommer fram
function splitWords(el) {
  const words = el.textContent.trim().split(/\s+/);
  el.setAttribute('aria-label', words.join(' '));
  el.innerHTML = words.map((w, i) => `<span class="sw" aria-hidden="true"><span style="--i:${i}">${w}</span></span>`).join(' ');
}
document.querySelectorAll('.om-step .lead, .om-step .bio').forEach(splitWords);
// kontaktraderna blandas om när man pekar på dem
if (FINE) document.querySelectorAll('.k-rows a').forEach((a) => {
  const v = a.querySelector('.k-r-val span'), txt = v.textContent;
  a.addEventListener('pointerenter', () => scramble(v, txt, 520));
});
/* ---------- Knappar och meny med rörelse (efter exemplen "Rolling text button" och "Smooth tabs" på motion.dev) ---------- */
// rullande text: varje bokstav rullar upp och ersätts av samma bokstav underifrån
function rollText(a) {
  const txt = a.textContent.trim(), letters = (cls) => `<span class="${cls}">` + [...txt].map((ch, i) => `<span style="--i:${i}">${ch === ' ' ? '&nbsp;' : ch}</span>`).join('') + '</span>';
  a.setAttribute('aria-label', txt);
  a.innerHTML = `<span class="roll" aria-hidden="true">${letters('roll-a')}${letters('roll-b')}</span>`;
}
document.querySelectorAll('.intro-links a, .gal-play-t').forEach(rollText);
// menyn: en markering som glider mellan valen och studsar lätt på plats
const navEl = $('.nav nav'), navPill = document.createElement('span'), navAs = [];   // menyn sköts av nav.js
navPill.className = 'nav-pill'; navEl.appendChild(navPill);
let navHover = false;
function pillTo(a) {
  if (!a || !a.offsetWidth) { navPill.style.opacity = 0; return; }
  const r = a.getBoundingClientRect(), nr = navEl.getBoundingClientRect();
  navPill.style.opacity = 1; navPill.style.width = (r.width + 26) + 'px';
  navPill.style.transform = `translateX(${(r.left - nr.left - 13).toFixed(1)}px)`;
}
navAs.forEach((a) => { a.addEventListener('pointerenter', () => { navHover = true; pillTo(a); }); a.addEventListener('focus', () => pillTo(a)); });
navEl.addEventListener('pointerleave', () => { navHover = false; pillTo(navLinks[navCur] || null); });
const copyBtn = $('#copy-mail');
copyBtn.addEventListener('click', async () => {
  const mail = 'mans@filmuminati.com';
  try { await navigator.clipboard.writeText(mail); }
  catch (err) { const ta = document.createElement('textarea'); ta.value = mail; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e2) {} ta.remove(); }
  copyBtn.textContent = EN ? 'Copied ✓' : 'Kopierad ✓';
  setTimeout(() => { copyBtn.textContent = EN ? 'Copy email address' : 'Kopiera mejladressen'; }, 2200);
});
let counted = false, prismAmt = 0, prismLast = performance.now();
addEventListener('pointermove', (e) => { look.tx = (e.clientX / vw) * 2 - 1; look.ty = (e.clientY / vh) * 2 - 1; }, { passive: true });
let last = performance.now(), lastY = scrollY, vel = 0;
const t0 = performance.now();

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  const y = scrollY; vel += ((y - lastY) - vel) * 0.2; lastY = y;
  nav.classList.toggle('solid', y > journeyH - vh * 0.3);
  const where = y < vh * 0.7 ? '' : y < omTop - vh * 0.5 ? 'filmer' : y < kunderTop - vh * 0.5 ? 'om' : y < kontaktTop - vh * 0.5 ? 'kunder' : '';
  if (where !== navCur) {
    navCur = where;
    for (const k in navLinks) { if (k === where) navLinks[k].setAttribute('aria-current', 'true'); else navLinks[k].removeAttribute('aria-current'); }
    if (!navHover) pillTo(navLinks[where] || null);
  }

  // var på sidan är vi?
  const omP = clamp((y - omTop) / Math.max(1, omH - vh));
  const omExit = clamp((y - (omTop + omH - vh)) / vh);
  const photoVis = OM_ONE ? 0 : smooth(0.32, 0.48, omP) * (1 - smooth(0, 0.6, omExit));
  const contact = y > omTop + omH * 0.5;
  const leave = clamp((y - (journeyH - vh)) / (vh * 0.8));
  const ringVis = contact ? 0 : 1 - (vw <= 760 ? smooth(0.2, 1, leave) : smooth(0, 0.7, leave));      // mobil: ringen följer med ut ur bild hela vägen, så att den syns direkt när man scrollar upp igen
  const t = contact ? 0 : clamp(y / ((vw <= 760 ? 1 : CONFIG.travel) * vh)); tNow = t;      // mobil: resan in i ringen är exakt en skärm lång, som alla andra avsnitt

  ring.visible = ringVis > 0.01 && !document.hidden;
  if (ring.visible) {
    const g = smooth(0.6, 0.95, t), gallery = g > 0.9;
    ovAmt += ((ovOpen ? 1 : 0) - ovAmt) * (1 - Math.exp(-dt * 9)); if (Math.abs((ovOpen ? 1 : 0) - ovAmt) < 0.004) ovAmt = ovOpen ? 1 : 0;
    if (gallery && !wasGallery) lastTouch = now;
    wasGallery = gallery;

    // ringens vridning: snurrar fritt utifrån, låser på en film inifrån
    if (!dragging) {
      if (t < 0.5) { if (!REDUCE && lightbox.hidden) rotT += dt * CONFIG.spin; }
      else {
        const snap = Math.round(rotT / STEP) * STEP;
        rotT += (snap - rotT) * Math.min(1, dt * 6);
        if (gallery && !autoOff && !ovOpen && lightbox.hidden && !REDUCE && hoverI < 0 && now - lastTouch > CONFIG.auto * 1000) { rotT = snap + STEP; lastTouch = now; }
      }
    }
    rot += (rotT - rot) * (REDUCE ? 1 : 1 - Math.exp(-dt * 5));
    // start: rubriken sveps fram, en filmremsa löper under den och böjer sig sedan till ringen runt texten
    const sec = titleReady && !introHold ? Math.max(0, (now - introStart) / 1000) : 0;
    const skip = REDUCE || contact || introDone;
    const ck = skip ? 1 : Math.max(clamp((sec - CONFIG.introCurlAt) / CONFIG.introCurl), smooth(0.02, 0.2, t));
    const bend = ck < 0.5 ? 4 * ck * ck * ck : 1 - Math.pow(-2 * ck + 2, 3) / 2;
    const stripIn = skip ? 1 : Math.max(smooth(CONFIG.introStripAt, CONFIG.introStripAt + 0.9, sec), bend);
    if (bend >= 1) introDone = true;
    if (bend < 1) {
      const run = 1 - Math.pow(1 - clamp((sec - CONFIG.introStripAt) / (CONFIG.introCurlAt + 0.4 - CONFIG.introStripAt)), 3);
      rot = rotT = STEP / 2 - (1 - run) * 2.6;      // remsan löper och stannar med skarven mellan två filmer
      ring.rotation.y = 0;
      panels.forEach((p, i) => bendPanel(p, i, rot, bend));
      wasBent = true;
    } else {
      if (wasBent) { panels.forEach(resetPanel); wasBent = false; }
      ring.rotation.y = rot;
    }
    tiltG.scale.setScalar(1);

    // kameran: från översikt, genom ringens mitt, fram till filmen. I kontaktdelen står ringen lutad åt andra hållet.
    const flat = smooth(0.1, 0.85, t);
    tiltG.rotation.x = tiltBase * (1 - flat) * bend;
    tiltG.rotation.z = CONFIG.roll * (1 - flat) * (contact ? -1 : 1) * bend;
    tiltG.position.x = ringOff.x * (1 - flat) * bend;
    tiltG.position.y = leave * 3 + (1 - bend) * stripY + ringOff.y * (1 - flat) * bend;
    camera.position.set(0, -(portrait ? 1.05 : 0.6) * g, lerp(camFar, camNear, smooth(0, 0.88, t)) + ovAmt * 5.5);   // i översikten backar kameran och ringen tonas ner

    const s = mod(Math.round(rot / STEP));
    const drawIn = stripIn;
    panels.forEach((p, i) => {
      let a = (-i * STEP + rot) % (Math.PI * 2);
      if (a > Math.PI) a -= Math.PI * 2; if (a < -Math.PI) a += Math.PI * 2;
      const d = Math.abs(a / STEP), focus = 1 - smooth(0.25, 1, d);
      p.uniforms.uBright.value = lerp(0.9, lerp(CONFIG.dimmed, 1, focus), g) * (i === hoverI && !gallery ? 1.15 : 1) * lerp(0.62, 1, bend) * (1 - 0.85 * ovAmt);
      p.uniforms.uAlpha.value = smooth(i / N * 0.6, i / N * 0.6 + 0.4, drawIn) * ringVis;
      p.refl.visible = g > 0.02; p.refl.material.uniforms.uReflect.value = Math.max(g, 0.002);
      const play = (t > 0.6 ? d < 1.6 : d > N / 2 - (FINE ? 3.6 : 2.6)) && lightbox.hidden;
      if (play && p.v.paused) p.v.play().catch(() => {});
      if (!play && !p.v.paused && p.ready) p.v.pause();
    });

    if (s !== sel) {
      if (sel >= 0) chipBtns[sel].classList.remove('on');
      sel = s; chipBtns[s].classList.add('on');
      $('#gal-idx').textContent = pad2(s + 1); scramble($('#gal-title'), FILMS[s].t); $('#gal-client').textContent = FILMS[s].c;
    }
    const io1 = 1 - smooth(0.04, 0.3, t), go = contact ? 0 : smooth(0.8, 0.98, t);
    intro.style.opacity = io1; intro.style.visibility = io1 < 0.01 ? 'hidden' : 'visible';
    gal.style.opacity = go * (1 - ovAmt); gal.classList.toggle('on', go > 0.6 && !ovOpen);
    viewToggle.style.opacity = go * ovAmt; viewToggle.style.pointerEvents = ovOpen ? 'auto' : 'none';      // växeln syns bara i översikten, nertill
    if (go < 0.5 && ovOpen) setOverview(false);
    titles.forEach((T, k) => {
      const tt = skip ? 1 : clamp((sec - 0.1 - k * 0.22) / CONFIG.introText), e = 1 - Math.pow(1 - tt, 4);
      T.mesh.position.x = (k ? 1 : -1) * (1 - e) * visW * 0.06;
      T.mat.uniforms.uReveal.value = e;
      T.mat.uniforms.uOpacity.value = io1 * ringVis;
      T.mesh.visible = titleReady && e > 0.001 && io1 * ringVis > 0.01;
    });
    hint.style.opacity = io1 * (skip ? 1 : smooth(CONFIG.introCurlAt + CONFIG.introCurl * 0.75, CONFIG.introCurlAt + CONFIG.introCurl, sec));
  } else {
    titles.forEach((T) => { T.mesh.visible = false; });
    panels.forEach((p) => { if (!p.v.paused) p.v.pause(); });
  }

  // Om: böjda skärmar som sveper in från höger
  photoG.visible = photoVis > 0.01 && !document.hidden;
  if (photoG.visible) {
    // bilden glider in längs en båge från höger, driver sakta med scrollen och glider ut åt vänster när nästa kommer
    const idx = -1 + smooth(0.3, 0.54, omP);
    photoG.rotation.y = (portrait ? 0 : 0.27) + (0.5 - omP) * 0.05;     // bilden står lite in från kanten, intill texten
    photoG.position.y = portrait ? omPhotoY : 0.1;
    photos.forEach((p, i) => {
      const o = i - idx, a = photoVis * (1 - smooth(0.3, 0.85, Math.abs(o)));
      p.mesh.rotation.y = Math.PI - o * PSTEP;
      p.mesh.visible = a > 0.01; p.uniforms.uAlpha.value = a;
    });
    camera.position.set(0, 0, portrait ? omCamZ : 0);
  }
  look.x += (look.tx - look.x) * 0.06; look.y += (look.ty - look.y) * 0.06;
  const lookAmt = photoG.visible ? 1 : contact ? 0 : smooth(0.55, 0.9, t);
  camera.rotation.set(-look.y * CONFIG.look * 0.6 * lookAmt, -look.x * CONFIG.look * lookAmt, 0);
  // prismaljuset ligger bakom hela sidan: starkast i heron, lugnare bakom film och text, och vrids sakta med scrollen
  const pIn = introDone || REDUCE ? 1 : titleReady && !introHold ? smooth(0, 1.6, (now - introStart) / 1000) : 0;
  const pTarget = (contact || y > journeyH - vh ? CONFIG.prismRest : lerp(1, CONFIG.prismRest * 0.8, smooth(0.06, 0.5, t))) * pIn;
  prismAmt += (pTarget - prismAmt) * (1 - Math.exp(-Math.min(1, (now - prismLast) / 1000) * 3.5)); prismLast = now;   // följer verklig tid, så att ljuset hinner fram även när bildrutorna är få
  prism.visible = true;
  prismMat.uniforms.uAmt.value = prismAmt; titles[1].mat.uniforms.uLight.value = prismAmt * CONFIG.prismDark; prismMat.uniforms.uTime.value = now / 1000;
  prismMat.uniforms.uRot.value = (REDUCE ? 0 : Math.sin(now / 1000 * CONFIG.prismSpeed) * CONFIG.prismSway) + y / vh * 0.1;
  if (!document.hidden) renderer.render(scene, camera);
  kontaktTick(dt);
  if (flowOn && !REDUCE && now - flowLast > 150) {
    flowLast = now;
    flowEls[flowI].classList.add('lit'); flowEls[(flowI - 5 + flowEls.length) % flowEls.length].classList.remove('lit');
    flowI = (flowI + 1) % flowEls.length;
  }

  // Om: två steg som avlöser varandra
  if (y > omTop - vh && y < omTop + omH) {
    const al = OM_ONE ? [1, 0] : [1 - smooth(0.28, 0.38, omP), smooth(0.44, 0.56, omP)];
    omSteps.forEach((el, i) => {
      el.style.opacity = al[i]; el.style.visibility = al[i] < 0.01 ? 'hidden' : 'visible';
      el.style.setProperty('--dy', ((1 - al[i]) * (i ? 30 : -30)).toFixed(1) + 'px');
      el.classList.toggle('sw-in', al[i] > 0.3);
    });
    statementTick(clamp((y - (omTop - vh * 0.55)) / (vh * 0.55 + (omH - vh) * 0.12)), now);
    const stepNow = al[1] > 0.5 || omP > 0.4 ? 1 : 0;
    omDots.forEach((b, i) => b.classList.toggle('on', i === stepNow));
    if (al[1] > 0.5 && !counted) { counted = true; const st = $('#om .stats'); if (st) st.classList.add('go'); }
  }
}

addEventListener('resize', resize);
addEventListener('load', resize);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(resize);
resize();

/* ---------- Öppningen ---------- */
const loader = $('#loader'), ldPct = $('#ld-pct'), ldMark = document.querySelector('.ld-mark');
function openLoader() {
  if (!introHold) return;
  introHold = false; introStart = performance.now() + 450;      // startsekvensen börjar när skärmen har börjat dela sig
  loader.classList.add('open');
  document.documentElement.style.overflow = '';
  document.documentElement.classList.add('ready');
  setTimeout(() => loader.remove(), 1600);
}
if (REDUCE) { loader.remove(); introHold = false; document.documentElement.classList.add('ready'); }
else {
  document.documentElement.style.overflow = 'hidden';
  const ld0 = performance.now(); let shown = 0;
  requestAnimationFrame(() => ldMark.classList.add('in'));
  (function tick(now) {
    if (!introHold) return;
    const el = now - ld0, real = Math.min(1, postersLoaded / N) * (titleReady ? 1 : 0.8);
    const target = Math.min(real, el / 2100) * 100;              // räknar upp i takt med att bilderna laddas, men aldrig fortare än att man hinner se ikonen fyllas
    shown += (target - shown) * 0.12; ldPct.textContent = Math.round(shown); loader.style.setProperty('--p', shown.toFixed(1));
    if ((target >= 100 && shown > 98.5 && el > 2400) || el > 6000) { ldPct.textContent = 100; loader.style.setProperty('--p', 100); setTimeout(openLoader, 260); return; }
    requestAnimationFrame(tick);
  })(ld0);
}
requestAnimationFrame(frame);
