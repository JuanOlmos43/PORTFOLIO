import {
  NUBE_CAMBIO,
  GROSOR_HILO,
  ONDA_HILO,
  PARTE_POLVO,
  BRILLO_POLVO,
  PARALAJE_POLVO,
  RASTRO,
  EMPUJE_RASTRO,
  RADIO_RASTRO,
  PULSOS,
  INCLINACION_PULSO,
  EXTENSION_PECHO,
  TAM_PUNTO_MIN,
  TAM_PUNTO_MAX,
  GRIS_MIN,
  VAIVEN,
  ONDA,
  TITILEO,
  TINTE_MOUSE,
  ACENTO,
} from "@/lib/particulas/valores";

/* GLSL necesita los decimales escritos (1 → 1.0). */
const f = (n: number) => (Number.isInteger(n) ? n.toFixed(1) : String(n));

export const vertexShader = /* glsl */ `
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
  uniform vec3 uPulsos[${PULSOS}]; // x, y y radio (px) de cada hueco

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

    // Pulso: abre un hueco redondo; los puntos de adentro quedan en el borde y los de lejos casi no se mueven. En la
    // imagen de un proyecto, no.
    vec2 corrido = vec2(0.0);
    for (int i = 0; i < ${PULSOS}; i++) {
      vec2 d = pos - uPulsos[i].xy;
      float r = max(length(d * vec2(1.0, mix(1.0, ${f(INCLINACION_PULSO)}, m))), 0.5);
      float hueco = uPulsos[i].z * (0.85 + 0.3 * aSeed.w);
      corrido += d * (pow(r * r * r + hueco * hueco * hueco, 1.0 / 3.0) / r - 1.0);
    }
    corrido *= 1.0 - mi * (1.0 - fin);
    pos += corrido;
    float pulso = smoothstep(3.0, 22.0, length(corrido));

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 0.0, 1.0);

    float tamCara = mix(${f(TAM_PUNTO_MIN)}, ${f(TAM_PUNTO_MAX)}, aShade);
    float brilloImagen = mix(max(aBrilloImagen, 0.0), max(aBrilloImagenB, 0.0), c);
    float usadoImagen = mix(step(0.0, aBrilloImagen), step(0.0, aBrilloImagenB), c);
    float tamImagen = 1.2 + 1.6 * brilloImagen;
    float tam = mix(mix(mix(tamCara, tamDestino, m), tamHilo, mh), tamImagen, mi);
    tam = mix(mix(tam, tamPolvo, mp), tamDestino, mv);
    gl_PointSize = tam * (1.0 + 0.6 * m * pulso) * uPixelRatio;

    // Los hombros se funden con el fondo en lugar de cortar en seco.
    float fundido = smoothstep(${f(-0.5 - EXTENSION_PECHO)}, ${f(-0.38 - EXTENSION_PECHO)}, position.y);
    float titileo = 1.0 - ${f(TITILEO)} * (0.5 + 0.5 * sin(uTime * (1.2 + aSeed.y * 1.6) + aSeed.x * 40.0));
    float alfaImagen = usadoImagen * (0.18 + 0.82 * brilloImagen) * (1.0 - uDisuelto);
    float alfa = mix(mix(mix(fundido * titileo, brilloDestino, m), alfaHilo, mh), alfaImagen, mi);
    alfa = mix(mix(alfa, alfaPolvo, mp), brilloDestino, mv);
    vAlpha = min(1.0, alfa * (1.0 + 2.0 * pulso)) * smoothstep(0.0, 0.6, e);
    vShade = mix(mix(mix(aShade, 1.0, m), brilloImagen, mi), 1.0, fin);
    vTinte = ${f(TINTE_MOUSE)} * max(smoothstep(3.0, 22.0, length(aDesvio)) * (1.0 - m), smoothstep(2.0, 14.0, length(empuje)));
    vTinte = max(vTinte, pulso);
  }
`;

export const fragmentShader = /* glsl */ `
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
