"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

/*
  En el servidor y al hidratar es false. Por eso los useGSAP que dependen de esto llevan revertOnUpdate: true: si
  no, lo del primer render queda puesto aunque se haya pedido "reducir movimiento".
*/
export function useReducedMotion() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}
