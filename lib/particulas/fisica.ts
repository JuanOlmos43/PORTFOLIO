import { AMORTIGUACION, ARRASTRE, DISPERSION, REPULSION, RIGIDEZ } from "@/lib/particulas/valores";

interface Posicion {
  x: number;
  y: number;
}

/*
  Física del mouse sobre la cara: cada punto es un resorte amortiguado que el cursor empuja y arrastra. Coordenadas en
  píxeles CSS, con el origen en el centro del contenedor.
*/
export function crearFisica(contenedor: HTMLElement, cantidad: number, seeds: Float32Array) {
  const desvio = new Float32Array(cantidad * 2); // corrimiento de cada punto
  const velocidad = new Float32Array(cantidad * 2);
  const base = new Float32Array(cantidad * 2); // lugar de cada punto en pantalla, sin correr
  let radio = 0;

  // Posición actual y velocidad (suavizada). Al salir, la fuerza se apaga en el último lugar.
  let mouse: Posicion | null = null;
  let ultimoMouse: Posicion = { x: 0, y: 0 };
  let mouseAnterior: Posicion | null = null;
  const velMouse = { x: 0, y: 0 };
  let fuerza = 0;
  let enReposo = true; // ningún punto corrido: se saltea la cuenta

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

  /* Un paso: resorte amortiguado + empuje y arrastre del cursor (caída gaussiana). */
  function paso(dt: number) {
    const sigma = radio * 0.5;
    const alcance2 = radio * radio;
    const hayMouse = fuerza > 0.001;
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
          const g = Math.exp(-d2 / (sigma * sigma)) * fuerza * (1 + (seeds[i * 4 + 3] - 0.5) * DISPERSION * 2);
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

  return {
    desvio,
    mouse: () => mouse,
    /* Dónde quedó la cara (centro y lado de la foto) y hasta dónde llega el cursor, en px. */
    ubicar(posiciones: Float32Array, centro: Posicion, lado: number, radioMouse: number) {
      radio = radioMouse;
      for (let i = 0; i < cantidad; i++) {
        base[i * 2] = centro.x + posiciones[i * 3] * lado;
        base[i * 2 + 1] = centro.y + posiciones[i * 3 + 1] * lado;
      }
    },
    /* Avanza dt segundos. Devuelve si cambió algún corrimiento. */
    avanzar(dt: number, hayCara: boolean) {
      fuerza += ((mouse ? 1 : 0) - fuerza) * (1 - Math.exp(-8 * dt));
      if (mouse && mouseAnterior && dt > 0) {
        const k = 1 - Math.exp(-12 * dt);
        velMouse.x += ((mouse.x - mouseAnterior.x) / dt - velMouse.x) * k;
        velMouse.y += ((mouse.y - mouseAnterior.y) / dt - velMouse.y) * k;
      } else {
        velMouse.x *= 0.8;
        velMouse.y *= 0.8;
      }
      mouseAnterior = mouse ? { ...mouse } : null;

      // Sin cara (ya es la ola o lo que sigue), el mouse no mueve nada: no hace falta calcular.
      if (!(fuerza > 0.001 && hayCara) && enReposo) return false;
      // Pasos fijos cortos para que los resortes sean estables aunque baje el framerate.
      const pasos = Math.max(1, Math.ceil(dt / (1 / 60)));
      let movimiento = 0;
      for (let p = 0; p < pasos; p++) movimiento = paso(dt / pasos);
      enReposo = fuerza <= 0.001 && movimiento < 0.05;
      if (enReposo) {
        desvio.fill(0);
        velocidad.fill(0);
      }
      return true;
    },
    dispose() {
      window.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
    },
  };
}
