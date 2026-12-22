"use client";

import { useRef } from "react";
import { Letras } from "@/components/ui/Letras";
import { useRearmar } from "@/hooks/useRearmar";

const ESTILOS = {
  // Más grueso: el texto negro sobre naranja se ve más fino que el blanco sobre negro.
  lleno: "bg-acento font-semibold text-black hover:brightness-115",
  borde: "font-medium border border-zinc-600 bg-black text-white hover:border-white hover:bg-white hover:text-black",
};

type Props = {
  children: string;
  estilo?: keyof typeof ESTILOS;
} & (
  | ({ href: string } & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "children" | "className">)
  | ({ href?: undefined } & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children" | "className">)
);

export function Boton({ children, estilo = "lleno", ...props }: Props) {
  const ref = useRef<HTMLElement>(null);
  useRearmar(ref);
  const clases = `inline-flex rounded-full px-6 py-3 text-sm transition-[border-color,background-color,color,opacity,filter] duration-150 disabled:pointer-events-none disabled:opacity-60 ${ESTILOS[estilo]}`;
  const contenido = <Letras texto={children} clase="letra-hover" />;

  if (props.href !== undefined) {
    return (
      <a ref={ref as React.Ref<HTMLAnchorElement>} className={clases} {...props}>
        {contenido}
      </a>
    );
  }
  return (
    <button ref={ref as React.Ref<HTMLButtonElement>} className={clases} {...props}>
      {contenido}
    </button>
  );
}
