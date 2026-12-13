import * as THREE from "three";

/*
  Retrato de partículas (Three.js, un solo draw call).

  Cada punto tiene dos destinos: su lugar en la cara (muestreado de la foto, más puntos donde la
  imagen es más clara) y un lugar en una grilla. Todo el movimiento se calcula en el shader:
  - intro: los puntos llegan desde una nube y se juntan en la cara (~1,6 s);
  - morph (0 → 1, lo mueve el scroll): la cara se desarma y se rearma como grilla;
  - mouse: los puntos cerca del cursor (y de su estela reciente) se apartan y vuelven solos.
  Las coordenadas son píxeles CSS con el origen en el centro del canvas.
*/

const DURACION_INTRO = 1.6; // s
const VIDA_ESTELA = 0.9; // s que tarda en desaparecer el empujón de cada punto de la estela
const LARGO_ESTELA = 8;
const ESPACIO_GRILLA = 18; // px entre puntos de la grilla

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uIntro;
  uniform float uMorph;
  uniform float uPixelRatio;
  uniform float uFaceSize;
  uniform vec2 uFaceCenter;
  uniform vec2 uViewport;
  uniform float uRadio;
  uniform vec3 uEstela[${LARGO_ESTELA + 1}];

  attribute vec2 aGrid;
  attribute vec4 aSeed;
  attribute float aShade;
  attribute float aEnGrilla;

  varying float vAlpha;
  varying float vShade;

  void main() {
    vec2 dir = normalize(aSeed.xy - 0.5 + 0.0001);
    vec2 perp = vec2(-dir.y, dir.x);

    // Cara, con una respiración mínima para que no quede estática.
    vec2 cara = uFaceCenter + position.xy * uFaceSize;
    cara += vec2(sin(uTime * 0.9 + aSeed.x * 6.283), cos(uTime * 0.7 + aSeed.y * 6.283)) * 0.7;

    // Grilla que ocupa la pantalla, con una ondulación suave.
    vec2 grilla = aGrid * uViewport;
    grilla.y += sin(grilla.x * 0.012 + uTime * 0.8) * 4.0;

    // Morph escalonado: cada punto sale en su momento y pasa por una nube intermedia.
    float m = smoothstep(0.0, 1.0, clamp(uMorph * 1.6 - aSeed.z * 0.6, 0.0, 1.0));
    vec2 pos = mix(cara, grilla, m);
    pos += (dir * (90.0 + aSeed.w * 260.0) + perp * 60.0) * sin(m * 3.14159);

    // Intro: desde una nube amplia hasta la cara.
    float e = clamp((uIntro - aSeed.z * 0.3) / 0.7, 0.0, 1.0);
    float k = pow(1.0 - e, 3.0);
    pos += (dir * (160.0 + aSeed.w * 620.0) + perp * 180.0 * (aSeed.x - 0.5)) * k;

    // Mouse: empuje hacia afuera con un leve giro y caída cuadrática.
    for (int i = 0; i < ${LARGO_ESTELA + 1}; i++) {
      vec3 s = uEstela[i];
      if (s.z <= 0.0) continue;
      vec2 d = pos - s.xy;
      float dist = length(d);
      if (dist < uRadio) {
        float f = 1.0 - dist / uRadio;
        f *= f;
        vec2 n = d / max(dist, 0.001);
        pos += (n + vec2(-n.y, n.x) * 0.35) * f * s.z * uRadio * 0.55;
      }
    }

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 0.0, 1.0);

    float tamCara = 1.1 + aShade * 1.5;
    gl_PointSize = mix(tamCara, 2.0, m) * uPixelRatio;

    float brilloGrilla = aEnGrilla * (0.22 + 0.12 * sin(grilla.x * 0.01 - uTime * 1.2));
    vAlpha = mix(1.0, brilloGrilla, m) * smoothstep(0.0, 0.6, e);
    vShade = mix(aShade, 1.0, m);
  }
`;

const fragmentShader = /* glsl */ `
  varying float vAlpha;
  varying float vShade;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float borde = smoothstep(0.5, 0.25, d);
    vec3 color = vec3(mix(0.32, 1.0, vShade));
    gl_FragColor = vec4(color, vAlpha * borde);
  }
`;

/* Generador pseudoaleatorio con semilla: los puntos quedan siempre iguales. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* Muestrea la foto: devuelve posiciones normalizadas (-0,5…0,5) y brillo de cada punto. */
function muestrearRetrato(imagen: HTMLImageElement, cantidad: number, azar: () => number) {
  const LADO = 220;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = LADO;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Sin canvas 2D");
  ctx.drawImage(imagen, 0, 0, LADO, LADO);
  const { data } = ctx.getImageData(0, 0, LADO, LADO);

  // Brillo normalizado dentro de la silueta (percentiles 4 y 96) para que los rasgos tengan contraste.
  const total = LADO * LADO;
  const brillo = new Float32Array(total);
  const valores: number[] = [];
  for (let i = 0; i < total; i++) {
    const l = (0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2]) / 255;
    brillo[i] = l;
    if (data[i * 4 + 3] > 128) valores.push(l);
  }
  valores.sort((a, b) => a - b);
  const bajo = valores[Math.floor(valores.length * 0.04)] ?? 0;
  const alto = valores[Math.floor(valores.length * 0.96)] ?? 1;

  // Peso de cada píxel: más puntos donde es más claro; el pelo (oscuro) igual conserva su forma.
  const acumulado = new Float32Array(total);
  let suma = 0;
  for (let i = 0; i < total; i++) {
    const a = data[i * 4 + 3] / 255;
    const l = Math.min(1, Math.max(0, (brillo[i] - bajo) / (alto - bajo)));
    brillo[i] = l;
    // Se apaga hacia abajo para que los hombros no corten en seco ni le ganen a la cara.
    const y = Math.floor(i / LADO) / LADO;
    const caida = y > 0.72 ? Math.max(0, 1 - (y - 0.72) / 0.28) : 1;
    suma += a > 0.5 ? (0.05 + l * l * 1.2) * caida : 0;
    acumulado[i] = suma;
  }

  const posiciones = new Float32Array(cantidad * 3);
  const shade = new Float32Array(cantidad);
  for (let p = 0; p < cantidad; p++) {
    // Búsqueda binaria en la distribución acumulada.
    const objetivo = azar() * suma;
    let lo = 0;
    let hi = total - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (acumulado[mid] < objetivo) lo = mid + 1;
      else hi = mid;
    }
    const x = (lo % LADO) + azar();
    const y = Math.floor(lo / LADO) + azar();
    posiciones[p * 3] = x / LADO - 0.5;
    posiciones[p * 3 + 1] = 0.5 - y / LADO;
    shade[p] = brillo[lo];
  }
  return { posiciones, shade };
}

export interface RetratoParticulas {
  /* 0 = cara, 1 = grilla. Se suaviza dentro del bucle. */
  setMorph(valor: number): void;
  setActivo(activo: boolean): void;
  dispose(): void;
}

export function crearRetratoParticulas(
  contenedor: HTMLElement,
  imagen: HTMLImageElement,
): RetratoParticulas {
  // Si no hay WebGL, esto tira una excepción: el componente muestra la foto.
  const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: "high-performance" });
  const pixelRatio = Math.min(window.devicePixelRatio, 2);
  renderer.setPixelRatio(pixelRatio);
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.setAttribute("aria-hidden", "true");
  renderer.domElement.style.display = "block";
  contenedor.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -10, 10);

  // Cantidad de puntos según el tamaño de pantalla (menos en celulares).
  const area = window.innerWidth * window.innerHeight;
  const cantidad = Math.round(THREE.MathUtils.clamp(area / 50, 7000, 24000));
  const azar = mulberry32(43);
  const { posiciones, shade } = muestrearRetrato(imagen, cantidad, azar);

  // Grilla normalizada (-0,5…0,5) según la proporción de la pantalla al cargar.
  const cols = Math.max(8, Math.round(window.innerWidth / ESPACIO_GRILLA));
  const filas = Math.max(8, Math.round(window.innerHeight / ESPACIO_GRILLA));
  const lugares = cols * filas;
  const grilla = new Float32Array(cantidad * 2);
  const enGrilla = new Float32Array(cantidad);
  const seeds = new Float32Array(cantidad * 4);
  // Orden al azar: cada lugar de la grilla lo ocupa un punto tomado de cualquier parte de la cara.
  const orden = Array.from({ length: cantidad }, (_, i) => i);
  for (let i = orden.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [orden[i], orden[j]] = [orden[j], orden[i]];
  }
  for (let i = 0; i < cantidad; i++) {
    const lugar = orden[i] < lugares ? orden[i] : Math.floor(azar() * lugares);
    enGrilla[i] = orden[i] < lugares ? 1 : 0; // los que sobran se apagan
    grilla[i * 2] = ((lugar % cols) + 0.5) / cols - 0.5;
    grilla[i * 2 + 1] = 0.5 - (Math.floor(lugar / cols) + 0.5) / filas;
    for (let k = 0; k < 4; k++) seeds[i * 4 + k] = azar();
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(posiciones, 3));
  geometry.setAttribute("aGrid", new THREE.BufferAttribute(grilla, 2));
  geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 4));
  geometry.setAttribute("aShade", new THREE.BufferAttribute(shade, 1));
  geometry.setAttribute("aEnGrilla", new THREE.BufferAttribute(enGrilla, 1));

  const estela = new Float32Array((LARGO_ESTELA + 1) * 3);
  const uniforms = {
    uTime: { value: 0 },
    uIntro: { value: 0 },
    uMorph: { value: 0 },
    uPixelRatio: { value: pixelRatio },
    uFaceSize: { value: 600 },
    uFaceCenter: { value: new THREE.Vector2() },
    uViewport: { value: new THREE.Vector2(1, 1) },
    uRadio: { value: 90 },
    uEstela: { value: estela },
  };
  const material = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms,
    transparent: true,
    depthWrite: false,
    depthTest: false,
  });
  const puntos = new THREE.Points(geometry, material);
  puntos.frustumCulled = false;
  scene.add(puntos);

  /* Tamaño y lugar de la cara: a la derecha en escritorio, arriba y centrada en celular. */
  function ajustarTamano() {
    const w = contenedor.clientWidth;
    const h = contenedor.clientHeight;
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    camera.left = -w / 2;
    camera.right = w / 2;
    camera.top = h / 2;
    camera.bottom = -h / 2;
    camera.updateProjectionMatrix();
    uniforms.uViewport.value.set(w, h);
    if (w >= 768) {
      const lado = Math.min(h * 0.98, w * 0.56);
      uniforms.uFaceSize.value = lado;
      uniforms.uFaceCenter.value.set(w * 0.2, -h * 0.02);
      uniforms.uRadio.value = 95;
    } else {
      const lado = Math.min(w * 1.15, h * 0.62);
      uniforms.uFaceSize.value = lado;
      uniforms.uFaceCenter.value.set(0, h * 0.18);
      uniforms.uRadio.value = 70;
    }
  }
  ajustarTamano();
  const observadorTamano = new ResizeObserver(ajustarTamano);
  observadorTamano.observe(contenedor);

  // Mouse: posición actual (último lugar del arreglo) y estela de muestras que se apagan.
  type Muestra = { x: number; y: number; t: number };
  const muestras: Muestra[] = [];
  let mouse: { x: number; y: number } | null = null;
  let fuerzaMouse = 0;
  let tiempo = 0;
  let ultimaMuestra = -1;

  function onPointerMove(e: PointerEvent) {
    const r = contenedor.getBoundingClientRect();
    const x = e.clientX - r.left - r.width / 2;
    const y = -(e.clientY - r.top - r.height / 2);
    mouse = { x, y };
    if (tiempo - ultimaMuestra > 0.04) {
      muestras.push({ x, y, t: tiempo });
      if (muestras.length > LARGO_ESTELA) muestras.shift();
      ultimaMuestra = tiempo;
    }
  }
  function onPointerLeave() {
    mouse = null;
  }
  function onPointerUp(e: PointerEvent) {
    // En pantallas táctiles no hay cursor que quede apoyado.
    if (e.pointerType !== "mouse") mouse = null;
  }
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  document.documentElement.addEventListener("pointerleave", onPointerLeave);
  window.addEventListener("pointerup", onPointerUp, { passive: true });
  window.addEventListener("pointercancel", onPointerUp, { passive: true });

  let morphObjetivo = 0;
  let activo = false;
  let ultimo = performance.now();

  function cuadro() {
    const ahora = performance.now();
    // Se limita el paso para que al volver de una pausa no salte el tiempo.
    const dt = Math.min((ahora - ultimo) / 1000, 0.05);
    ultimo = ahora;
    tiempo += dt;

    uniforms.uTime.value = tiempo;
    uniforms.uIntro.value = Math.min(1, tiempo / DURACION_INTRO);
    const suavizado = 1 - Math.exp(-6 * dt);
    uniforms.uMorph.value += (morphObjetivo - uniforms.uMorph.value) * suavizado;

    fuerzaMouse += ((mouse ? 1 : 0) - fuerzaMouse) * (1 - Math.exp(-8 * dt));
    estela.fill(0);
    for (let i = 0; i < muestras.length; i++) {
      const edad = tiempo - muestras[i].t;
      const f = Math.max(0, 1 - edad / VIDA_ESTELA);
      estela[i * 3] = muestras[i].x;
      estela[i * 3 + 1] = muestras[i].y;
      estela[i * 3 + 2] = f * f * 0.8;
    }
    if (mouse) {
      estela[LARGO_ESTELA * 3] = mouse.x;
      estela[LARGO_ESTELA * 3 + 1] = mouse.y;
    }
    estela[LARGO_ESTELA * 3 + 2] = fuerzaMouse;

    renderer.render(scene, camera);
  }

  return {
    setMorph(valor) {
      morphObjetivo = THREE.MathUtils.clamp(valor, 0, 1);
    },
    setActivo(valor) {
      if (valor === activo) return;
      activo = valor;
      ultimo = performance.now();
      renderer.setAnimationLoop(activo ? cuadro : null);
    },
    dispose() {
      renderer.setAnimationLoop(null);
      observadorTamano.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
