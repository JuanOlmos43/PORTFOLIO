import { ordenAlAzar } from "@/lib/particulas/muestreo";
import { COLUMNAS_OLA, FILAS_OLA, PUNTOS_LINEA, PUNTOS_NUDO } from "@/lib/particulas/valores";

/*
  Lugares de la ola: x de -0,5 a 0,5 e y de 0 (cerca) a 1 (lejos). Si sobran puntos, se apagan (enGrilla = 0). En
  pantallas chicas hay menos puntos, así que la ola tiene menos filas.
*/
export function lugaresOla(cantidad: number, azar: () => number) {
  const ajuste = Math.min(1, Math.sqrt((cantidad * 0.85) / (COLUMNAS_OLA * FILAS_OLA)));
  const cols = Math.round(COLUMNAS_OLA * ajuste);
  const filas = Math.round(FILAS_OLA * ajuste);
  const lugares = Math.min(cantidad, cols * filas);
  const destinos = new Float32Array(cantidad * 2);
  const enGrilla = new Float32Array(cantidad);
  const seeds = new Float32Array(cantidad * 4);
  // Orden al azar: cada lugar lo ocupa un punto tomado de cualquier parte de la cara.
  const orden = ordenAlAzar(cantidad, azar);
  for (let i = 0; i < cantidad; i++) {
    const usado = orden[i] < lugares;
    const lugar = usado ? orden[i] : Math.floor(azar() * lugares);
    enGrilla[i] = usado ? 1 : 0;
    destinos[i * 2] = ((lugar % cols) + 0.5) / cols - 0.5;
    destinos[i * 2 + 1] = Math.floor(lugar / cols) / (filas - 1);
    for (let k = 0; k < 4; k++) seeds[i * 4 + k] = azar();
  }
  return { destinos, enGrilla, seeds };
}

/* Hilo de "Cómo trabajo": a cada punto le toca la línea, un nudo o nada (orden al azar, como en la ola). */
export function lugaresHilo(cantidad: number, azar: () => number) {
  const hilo = new Float32Array(cantidad * 3);
  const orden = ordenAlAzar(cantidad, azar);
  for (let i = 0; i < cantidad; i++) {
    const k = orden[i];
    if (k < PUNTOS_LINEA) {
      hilo[i * 3] = 0;
      hilo[i * 3 + 1] = (k + azar()) / PUNTOS_LINEA;
    } else if (k < PUNTOS_LINEA + 4 * PUNTOS_NUDO) {
      hilo[i * 3] = 1 + Math.floor((k - PUNTOS_LINEA) / PUNTOS_NUDO);
      hilo[i * 3 + 1] = azar();
    } else {
      hilo[i * 3] = -1;
      hilo[i * 3 + 1] = azar();
    }
    hilo[i * 3 + 2] = azar();
  }
  return hilo;
}
