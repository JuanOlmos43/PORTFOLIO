import * as THREE from "three";
import { PAUSA_CAMBIO_PROYECTO, lugaresDeNudos } from "@/lib/coreografia";
import { crearFisica } from "@/lib/particulas/fisica";
import { lugaresHilo, lugaresOla } from "@/lib/particulas/lugares";
import { muestrearImagen, muestrearPuntillismo, mulberry32, type Foto } from "@/lib/particulas/muestreo";
import { fragmentShader, vertexShader } from "@/lib/particulas/shaders";
import {
  DURACION_INTRO,
  DISOLUCION,
  APARICION,
  ESPERA_CAMBIO,
  RASTRO,
  PASO_RASTRO,
  VIDA_RASTRO,
  PULSOS,
  ABRE_PULSO,
  CIERRA_PULSO,
  PX_POR_PUNTO,
  PUNTOS_MIN,
  PUNTOS_MAX,
  MARGEN_CARA_CELULAR,
  ESCALA_RETRATO,
  EXTENSION_PECHO,
  RADIO_MOUSE,
  RADIO_MOUSE_CELULAR,
} from "@/lib/particulas/valores";

/*
  Un solo draw call: todo el movimiento se calcula en el shader, menos la física del mouse (lib/particulas/fisica.ts). Cada
  punto tiene un lugar en la cara y otro en la ola; las etapas (morph, hilo, imagen, polvo y vuelta) las mueve el
  scroll desde ZonaParticulas. Coordenadas en píxeles CSS, con el origen en el centro del canvas.
*/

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
  /* Abre y cierra un hueco de ese radio en ese punto de la ventana (px, como clientX y clientY). */
  pulsar(x: number, y: number, radio: number): void;
  setActivo(activo: boolean): void;
  dispose(): void;
}

export function crearRetratoParticulas(
  contenedor: HTMLElement,
  foto: Foto,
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

  const area = window.innerWidth * window.innerHeight;
  const cantidad = Math.round(THREE.MathUtils.clamp(area / PX_POR_PUNTO, PUNTOS_MIN, PUNTOS_MAX));
  const azar = mulberry32(43);
  const { posiciones, shade } = muestrearPuntillismo(foto, cantidad, azar);

  // El orden importa: comparten el generador, y así los puntos quedan siempre iguales.
  const { destinos, enGrilla, seeds } = lugaresOla(cantidad, azar);
  const hilo = lugaresHilo(cantidad, azar);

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

  const fisica = crearFisica(contenedor, cantidad, seeds);
  const atributoDesvio = new THREE.BufferAttribute(fisica.desvio, 2);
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
    uPulsos: { value: Array.from({ length: PULSOS }, () => new THREE.Vector3(0, 0, 0)) },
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

  /* De un punto de la ventana (px) a las coordenadas del canvas. */
  function enCanvas(x: number, y: number) {
    const r = contenedor.getBoundingClientRect();
    return { x: x - r.left - r.width / 2, y: -(y - r.top - r.height / 2) };
  }
  function centroDe(el: HTMLElement) {
    const r = el.getBoundingClientRect();
    return enCanvas(r.left + r.width / 2, r.top + r.height / 2);
  }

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
    fisica.ubicar(posiciones, uniforms.uFaceCenter.value, uniforms.uFaceSize.value, radioMouse);
  }
  ajustarTamano();
  const observadorTamano = new ResizeObserver(ajustarTamano);
  observadorTamano.observe(contenedor);
  if (textoInicio) observadorTamano.observe(textoInicio); // si cambia de alto (tipografía, ancho), la cara se reubica

  let tiempo = 0;
  let morphObjetivo = 0;
  let hiloObjetivo = 0;
  let trazoObjetivo = 0;
  let vueltaObjetivo = 0;
  let polvoObjetivo = 0;
  let scrollPolvo = window.scrollY; // scroll al empezar el polvo
  let rastroUltimo: { x: number; y: number } | null = null;
  let rastroIndice = 0;
  const pulsos = Array.from({ length: PULSOS }, () => ({ edad: Infinity, radio: 0 })); // edad en s
  let pulsoIndice = 0;
  let imagenObjetivo = 0;
  let vacioDibujado = false; // con la imagen real ya visible, no hace falta seguir dibujando
  let activo = false;
  let compilado = false;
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
    const mouse = fisica.mouse();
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

    pulsos.forEach((pulso, i) => {
      pulso.edad += dt;
      const abre = 1 - (1 - Math.min(1, pulso.edad / ABRE_PULSO)) ** 3;
      const cierra = THREE.MathUtils.smootherstep(pulso.edad, ABRE_PULSO, ABRE_PULSO + CIERRA_PULSO);
      uniforms.uPulsos.value[i].z = pulso.radio * abre * (1 - cierra);
    });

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
      const r = proyecto.recuadro.getBoundingClientRect();
      const centro = centroDe(proyecto.recuadro);
      uniforms.uRectCentro.value.set(centro.x, centro.y);
      uniforms.uRectTam.value.set(r.width, r.height);
    }

    // Los nudos también se mueven con la página: se miden mientras el hilo se ve.
    const hayHilo = hiloObjetivo > 0 || uniforms.uHilo.value > 0.001;
    if (nudos.length === 4 && hayHilo && uniforms.uImagen.value < 0.999) {
      const a = centroDe(nudos[0]);
      const b = centroDe(nudos[3]);
      uniforms.uHiloA.value.set(a.x, a.y);
      uniforms.uHiloB.value.set(b.x, b.y);
      const t = lugaresDeNudos(nudos);
      uniforms.uNudosT.value.set(t[0], t[1], t[2], t[3]);
      uniforms.uRadioNudo.value = nudos[0].getBoundingClientRect().width / 2;
    }

    if (fisica.avanzar(dt, uniforms.uMorph.value < 0.999)) atributoDesvio.needsUpdate = true;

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

  function arrancar() {
    ultimo = performance.now();
    renderer.setAnimationLoop(activo ? cuadro : null);
  }
  // La placa de video prepara los shaders sin trabar la página; el primer cuadro espera a que estén.
  renderer.compileAsync(scene, camera).then(() => {
    compilado = true;
    if (activo) arrancar();
  });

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
    pulsar(x, y, radio) {
      const centro = enCanvas(x, y);
      uniforms.uPulsos.value[pulsoIndice].set(centro.x, centro.y, 0);
      pulsos[pulsoIndice] = { edad: 0, radio: radio * (radioMouse / RADIO_MOUSE) };
      pulsoIndice = (pulsoIndice + 1) % PULSOS;
    },
    setActivo(valor) {
      if (valor === activo) return;
      activo = valor;
      if (compilado) arrancar();
    },
    dispose() {
      activo = false;
      renderer.setAnimationLoop(null);
      observadorTamano.disconnect();
      fisica.dispose();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
