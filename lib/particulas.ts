import * as THREE from "three";
import { PAUSA_CAMBIO_PROYECTO, lugaresDeNudos } from "@/lib/coreografia";

/*
  Retrato de partículas (Three.js, un solo draw call).

  Cada punto tiene dos destinos: su lugar en la cara (muestreado de la foto en puntillismo: más puntos
  donde la imagen es más clara, repartidos parejo) y un lugar en la ola. Todo el movimiento se
  calcula en el shader:
  - reposo: cada punto se mece un poco y titila, para que la cara no quede quieta;
  - intro: los puntos llegan desde una nube y se juntan en la cara (~1,6 s);
  - morph (0 → 1, lo mueve el scroll): la cara se desarma, pasa por una nube y se rearma como una ola
    de puntos en perspectiva, abajo de la pantalla;
  - hilo (0 → 1, lo mueve el scroll): en "Cómo trabajo", la ola se levanta y forma un hilo con un nudo
    por paso; el trazo (0 → 1) lo ilumina del primer nudo al último;
  - imagen (0 → 1, lo mueve el scroll): al llegar a Proyectos, el hilo se junta en el recuadro de la
    imagen del primer proyecto y la dibuja en puntos; cuando llega, se disuelve y queda la imagen real;
  - cambio de proyecto: las partículas reaparecen sobre la imagen, se desarman pasando por una nube y
    dibujan la imagen siguiente (A → B); después se disuelven otra vez;
  - polvo (0 → 1, lo mueve el scroll): al salir de Proyectos, la imagen del último proyecto vuelve a ser
    puntos que se sueltan por toda la pantalla, tenues, y se corren con el scroll a distintas velocidades
    (como si tuvieran profundidad);
  - vuelta (0 → 1, lo mueve el scroll): en Contacto, el polvo se junta y vuelve a ser la ola;
  - mouse: cada punto está atado a su lugar con un resorte (física en JS). El cursor lo empuja y lo
    arrastra en la dirección en que se mueve; al soltarlo vuelve, se pasa un poco y se asienta.
    Fuera de la cara (ola, hilo, polvo), el cursor deja un rastro de puntos que se apaga solo: cada uno
    aparta las partículas cercanas, que se tiñen del acento y vuelven a su lugar cuando el rastro se apaga.
  Las coordenadas son píxeles CSS con el origen en el centro del canvas.
*/

/* ── Valores ajustables ─────────────────────────── */

const DURACION_INTRO = 1.6; // s

// Ola: al bajar, los puntos forman un terreno en perspectiva que ondula abajo de la pantalla.
const COLUMNAS_OLA = 150;
const FILAS_OLA = 64;

// Imagen del primer proyecto
const DISOLUCION = 2.2; // qué tan rápido se apagan las partículas cuando aparece la imagen real (1/s)
const APARICION = 10; // qué tan rápido vuelven a aparecer al cambiar de proyecto (1/s)
const ESPERA_CAMBIO = 0.15; // s entre que aparecen y empiezan a moverse
const NUBE_CAMBIO = 160; // px que se abren al pasar de una imagen a otra

// Hilo de "Cómo trabajo": una línea entre el primer nudo y el último, y un anillo por nudo.
const PUNTOS_LINEA = 1300;
const PUNTOS_NUDO = 170; // por nudo; algunos forman el centro, que se enciende cuando llega el trazo
const GROSOR_HILO = 2.5; // px
const ONDA_HILO = 1.5; // px que ondula la línea

// Polvo (después de Proyectos)
const PARTE_POLVO = 0.35; // proporción de puntos que se ven
const BRILLO_POLVO = 0.32; // brillo máximo
const PARALAJE_POLVO = 0.35; // cuánto se corren con el scroll los más cercanos (1 = como la página)

// Mouse fuera de la cara: rastro de puntos que apartan las partículas.
const RASTRO = 12; // puntos del rastro
const PASO_RASTRO = 14; // px que tiene que moverse el cursor para sumar un punto
const VIDA_RASTRO = 2.2; // qué tan rápido se apaga cada punto (1/s)
const EMPUJE_RASTRO = 26; // px que corre a los puntos que tiene justo encima
const RADIO_RASTRO = 70; // px de alcance

// Cantidad de puntos: uno cada PX_POR_PUNTO px² de pantalla, entre un mínimo y un máximo.
const PX_POR_PUNTO = 68;
const PUNTOS_MIN = 6500;
const PUNTOS_MAX = 18000;

// Retrato
const MARGEN_CARA_CELULAR = 28; // px libres arriba de la foto en celular (la barra va encima)
const ESCALA_RETRATO = 0.8; // tamaño de la foto en escritorio (1 = toda la altura); el pecho llega al borde de abajo
const EXTENSION_PECHO = 0.25; // pecho agregado debajo de la foto, en proporción a su alto
const MARGEN_HOMBROS = 0.18; // cuánto pueden salir los hombros y brazos de cada costado de la foto
const LADO_MUESTRA = 300; // resolución a la que se lee la foto
const REALCE_RASGOS = 0.9; // cuánto se marcan cejas, ojos y boca (0 = sin realce)
const RADIO_REALCE = 0.012; // tamaño del desenfoque que define "rasgo", relativo al lado
const CURVA_BRILLO = 1.7; // > 1: los puntos se concentran más en lo claro
const PISO_DENSIDAD = 0.06; // densidad mínima en lo oscuro (pelo) para que no desaparezca
const INICIO_CAIDA = 0.8; // desde qué altura (0 arriba, 1 abajo, con el pecho agregado) se apaga el pecho
const TAM_PUNTO_MIN = 0.9; // px, punto más oscuro
const TAM_PUNTO_MAX = 2.7; // px, punto más claro
const GRIS_MIN = 0.22; // gris del punto más oscuro (1 = blanco)

// Movimiento en reposo
const VAIVEN = 1.4; // px que se mece cada punto
const ONDA = 1.1; // px de una ondulación lenta que recorre toda la cara
const TITILEO = 0.18; // cuánto varía el brillo de cada punto (0 = nada)

// Mouse (resortes). Los puntos vuelven despacio y sin rebote: el paso del cursor deja una estela.
const RADIO_MOUSE = 130; // px de alcance en escritorio
const RADIO_MOUSE_CELULAR = 95;
const REPULSION = 900; // px/s² con que el cursor aparta los puntos (quieto, los corre ~REPULSION/RIGIDEZ px)
const ARRASTRE = 1.6; // cuánto se llevan los puntos la velocidad del cursor
const RIGIDEZ = 22; // fuerza del resorte que los devuelve a su lugar (más bajo = vuelven más lento)
const AMORTIGUACION = 11; // más bajo = rebotan al volver; desde ~2·√RIGIDEZ vuelven sin pasarse
const DISPERSION = 0.5; // cuánto varía la fuerza entre puntos (0 = todos igual, borde marcado)
const TINTE_MOUSE = 1; // 1 = los puntos que corre el cursor se tiñen del acento; 0 = siguen blancos
const ACENTO = [1.0, 0.353, 0.122]; // #ff5a1f, el --acento de globals.css

/* GLSL necesita los decimales escritos (1 → 1.0). */
const f = (n: number) => (Number.isInteger(n) ? n.toFixed(1) : String(n));

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uIntro;
  uniform float uMorph;
  uniform float uPixelRatio;
  uniform float uFaceSize;
  uniform vec2 uFaceCenter;
  uniform vec2 uViewport;

  attribute vec2 aGrid;
  attribute vec4 aSeed;
  attribute float aShade;
  attribute float aEnGrilla;
  attribute vec2 aDesvio; // corrimiento por el mouse (px), calculado en JS
  attribute vec2 aImagen; // lugar en el recuadro de la imagen del proyecto (-0,5…0,5)
  attribute float aBrilloImagen; // brillo en ese lugar; < 0 = punto que no se usa en la imagen
  attribute vec2 aImagenB; // lo mismo para la imagen a la que se está cambiando
  attribute float aBrilloImagenB;

  uniform float uImagen;
  uniform vec2 uRectCentro;
  uniform vec2 uRectTam;
  uniform float uDisuelto;
  uniform float uCambio; // 0 = imagen A, 1 = imagen B

  attribute vec3 aHilo; // x: -1 = no se usa en el hilo, 0 = línea, 1…4 = nudo; y, z: azar para su lugar
  uniform float uHilo;
  uniform float uTrazo;
  uniform vec2 uHiloA; // primer nudo (px)
  uniform vec2 uHiloB; // último nudo (px)
  uniform vec4 uNudosT; // lugar de cada nudo a lo largo del hilo (0…1)
  uniform float uRadioNudo;
  uniform float uVuelta;
  uniform float uPolvo;
  uniform float uScroll; // px bajados desde que empezó el polvo
  uniform vec3 uRastro[${RASTRO}]; // x, y (px) y fuerza de cada punto del rastro del mouse

  varying float vAlpha;
  varying float vShade;
  varying float vTinte;

  void main() {
    vec2 dir = normalize(aSeed.xy - 0.5 + 0.0001);
    vec2 perp = vec2(-dir.y, dir.x);

    // Cara: cada punto se mece a su ritmo y una onda lenta recorre todo el retrato.
    vec2 cara = uFaceCenter + position.xy * uFaceSize;
    float ritmo = 0.6 + aSeed.w * 0.9;
    cara += vec2(sin(uTime * ritmo + aSeed.x * 6.283), cos(uTime * ritmo * 0.8 + aSeed.y * 6.283)) * ${f(VAIVEN)};
    cara += vec2(sin(position.y * 7.0 + uTime * 0.5), cos(position.x * 6.0 + uTime * 0.4)) * ${f(ONDA)};

    // Ola: grilla sobre un plano visto desde arriba (Z = profundidad), que ondula.
    float Z = 1.0 + aGrid.y * 7.0;
    float X = aGrid.x * (uViewport.x / uViewport.y) * (1.4 * Z + 2.2);
    float ola = sin(X * 0.55 + uTime * 0.6) * cos(Z * 0.45 - uTime * 0.35) * 0.35
              + sin(Z * 0.9 - uTime * 0.5) * 0.15;
    float foco = uViewport.y * 0.55;
    vec2 destino = vec2(foco * X / Z, foco * (ola - 1.25) / Z - uViewport.y * 0.04);
    float lejos = aGrid.y;
    float tamDestino = mix(2.6, 1.0, lejos);
    // Lo lejano se apaga antes: ahí los puntos se juntan y si no, el horizonte queda como una raya.
    float brilloDestino = aEnGrilla * (0.3 + 0.55 * smoothstep(-0.4, 0.5, ola))
                        * (1.0 - smoothstep(0.25, 0.85, lejos));

    // Morph escalonado: cada punto sale en su momento y pasa por una nube intermedia.
    float m = smoothstep(0.0, 1.0, clamp(uMorph * 1.6 - aSeed.z * 0.6, 0.0, 1.0));
    vec2 pos = mix(cara, destino, m);
    pos += (dir * (90.0 + aSeed.w * 260.0) + perp * 60.0) * sin(m * 3.14159);

    // Intro: desde una nube amplia hasta la cara.
    float e = clamp((uIntro - aSeed.z * 0.3) / 0.7, 0.0, 1.0);
    float k = pow(1.0 - e, 3.0);
    pos += (dir * (160.0 + aSeed.w * 620.0) + perp * 180.0 * (aSeed.x - 0.5)) * k;

    // Mouse: el corrimiento solo vale mientras el punto está en la cara.
    pos += aDesvio * (1.0 - m);

    // Hilo: la ola se levanta y forma una línea con un anillo por paso. El trazo la ilumina.
    vec2 eje = uHiloB - uHiloA;
    float largo = max(length(eje), 1.0);
    vec2 tang = eje / largo;
    vec2 normal = vec2(-tang.y, tang.x);
    float esNudo = step(0.5, aHilo.x);
    float esLinea = 1.0 - step(0.5, abs(aHilo.x));
    float tNudo = dot(uNudosT, vec4(equal(vec4(aHilo.x - 1.0), vec4(0.0, 1.0, 2.0, 3.0))));
    vec2 enLinea = uHiloA + eje * aHilo.y
                 + normal * ((aHilo.z - 0.5) * ${f(GROSOR_HILO)} + sin(aHilo.y * 18.0 + uTime * 1.3) * ${f(ONDA_HILO)});
    float esCentro = step(0.8, aHilo.z);
    float radio = mix(uRadioNudo * (0.93 + 0.14 * aHilo.z / 0.8), 3.5 * sqrt(max(aHilo.z - 0.8, 0.0) / 0.2), esCentro);
    vec2 enNudo = uHiloA + eje * tNudo + vec2(cos(aHilo.y * 6.28318), sin(aHilo.y * 6.28318)) * radio;
    vec2 enHilo = mix(enLinea, enNudo, esNudo);
    // La línea no entra en los anillos.
    vec4 aNudos = abs(vec4(aHilo.y) - uNudosT) * largo;
    float fuera = smoothstep(uRadioNudo + 2.0, uRadioNudo + 7.0, min(min(aNudos.x, aNudos.y), min(aNudos.z, aNudos.w)));
    float luzLinea = smoothstep(aHilo.y - 0.015, aHilo.y + 0.015, uTrazo);
    float luzNudo = smoothstep(tNudo - 0.01, tNudo + 0.03, uTrazo);
    float alfaHilo = esLinea * (0.16 + 0.6 * luzLinea) * fuera
                   + esNudo * mix(0.35 + 0.65 * luzNudo, luzNudo, esCentro);
    float tamHilo = mix(1.5 + 0.5 * luzLinea, 1.8 + 0.6 * luzNudo, esNudo);
    float mh = smoothstep(0.0, 1.0, clamp(uHilo * 1.5 - aSeed.x * 0.5, 0.0, 1.0));
    pos = mix(pos, enHilo, mh);
    pos += (perp * 70.0 * (aSeed.w - 0.5) + dir * 40.0) * sin(mh * 3.14159);

    // Imagen del proyecto: el hilo se junta en el recuadro, cada punto en su momento.
    float mi = smoothstep(0.0, 1.0, clamp(uImagen * 1.5 - aSeed.y * 0.5, 0.0, 1.0));
    float c = smoothstep(0.0, 1.0, clamp(uCambio * 1.4 - aSeed.x * 0.4, 0.0, 1.0));
    vec2 enImagen = uRectCentro + mix(aImagen, aImagenB, c) * uRectTam;
    enImagen += (dir * (0.35 + aSeed.w * 0.65) + perp * (aSeed.y - 0.5)) * ${f(NUBE_CAMBIO)} * sin(c * 3.14159);
    pos = mix(pos, enImagen, mi);
    pos += dir * (30.0 + aSeed.w * 110.0) * sin(mi * 3.14159);

    // Polvo: desde la imagen del último proyecto, cada punto va a un lugar al azar de la pantalla, que
    // sube con el scroll según su profundidad y da la vuelta.
    float profundidad = 0.25 + 0.75 * aSeed.w;
    float alto = uViewport.y + 40.0;
    float yPolvo = mod(aSeed.y * alto + uScroll * profundidad * ${f(PARALAJE_POLVO)}, alto) - alto * 0.5;
    vec2 enPolvo = vec2((aSeed.x - 0.5) * uViewport.x, yPolvo)
                 + vec2(sin(uTime * 0.15 + aSeed.z * 6.283), cos(uTime * 0.12 + aSeed.x * 6.283)) * 12.0;
    float mp = smoothstep(0.0, 1.0, clamp(uPolvo * 1.5 - aSeed.z * 0.5, 0.0, 1.0));
    float alfaPolvo = step(aSeed.z, ${f(PARTE_POLVO)}) * ${f(BRILLO_POLVO)} * (0.3 + 0.7 * profundidad);
    float tamPolvo = 0.9 + 1.4 * profundidad;
    pos = mix(pos, enPolvo, mp);
    pos += dir * (40.0 + aSeed.w * 140.0) * sin(mp * 3.14159);

    // Vuelta: el polvo se junta y arma la ola otra vez.
    float mv = smoothstep(0.0, 1.0, clamp(uVuelta * 1.5 - aSeed.y * 0.5, 0.0, 1.0));
    pos = mix(pos, destino, mv);
    pos += perp * 50.0 * (aSeed.x - 0.5) * sin(mv * 3.14159);
    float fin = max(mp, mv);

    // Mouse fuera de la cara: el rastro aparta los puntos (en la imagen de un proyecto, no).
    vec2 empuje = vec2(0.0);
    for (int i = 0; i < ${RASTRO}; i++) {
      vec2 d = pos - uRastro[i].xy;
      float g = exp(-dot(d, d) / ${f(RADIO_RASTRO * RADIO_RASTRO * 0.5)}) * uRastro[i].z;
      empuje += normalize(d + 0.0001) * g;
    }
    float conRastro = m * (1.0 - mi * (1.0 - fin));
    empuje *= ${f(EMPUJE_RASTRO)} * (0.6 + 0.8 * aSeed.w) * conRastro;
    pos += empuje;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 0.0, 1.0);

    float tamCara = mix(${f(TAM_PUNTO_MIN)}, ${f(TAM_PUNTO_MAX)}, aShade);
    float brilloImagen = mix(max(aBrilloImagen, 0.0), max(aBrilloImagenB, 0.0), c);
    float usadoImagen = mix(step(0.0, aBrilloImagen), step(0.0, aBrilloImagenB), c);
    float tamImagen = 1.2 + 1.6 * brilloImagen;
    float tam = mix(mix(mix(tamCara, tamDestino, m), tamHilo, mh), tamImagen, mi);
    tam = mix(mix(tam, tamPolvo, mp), tamDestino, mv);
    gl_PointSize = tam * uPixelRatio;

    // Los hombros se funden con el fondo en lugar de cortar en seco.
    float fundido = smoothstep(${f(-0.5 - EXTENSION_PECHO)}, ${f(-0.38 - EXTENSION_PECHO)}, position.y);
    float titileo = 1.0 - ${f(TITILEO)} * (0.5 + 0.5 * sin(uTime * (1.2 + aSeed.y * 1.6) + aSeed.x * 40.0));
    float alfaImagen = usadoImagen * (0.18 + 0.82 * brilloImagen) * (1.0 - uDisuelto);
    float alfa = mix(mix(mix(fundido * titileo, brilloDestino, m), alfaHilo, mh), alfaImagen, mi);
    alfa = mix(mix(alfa, alfaPolvo, mp), brilloDestino, mv);
    vAlpha = alfa * smoothstep(0.0, 0.6, e);
    vShade = mix(mix(mix(aShade, 1.0, m), brilloImagen, mi), 1.0, fin);
    vTinte = ${f(TINTE_MOUSE)} * max(smoothstep(3.0, 22.0, length(aDesvio)) * (1.0 - m), smoothstep(2.0, 14.0, length(empuje)));
  }
`;

const fragmentShader = /* glsl */ `
  varying float vAlpha;
  varying float vShade;
  varying float vTinte;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float borde = smoothstep(0.5, 0.25, d);
    vec3 color = vec3(mix(${f(GRIS_MIN)}, 1.0, vShade));
    color = mix(color, vec3(${ACENTO.map(f).join(", ")}), vTinte);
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

/*
  Lee la foto: brillo normalizado (0…1) y alfa de cada píxel, en un lienzo más grande que la foto:
  - abajo se agrega EXTENSION_PECHO a partir de la última franja de la camisa (promediada y desenfocada
    de costado, para que no se repitan costuras ni botones);
  - a los costados, donde la foto corta los hombros, se los continúa hacia afuera con la misma pendiente
    y se los hace caer en brazos. Es tela lisa: en puntos no se nota que es inventado.
  La foto ocupa LADO × LADO dentro del lienzo, corrida MARGEN píxeles a la derecha.
*/
function leerFoto(imagen: HTMLImageElement) {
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
      brillo[j] = (0.299 * data[k] + 0.587 * data[k + 1] + 0.114 * data[k + 2]) / 255;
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
  for (let y = LADO; y < ALTO; y++) {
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

  valores.sort((a, b) => a - b);
  // Percentiles 4 y 96 dentro de la silueta para que los rasgos tengan contraste.
  const bajo = valores[Math.floor(valores.length * 0.04)] ?? 0;
  const alto = valores[Math.floor(valores.length * 0.96)] ?? 1;
  const mediana = valores[Math.floor(valores.length * 0.5)] ?? 0.5;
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
function muestrearPuntillismo(imagen: HTMLImageElement, cantidad: number, azar: () => number) {
  const { brillo, alfa, LADO, ANCHO, ALTO, MARGEN } = leerFoto(imagen);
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
function muestrearImagen(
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
  const orden = Array.from({ length: cantidad }, (_, i) => i);
  for (let i = orden.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [orden[i], orden[j]] = [orden[j], orden[i]];
  }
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
    const k = lugar * 4;
    brillo[i] = (0.299 * data[k] + 0.587 * data[k + 1] + 0.114 * data[k + 2]) / 255;
  }
  return { posiciones, brillo };
}

export interface RetratoParticulas {
  /* 0 = cara, 1 = ola. Se suaviza dentro del bucle. */
  setMorph(valor: number): void;
  /* 0 = ola, 1 = hilo de "Cómo trabajo" armado. */
  setHilo(valor: number): void;
  /* Cuánto del hilo está iluminado: 0 = nada, 1 = hasta el último nudo. */
  setTrazo(valor: number): void;
  /* 0 = polvo, 1 = la ola otra vez (Contacto). */
  setVuelta(valor: number): void;
  /* 0 = la imagen del último proyecto, 1 = polvo suelto por la pantalla. */
  setPolvo(valor: number): void;
  /* 0 = ola, 1 = imagen del proyecto armada (y después disuelta). */
  setImagen(valor: number): void;
  /* Deshace la imagen actual (o el cuadro en que quedó el video `desde`) y arma la captura i (lugar en PARADAS). */
  cambiarProyecto(i: number, desde?: HTMLVideoElement): void;
  /* Dibuja el cuadro en que quedó un video; con null, vuelve a su primera imagen. */
  tomarCuadro(video: HTMLVideoElement | null): void;
  /* Suma la captura i cuando termina de bajar (hasta entonces, sus puntos no se ven). */
  cargarCaptura(i: number, img: HTMLImageElement): void;
  /* Cambia en silencio la captura que arman las partículas (sin animación): para cuando están disueltas. */
  fijarImagen(i: number): void;
  setActivo(activo: boolean): void;
  dispose(): void;
}

export function crearRetratoParticulas(
  contenedor: HTMLElement,
  imagen: HTMLImageElement,
  /* Cuántas capturas de proyectos hay (llegan después, con cargarCaptura) y el recuadro donde se muestran. Opcional. */
  proyecto?: { cantidad: number; recuadro: HTMLElement },
  /* Los cuatro nudos del hilo de "Cómo trabajo" (elementos de la página). Opcionales. */
  nudos: HTMLElement[] = [],
  /* Texto del inicio: en celular, la cara termina donde empieza. Opcional. */
  textoInicio: HTMLElement | null = null,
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
  const cantidad = Math.round(THREE.MathUtils.clamp(area / PX_POR_PUNTO, PUNTOS_MIN, PUNTOS_MAX));
  const azar = mulberry32(43);
  const { posiciones, shade } = muestrearPuntillismo(imagen, cantidad, azar);

  // Lugares de la ola (aGrid): x de -0,5 a 0,5 e y de 0 (cerca) a 1 (lejos). Si sobran puntos, se
  // apagan (aEnGrilla = 0). En pantallas chicas hay menos puntos, así que la ola tiene menos filas.
  const ajuste = Math.min(1, Math.sqrt((cantidad * 0.85) / (COLUMNAS_OLA * FILAS_OLA)));
  const cols = Math.round(COLUMNAS_OLA * ajuste);
  const filas = Math.round(FILAS_OLA * ajuste);
  const lugares = Math.min(cantidad, cols * filas);
  const destinos = new Float32Array(cantidad * 2);
  const enGrilla = new Float32Array(cantidad);
  const seeds = new Float32Array(cantidad * 4);
  // Orden al azar: cada lugar lo ocupa un punto tomado de cualquier parte de la cara.
  const orden = Array.from({ length: cantidad }, (_, i) => i);
  for (let i = orden.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [orden[i], orden[j]] = [orden[j], orden[i]];
  }
  for (let i = 0; i < cantidad; i++) {
    const usado = orden[i] < lugares;
    const lugar = usado ? orden[i] : Math.floor(azar() * lugares);
    enGrilla[i] = usado ? 1 : 0; // los que sobran se apagan
    destinos[i * 2] = ((lugar % cols) + 0.5) / cols - 0.5;
    destinos[i * 2 + 1] = Math.floor(lugar / cols) / (filas - 1);
    for (let k = 0; k < 4; k++) seeds[i * 4 + k] = azar();
  }

  // Hilo: a cada punto le toca la línea, un nudo o nada (orden al azar, como en la ola).
  const hilo = new Float32Array(cantidad * 3);
  const ordenHilo = Array.from({ length: cantidad }, (_, i) => i);
  for (let i = ordenHilo.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [ordenHilo[i], ordenHilo[j]] = [ordenHilo[j], ordenHilo[i]];
  }
  for (let i = 0; i < cantidad; i++) {
    const k = ordenHilo[i];
    if (k < PUNTOS_LINEA) {
      hilo[i * 3] = 0;
      hilo[i * 3 + 1] = (k + azar()) / PUNTOS_LINEA; // repartidos parejo a lo largo
    } else if (k < PUNTOS_LINEA + 4 * PUNTOS_NUDO) {
      hilo[i * 3] = 1 + Math.floor((k - PUNTOS_LINEA) / PUNTOS_NUDO);
      hilo[i * 3 + 1] = azar();
    } else {
      hilo[i * 3] = -1;
      hilo[i * 3 + 1] = azar();
    }
    hilo[i * 3 + 2] = azar();
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(posiciones, 3));
  geometry.setAttribute("aGrid", new THREE.BufferAttribute(destinos, 2));
  geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 4));
  geometry.setAttribute("aShade", new THREE.BufferAttribute(shade, 1));
  geometry.setAttribute("aEnGrilla", new THREE.BufferAttribute(enGrilla, 1));
  geometry.setAttribute("aHilo", new THREE.BufferAttribute(hilo, 3));

  // Imágenes de los proyectos: empiezan vacías y se completan a medida que bajan (cargarCaptura), para que la
  // cara no las espere.
  const vacia = { posiciones: new Float32Array(cantidad * 2), brillo: new Float32Array(cantidad).fill(-1) };
  const imagenes = Array.from({ length: proyecto?.cantidad ?? 0 }, () => vacia);
  const crearAtributo = (datos: Float32Array, tam: number) => {
    const a = new THREE.BufferAttribute(new Float32Array(datos), tam);
    a.setUsage(THREE.DynamicDrawUsage);
    return a;
  };
  const primera = imagenes[0] ?? vacia;
  const imagenA = crearAtributo(primera.posiciones, 2);
  const brilloA = crearAtributo(primera.brillo, 1);
  const imagenB = crearAtributo(primera.posiciones, 2);
  const brilloB = crearAtributo(primera.brillo, 1);
  geometry.setAttribute("aImagen", imagenA);
  geometry.setAttribute("aBrilloImagen", brilloA);
  geometry.setAttribute("aImagenB", imagenB);
  geometry.setAttribute("aBrilloImagenB", brilloB);
  const cargar = (pos: THREE.BufferAttribute, bri: THREE.BufferAttribute, i: number) => {
    const datos = imagenes[i] ?? vacia;
    (pos.array as Float32Array).set(datos.posiciones);
    (bri.array as Float32Array).set(datos.brillo);
    pos.needsUpdate = true;
    bri.needsUpdate = true;
  };
  let proyectoA = 0;
  let proyectoB = 0;
  let inicioCambio = -1; // tiempo en que empezó el cambio de proyecto; -1 = sin cambio

  // Física del mouse: corrimiento y velocidad de cada punto, y su lugar en pantalla (px).
  const desvio = new Float32Array(cantidad * 2);
  const velocidad = new Float32Array(cantidad * 2);
  const base = new Float32Array(cantidad * 2);
  const atributoDesvio = new THREE.BufferAttribute(desvio, 2);
  atributoDesvio.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute("aDesvio", atributoDesvio);
  let radioMouse = RADIO_MOUSE;
  const uniforms = {
    uTime: { value: 0 },
    uIntro: { value: 0 },
    uMorph: { value: 0 },
    uPixelRatio: { value: pixelRatio },
    uFaceSize: { value: 600 },
    uFaceCenter: { value: new THREE.Vector2() },
    uViewport: { value: new THREE.Vector2(1, 1) },
    uImagen: { value: 0 },
    uRectCentro: { value: new THREE.Vector2() },
    uRectTam: { value: new THREE.Vector2(1, 1) },
    uDisuelto: { value: 0 },
    uCambio: { value: 0 },
    uHilo: { value: 0 },
    uTrazo: { value: 0 },
    uHiloA: { value: new THREE.Vector2() },
    uHiloB: { value: new THREE.Vector2(1, 0) },
    uNudosT: { value: new THREE.Vector4(0, 1 / 3, 2 / 3, 1) },
    uRadioNudo: { value: 14 },
    uVuelta: { value: 0 },
    uPolvo: { value: 0 },
    uScroll: { value: 0 },
    uRastro: { value: Array.from({ length: RASTRO }, () => new THREE.Vector3(0, 0, 0)) },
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
      const lado = Math.min(h * 0.98, w * 0.56) * ESCALA_RETRATO;
      uniforms.uFaceSize.value = lado;
      // La foto queda más arriba y el pecho agregado baja hasta el borde.
      uniforms.uFaceCenter.value.set(w * 0.2, -h / 2 + lado * (0.5 + EXTENSION_PECHO));
      radioMouse = RADIO_MOUSE;
    } else {
      // Foto + pecho agregado terminan donde empieza el texto, sea cual sea el alto de la pantalla.
      const finCara = textoInicio ? textoInicio.offsetTop : h * 0.55;
      const espacio = Math.min(w * 1.15, h * 0.62, finCara - MARGEN_CARA_CELULAR);
      const lado = espacio / (1 + EXTENSION_PECHO);
      uniforms.uFaceSize.value = lado;
      uniforms.uFaceCenter.value.set(0, h / 2 - (finCara - espacio) - lado / 2);
      radioMouse = RADIO_MOUSE_CELULAR;
    }
    const centro = uniforms.uFaceCenter.value;
    const lado = uniforms.uFaceSize.value;
    for (let i = 0; i < cantidad; i++) {
      base[i * 2] = centro.x + posiciones[i * 3] * lado;
      base[i * 2 + 1] = centro.y + posiciones[i * 3 + 1] * lado;
    }
  }
  ajustarTamano();
  const observadorTamano = new ResizeObserver(ajustarTamano);
  observadorTamano.observe(contenedor);
  if (textoInicio) observadorTamano.observe(textoInicio); // si cambia de alto (tipografía, ancho), la cara se reubica

  // Mouse: posición actual y velocidad (suavizada). Al salir, la fuerza se apaga en el último lugar.
  let mouse: { x: number; y: number } | null = null;
  let ultimoMouse = { x: 0, y: 0 };
  let mouseAnterior: { x: number; y: number } | null = null;
  const velMouse = { x: 0, y: 0 };
  let fuerzaMouse = 0;
  let tiempo = 0;
  let enReposo = true; // ningún punto corrido: se saltea la física

  function onPointerMove(e: PointerEvent) {
    const r = contenedor.getBoundingClientRect();
    mouse = { x: e.clientX - r.left - r.width / 2, y: -(e.clientY - r.top - r.height / 2) };
    ultimoMouse = mouse;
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

  /* Un paso de la física: resorte amortiguado + empuje y arrastre del cursor (caída gaussiana). */
  function pasoFisica(dt: number) {
    const sigma = radioMouse * 0.5;
    const alcance2 = radioMouse * radioMouse;
    const hayMouse = fuerzaMouse > 0.001;
    const freno = Math.exp(-AMORTIGUACION * dt);
    let movimiento = 0;
    for (let i = 0; i < cantidad; i++) {
      const ix = i * 2;
      const iy = ix + 1;
      let ax = -RIGIDEZ * desvio[ix];
      let ay = -RIGIDEZ * desvio[iy];
      if (hayMouse) {
        const dx = base[ix] + desvio[ix] - ultimoMouse.x;
        const dy = base[iy] + desvio[iy] - ultimoMouse.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < alcance2 * 4) {
          const dist = Math.sqrt(d2) || 1;
          const g = Math.exp(-d2 / (sigma * sigma)) * fuerzaMouse * (1 + (seeds[i * 4 + 3] - 0.5) * DISPERSION * 2);
          ax += (dx / dist) * REPULSION * g + velMouse.x * ARRASTRE * g;
          ay += (dy / dist) * REPULSION * g + velMouse.y * ARRASTRE * g;
        }
      }
      velocidad[ix] = (velocidad[ix] + ax * dt) * freno;
      velocidad[iy] = (velocidad[iy] + ay * dt) * freno;
      desvio[ix] += velocidad[ix] * dt;
      desvio[iy] += velocidad[iy] * dt;
      movimiento = Math.max(movimiento, Math.abs(desvio[ix]) + Math.abs(desvio[iy]) + Math.abs(velocidad[ix]) * 0.05);
    }
    return movimiento;
  }

  let morphObjetivo = 0;
  let hiloObjetivo = 0;
  let trazoObjetivo = 0;
  let vueltaObjetivo = 0;
  let polvoObjetivo = 0;
  let scrollPolvo = window.scrollY; // scroll al empezar el polvo
  let rastroUltimo: { x: number; y: number } | null = null;
  let rastroIndice = 0;
  let imagenObjetivo = 0;
  let vacioDibujado = false; // con la imagen real ya visible, no hace falta seguir dibujando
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
    uniforms.uImagen.value += (imagenObjetivo - uniforms.uImagen.value) * suavizado;
    uniforms.uHilo.value += (hiloObjetivo - uniforms.uHilo.value) * suavizado;
    uniforms.uTrazo.value += (trazoObjetivo - uniforms.uTrazo.value) * suavizado;
    uniforms.uVuelta.value += (vueltaObjetivo - uniforms.uVuelta.value) * suavizado;
    uniforms.uPolvo.value += (polvoObjetivo - uniforms.uPolvo.value) * suavizado;
    if (uniforms.uPolvo.value < 0.0005) scrollPolvo = window.scrollY;
    uniforms.uScroll.value = window.scrollY - scrollPolvo;

    // Rastro del mouse (fuera de la cara): un punto nuevo cada PASO_RASTRO px; todos se apagan solos.
    const rastro = uniforms.uRastro.value;
    if (mouse && uniforms.uMorph.value > 0.5) {
      const lejos = !rastroUltimo || Math.hypot(mouse.x - rastroUltimo.x, mouse.y - rastroUltimo.y) > PASO_RASTRO;
      if (lejos) {
        rastro[rastroIndice].set(mouse.x, mouse.y, 1);
        rastroIndice = (rastroIndice + 1) % RASTRO;
        rastroUltimo = { ...mouse };
      }
    } else {
      rastroUltimo = null;
    }
    const apagado = Math.exp(-VIDA_RASTRO * dt);
    for (const punto of rastro) punto.z = punto.z * apagado < 0.01 ? 0 : punto.z * apagado;
    // Cambio de proyecto: aparecen, esperan un instante, viajan de A a B y al final B pasa a ser A.
    let enCambio = false;
    if (inicioCambio >= 0) {
      const duracion = PAUSA_CAMBIO_PROYECTO - ESPERA_CAMBIO;
      const t = THREE.MathUtils.clamp((tiempo - inicioCambio - ESPERA_CAMBIO) / duracion, 0, 1);
      uniforms.uCambio.value = t * t * (3 - 2 * t);
      enCambio = t < 1;
      if (!enCambio) {
        cargar(imagenA, brilloA, proyectoB);
        proyectoA = proyectoB;
        uniforms.uCambio.value = 0;
        inicioCambio = -1;
      }
    }
    // Disueltas mientras se ve la imagen real (recién cuando cada punto llegó a su lugar: antes quedan corridos); al
    // salir de Proyectos (polvo) vuelven a verse sobre ella.
    const disuelto = uniforms.uImagen.value > 0.995 && !enCambio && polvoObjetivo === 0 ? 1 : 0;
    const ritmo = disuelto > uniforms.uDisuelto.value ? DISOLUCION : APARICION;
    uniforms.uDisuelto.value += (disuelto - uniforms.uDisuelto.value) * (1 - Math.exp(-ritmo * dt));

    // El recuadro de la imagen se mueve con la página: se mide en cada cuadro mientras hace falta.
    if (proyecto && (imagenObjetivo > 0 || uniforms.uImagen.value > 0.001)) {
      const base = contenedor.getBoundingClientRect();
      const r = proyecto.recuadro.getBoundingClientRect();
      uniforms.uRectCentro.value.set(
        r.left + r.width / 2 - base.left - base.width / 2,
        -(r.top + r.height / 2 - base.top - base.height / 2),
      );
      uniforms.uRectTam.value.set(r.width, r.height);
    }

    // Los nudos también se mueven con la página: se miden mientras el hilo se ve.
    const hayHilo = hiloObjetivo > 0 || uniforms.uHilo.value > 0.001;
    if (nudos.length === 4 && hayHilo && uniforms.uImagen.value < 0.999) {
      const base = contenedor.getBoundingClientRect();
      const centro = (n: HTMLElement) => {
        const r = n.getBoundingClientRect();
        return [r.left + r.width / 2 - base.left - base.width / 2, -(r.top + r.height / 2 - base.top - base.height / 2)];
      };
      const [ax, ay] = centro(nudos[0]);
      const [bx, by] = centro(nudos[3]);
      uniforms.uHiloA.value.set(ax, ay);
      uniforms.uHiloB.value.set(bx, by);
      const t = lugaresDeNudos(nudos);
      uniforms.uNudosT.value.set(t[0], t[1], t[2], t[3]);
      uniforms.uRadioNudo.value = nudos[0].getBoundingClientRect().width / 2;
    }

    fuerzaMouse += ((mouse ? 1 : 0) - fuerzaMouse) * (1 - Math.exp(-8 * dt));
    if (mouse && mouseAnterior && dt > 0) {
      const k = 1 - Math.exp(-12 * dt);
      velMouse.x += ((mouse.x - mouseAnterior.x) / dt - velMouse.x) * k;
      velMouse.y += ((mouse.y - mouseAnterior.y) / dt - velMouse.y) * k;
    } else {
      velMouse.x *= 0.8;
      velMouse.y *= 0.8;
    }
    mouseAnterior = mouse ? { ...mouse } : null;

    // Pasos fijos cortos para que los resortes sean estables aunque baje el framerate. Sin cara (ya es
    // la ola o lo que sigue), el mouse no mueve nada: no hace falta calcular.
    if ((fuerzaMouse > 0.001 && uniforms.uMorph.value < 0.999) || !enReposo) {
      const pasos = Math.max(1, Math.ceil(dt / (1 / 60)));
      let movimiento = 0;
      for (let p = 0; p < pasos; p++) movimiento = pasoFisica(dt / pasos);
      enReposo = fuerzaMouse <= 0.001 && movimiento < 0.05;
      if (enReposo) {
        desvio.fill(0);
        velocidad.fill(0);
      }
      atributoDesvio.needsUpdate = true;
    }

    // Disueltas después de Proyectos (y sin la ola de Contacto): se dibuja un cuadro vacío y se para.
    const final = uniforms.uVuelta.value > 0.0005 || uniforms.uPolvo.value > 0.0005;
    if (uniforms.uDisuelto.value > 0.995 && uniforms.uImagen.value > 0.99 && !final) {
      if (vacioDibujado) return;
      vacioDibujado = true;
    } else {
      vacioDibujado = false;
    }
    renderer.render(scene, camera);
  }

  /* Pone en A el cuadro en que quedó un video. Mismo reparto de puntos que su primera imagen: solo cambia el brillo. */
  function dibujarCuadro(video: HTMLVideoElement) {
    if (!proyecto || video.readyState < 2) return;
    const r = proyecto.recuadro.getBoundingClientRect();
    const { posiciones, brillo } = muestrearImagen(video, cantidad, r.width / r.height || 2, mulberry32(100 + proyectoA));
    imagenA.copyArray(posiciones);
    brilloA.copyArray(brillo);
    imagenA.needsUpdate = brilloA.needsUpdate = true;
  }

  return {
    setMorph(valor) {
      morphObjetivo = THREE.MathUtils.clamp(valor, 0, 1);
    },
    setHilo(valor) {
      hiloObjetivo = nudos.length === 4 ? THREE.MathUtils.clamp(valor, 0, 1) : 0;
    },
    setTrazo(valor) {
      trazoObjetivo = THREE.MathUtils.clamp(valor, 0, 1);
    },
    setVuelta(valor) {
      vueltaObjetivo = THREE.MathUtils.clamp(valor, 0, 1);
    },
    setPolvo(valor) {
      polvoObjetivo = THREE.MathUtils.clamp(valor, 0, 1);
    },
    setImagen(valor) {
      imagenObjetivo = proyecto ? THREE.MathUtils.clamp(valor, 0, 1) : 0;
    },
    cambiarProyecto(i, desde) {
      if (!proyecto || i < 0 || i >= imagenes.length) return;
      const actual = inicioCambio >= 0 ? proyectoB : proyectoA;
      if (i === actual) return;
      // Si todavía no llegaron a la imagen (siguen en la ola), solo cambia el destino.
      if (uniforms.uImagen.value < 0.97) {
        cargar(imagenA, brilloA, i);
        proyectoA = proyectoB = i;
        inicioCambio = -1;
        uniforms.uCambio.value = 0;
        return;
      }
      // Si estaba a mitad de otro cambio, se toma el destino anterior como punto de partida.
      if (inicioCambio >= 0) {
        cargar(imagenA, brilloA, proyectoB);
        proyectoA = proyectoB;
      } else if (desde) dibujarCuadro(desde);
      cargar(imagenB, brilloB, i);
      proyectoB = i;
      uniforms.uCambio.value = 0;
      inicioCambio = tiempo;
    },
    tomarCuadro(video) {
      if (!proyecto || inicioCambio >= 0) return;
      if (video) dibujarCuadro(video);
      else cargar(imagenA, brilloA, proyectoA);
    },
    cargarCaptura(i, img) {
      if (!proyecto || i < 0 || i >= imagenes.length) return;
      // Con la proporción que tiene el recuadro en ese momento. Cada captura reparte los puntos en otro orden:
      // al cambiar, cada punto viaja a otro lugar.
      const r = proyecto.recuadro.getBoundingClientRect();
      const aspecto = r.width > 0 && r.height > 0 ? r.width / r.height : 2;
      imagenes[i] = muestrearImagen(img, cantidad, aspecto, mulberry32(100 + i));
      if (i === proyectoA) cargar(imagenA, brilloA, i);
      if (i === proyectoB) cargar(imagenB, brilloB, i);
    },
    fijarImagen(i) {
      if (!proyecto || i < 0 || i >= imagenes.length) return;
      if (inicioCambio >= 0) {
        // En pleno cambio: solo se corrige a dónde va.
        if (i === proyectoB) return;
        cargar(imagenB, brilloB, i);
        proyectoB = i;
        return;
      }
      if (i === proyectoA) return;
      cargar(imagenA, brilloA, i);
      proyectoA = proyectoB = i;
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
