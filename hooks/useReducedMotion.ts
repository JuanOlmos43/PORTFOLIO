"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

/* true si la persona pidió "reducir movimiento" en su sistema. En el servidor y al hidratar, false:
   recién después toma el valor real. Por eso los useGSAP que dependen de esto llevan revertOnUpdate: true (si no,
   los efectos del primer render quedan puestos aunque se haya pedido "reducir movimiento"). */
export function useReducedMotion() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}
