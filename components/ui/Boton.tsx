"use client";

import { useRef } from "react";
import { Letras } from "@/components/ui/Letras";
import { useRearmar } from "@/hooks/useRearmar";

const ESTILOS = {
  lleno: "bg-acento text-black hover:brightness-115",
  borde: "border border-zinc-600 bg-black text-white hover:border-white hover:bg-white hover:text-black",
};

type Props = {
  children: string;
  estilo?: keyof typeof ESTILOS;
  className?: string;
} & (
  | ({ href: string } & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "children" | "className">)
  | ({ href?: undefined } & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children" | "className">)
);

/*
  Botón redondo del sitio (enlace o botón). Al pasar el mouse, el texto se desenfoca y se vuelve a armar
  letra por letra, como los títulos de Proyectos (ver useRearmar).
*/
export function Boton({ children, estilo = "lleno", className = "", ...props }: Props) {
  const ref = useRef<HTMLElement>(null);
  useRearmar(ref);
  const clases = `inline-flex rounded-full px-6 py-3 text-sm font-medium transition-[border-color,background-color,color,opacity,filter] duration-150 disabled:pointer-events-none disabled:opacity-60 ${ESTILOS[estilo]} ${className}`;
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
