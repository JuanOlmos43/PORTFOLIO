"use client";

import { useRef } from "react";
import { useLenis } from "lenis/react";

const UMBRAL = 8; // px, para que no tiemble

export function BarraAlBajar() {
  const ultimo = useRef(0);
  useLenis(({ scroll }) => {
    const header = document.querySelector("header");
    if (!header || Math.abs(scroll - ultimo.current) < UMBRAL) return;
    const bajando = scroll > ultimo.current && scroll > 120;
    if (bajando) header.dataset.oculta = "";
    else delete header.dataset.oculta;
    ultimo.current = scroll;
  });
  return null;
}
