/* De una imagen a puntos: el retrato y la primera imagen de cada video (ver motor.ts). */
import {
  EXTENSION_PECHO,
  MARGEN_HOMBROS,
  LADO_MUESTRA,
  REALCE_RASGOS,
  RADIO_REALCE,
  CURVA_BRILLO,
  PISO_DENSIDAD,
  INICIO_CAIDA,
} from "@/lib/particulas/valores";

/* Generador pseudoaleatorio con semilla: los puntos quedan siempre iguales. */
export function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* Los números de 0 a cantidad - 1, en un orden al azar. */
export function ordenAlAzar(cantidad: number, azar: () => number) {
  const orden = Array.from({ length: cantidad }, (_, i) => i);
  for (let i = orden.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [orden[i], orden[j]] = [orden[j], orden[i]];
  }
  return orden;
}

/* Brillo (0…1) del píxel que empieza en k. */
const brilloDe = (data: Uint8ClampedArray, k: number) =>
  (0.299 * data[k] + 0.587 * data[k + 1] + 0.114 * data[k + 2]) / 255;

/*
  Lee la foto: brillo normalizado (0…1) y alfa de cada píxel, en un lienzo más grande que la foto:
  - abajo se agrega EXTENSION_PECHO a partir de la última franja de la camisa (promediada y desenfocada
    de costado, para que no se repitan costuras ni botones);
  - a los costados, donde la foto corta los hombros, se los continúa hacia afuera con la misma pendiente
    y se los hace caer en brazos. Es tela lisa: en puntos no se nota que es inventado.
  La foto ocupa LADO × LADO dentro del lienzo, corrida MARGEN píxeles a la derecha.
  Es lo más pesado del arranque: va aparte del motor para que la página responda entre una cosa y la otra.
*/
export function leerFoto(imagen: HTMLImageElement) {
  const LADO = LADO_MUESTRA;
  const MARGEN = Math.round(LADO * MARGEN_HOMBROS);
  const ANCHO = LADO + 2 * MARGEN;
  const ALTO = Math.round(LADO * (1 + EXTENSION_PECHO));
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = LADO;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Sin canvas 2D");
  ctx.drawImage(imagen, 0, 0, LADO, LADO);
  const { data } = ctx.getImageData(0, 0, LADO, LADO);

  const total = ANCHO * ALTO;
  const brillo = new Float32Array(total);
  const alfa = new Float32Array(total);
  const at = (x: number, y: number) => y * ANCHO + x + MARGEN; // x en coordenadas de la foto
  const valores: number[] = [];
  for (let y = 0; y < LADO; y++) {
    for (let x = 0; x < LADO; x++) {
      const k = (y * LADO + x) * 4;
      const j = at(x, y);
      brillo[j] = brilloDe(data, k);
      alfa[j] = data[k + 3] / 255;
      if (alfa[j] > 0.5) valores.push(brillo[j]);
    }
  }

  // Pecho: perfil de las últimas filas, suavizado de costado, repetido hacia abajo.
  const filas = Math.max(2, Math.round(LADO * 0.03));
  const perfilBrillo = new Float32Array(LADO);
  const perfilAlfa = new Float32Array(LADO);
  for (let x = 0; x < LADO; x++) {
    for (let y = LADO - filas; y < LADO; y++) {
      perfilBrillo[x] += brillo[at(x, y)] / filas;
      perfilAlfa[x] += alfa[at(x, y)] / filas;
    }
  }
  const rr = Math.round(LADO * 0.05);
  for (let x = 0; x < LADO; x++) {
    let sb = 0;
    let sa = 0;
    let n = 0;
    for (let k = -rr; k <= rr; k++) {
      const xx = x + k;
      if (xx < 0 || xx >= LADO) continue;
      sb += perfilBrillo[xx];
      sa += perfilAlfa[xx];
      n++;
    }
    for (let y = LADO; y < ALTO; y++) {
      brillo[at(x, y)] = sb / n;
      alfa[at(x, y)] = sa / n;
    }
  }

  // Hombros y brazos: para cada lado, el borde de la silueta fila por fila. Desde la fila en que el
  // borde toca el marco de la foto, se sigue hacia afuera: arranca con la pendiente del hombro y se va
  // haciendo vertical (el brazo), hasta un ancho máximo de casi todo el margen.
  const anchoMax = MARGEN * 0.9;
  for (const izquierda of [true, false]) {
    const borde = (y: number) => {
      // Distancia (px) entre el marco y la silueta en la fila y; -1 si la fila está vacía.
      for (let k = 0; k < LADO; k++) {
        const x = izquierda ? k : LADO - 1 - k;
        if (alfa[at(x, y)] > 0.5) return k;
      }
      return -1;
    };
    let corte = -1;
    for (let y = Math.floor(LADO * 0.5); y < LADO; y++) {
      if (borde(y) === 0) {
        corte = y;
        break;
      }
    }
    if (corte < 0) continue;
    const tramo = Math.max(2, Math.round(LADO * 0.04));
    const arriba = borde(Math.max(0, corte - tramo));
    const pendiente = Math.min(4, Math.max(0.4, arriba > 0 ? arriba / tramo : 1)); // px hacia afuera por fila

    for (let y = corte; y < ALTO; y++) {
      const t = y - corte;
      const ancho = anchoMax * (1 - Math.exp((-pendiente * t) / anchoMax));
      if (ancho < 0.5) continue;
      // Brillo de referencia: lo que hay justo adentro del marco en esa fila.
      let ref = 0;
      for (let k = 0; k < 6; k++) ref += brillo[at(izquierda ? k : LADO - 1 - k, y)] / 6;
      for (let k = 1; k <= Math.ceil(ancho); k++) {
        const x = izquierda ? -k : LADO - 1 + k;
        const suave = Math.min(1, Math.max(0, ancho - k + 1) / 3); // borde de afuera difuso
        brillo[at(x, y)] = ref * 0.92;
        alfa[at(x, y)] = suave;
      }
    }
  }

  const ordenados = Float32Array.from(valores).sort(); // ordena números sin función de comparación: mucho más rápido
  // Percentiles 4 y 96 dentro de la silueta para que los rasgos tengan contraste.
  const bajo = ordenados[Math.floor(ordenados.length * 0.04)] ?? 0;
  const alto = ordenados[Math.floor(ordenados.length * 0.96)] ?? 1;
  const mediana = ordenados[Math.floor(ordenados.length * 0.5)] ?? 0.5;
  for (let i = 0; i < total; i++) {
    // Afuera de la silueta, el valor medio: así el desenfoque no oscurece el borde de la cara.
    const l = alfa[i] > 0.5 ? brillo[i] : mediana;
    brillo[i] = Math.min(1, Math.max(0, (l - bajo) / (alto - bajo)));
  }
  const lienzo = { brillo, alfa, LADO, ANCHO, ALTO, MARGEN };
  if (REALCE_RASGOS <= 0) return lienzo;

  // Realce: brillo + k · (brillo − brillo desenfocado). Marca cejas, ojos, nariz y la línea de la boca.
  const r = Math.max(1, Math.round(LADO * RADIO_REALCE));
  const tmp = new Float32Array(total);
  const borroso = new Float32Array(total);
  for (let y = 0; y < ALTO; y++) {
    for (let x = 0; x < ANCHO; x++) {
      let suma = 0;
      let n = 0;
      for (let k = -r; k <= r; k++) {
        const xx = x + k;
        if (xx < 0 || xx >= ANCHO) continue;
        suma += brillo[y * ANCHO + xx];
        n++;
      }
      tmp[y * ANCHO + x] = suma / n;
    }
  }
  for (let y = 0; y < ALTO; y++) {
    for (let x = 0; x < ANCHO; x++) {
      let suma = 0;
      let n = 0;
      for (let k = -r; k <= r; k++) {
        const yy = y + k;
        if (yy < 0 || yy >= ALTO) continue;
        suma += tmp[yy * ANCHO + x];
        n++;
      }
      borroso[y * ANCHO + x] = suma / n;
    }
  }
  for (let i = 0; i < total; i++) {
    brillo[i] = Math.min(1, Math.max(0, brillo[i] + REALCE_RASGOS * (brillo[i] - borroso[i])));
  }
  return lienzo;
}

export type Foto = ReturnType<typeof leerFoto>;

/* Cuánto se apaga el pecho según la altura (0 arriba, 1 abajo de todo, extensión incluida). */
function caida(y: number) {
  if (y <= INICIO_CAIDA) return 1;
  const t = 1 - (y - INICIO_CAIDA) / (1 - INICIO_CAIDA);
  return Math.max(0, t * t);
}

/*
  Puntillismo: la misma densidad, repartida con difusión de error (Floyd–Steinberg sobre la cantidad
  de puntos que le toca a cada píxel). Queda parejo, sin grumos ni huecos, y se leen mejor los rasgos.
  Posiciones en lados de la foto: x de -0,5 a 0,5 (los brazos salen un poco de ese rango) y y de 0,5
  (arriba) a -0,5 - EXTENSION_PECHO (abajo).
*/
export function muestrearPuntillismo(foto: Foto, cantidad: number, azar: () => number) {
  const { brillo, alfa, LADO, ANCHO, ALTO, MARGEN } = foto;
  const total = ANCHO * ALTO;
  const peso = new Float32Array(total);
  let suma = 0;
  for (let i = 0; i < total; i++) {
    if (alfa[i] <= 0.5) continue;
    peso[i] = (PISO_DENSIDAD + Math.pow(brillo[i], CURVA_BRILLO)) * caida(Math.floor(i / ANCHO) / ALTO);
    suma += peso[i];
  }
  const objetivo = new Float32Array(total);
  for (let i = 0; i < total; i++) objetivo[i] = (peso[i] / suma) * cantidad;

  const elegidos: number[] = [];
  for (let y = 0; y < ALTO; y++) {
    const derecha = y % 2 === 0; // recorrido en serpentina
    for (let k = 0; k < ANCHO; k++) {
      const x = derecha ? k : ANCHO - 1 - k;
      const i = y * ANCHO + x;
      const v = objetivo[i];
      const n = Math.max(0, Math.round(v));
      for (let c = 0; c < n; c++) elegidos.push(i);
      const err = v - n;
      const dx = derecha ? 1 : -1;
      if (x + dx >= 0 && x + dx < ANCHO) objetivo[i + dx] += (err * 7) / 16;
      if (y + 1 < ALTO) {
        if (x - dx >= 0 && x - dx < ANCHO) objetivo[i + ANCHO - dx] += (err * 3) / 16;
        objetivo[i + ANCHO] += (err * 5) / 16;
        if (x + dx >= 0 && x + dx < ANCHO) objetivo[i + ANCHO + dx] += (err * 1) / 16;
      }
    }
  }

  const posiciones = new Float32Array(cantidad * 3);
  const shade = new Float32Array(cantidad);
  for (let p = 0; p < cantidad; p++) {
    // La difusión da casi exactamente `cantidad`; si faltan, se repiten algunos con otro desvío.
    const i = p < elegidos.length ? elegidos[p] : elegidos[Math.floor(azar() * elegidos.length)];
    posiciones[p * 3] = ((i % ANCHO) - MARGEN + azar()) / LADO - 0.5;
    posiciones[p * 3 + 1] = 0.5 - (Math.floor(i / ANCHO) + azar()) / LADO;
    shade[p] = brillo[i];
  }
  return { posiciones, shade };
}

/*
  Imagen del proyecto: una trama regular de cols × filas puntos sobre el recuadro (como la trama de
  puntos con que aparece la imagen real), cada uno con el brillo de la imagen en ese lugar. El encuadre es el
  de la página: llena el recuadro y recorta lo que sobra abajo (centrada, anclada arriba). Los puntos que sobran de la
  trama no se usan (brillo -1).
*/
export function muestrearImagen(
  imagen: HTMLImageElement | HTMLVideoElement,
  cantidad: number,
  aspecto: number,
  azar: () => number,
) {
  const cols = Math.max(4, Math.round(Math.sqrt(cantidad * aspecto)));
  const filas = Math.max(4, Math.floor(cantidad / cols));
  const canvas = document.createElement("canvas");
  canvas.width = cols;
  canvas.height = filas;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Sin canvas 2D");
  const esVideo = imagen instanceof HTMLVideoElement;
  const iw = esVideo ? imagen.videoWidth : imagen.naturalWidth || imagen.width;
  const ih = esVideo ? imagen.videoHeight : imagen.naturalHeight || imagen.height;
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, cols, filas);
  const sw = iw / ih > aspecto ? ih * aspecto : iw;
  const sh = iw / ih > aspecto ? ih : iw / aspecto;
  ctx.drawImage(imagen, (iw - sw) / 2, 0, sw, sh, 0, 0, cols, filas);
  const { data } = ctx.getImageData(0, 0, cols, filas);

  const lugares = cols * filas;
  const orden = ordenAlAzar(cantidad, azar);
  const posiciones = new Float32Array(cantidad * 2);
  const brillo = new Float32Array(cantidad);
  for (let i = 0; i < cantidad; i++) {
    const lugar = orden[i];
    if (lugar >= lugares) {
      brillo[i] = -1;
      continue;
    }
    const x = lugar % cols;
    const y = Math.floor(lugar / cols);
    posiciones[i * 2] = (x + 0.5) / cols - 0.5;
    posiciones[i * 2 + 1] = 0.5 - (y + 0.5) / filas;
    brillo[i] = brilloDe(data, lugar * 4);
  }
  return { posiciones, brillo };
}
