"use client";

import { useRef } from "react";
import { Letras } from "@/components/ui/Letras";
import { useRearmar } from "@/hooks/useRearmar";

/* Enlace de la barra superior: el texto se rearma letra por letra al pasar el mouse, como los botones. */
export function EnlaceMenu({
  texto,
  className = "",
  ...props
}: { texto: string; className?: string } & Omit<
  React.AnchorHTMLAttributes<HTMLAnchorElement>,
  "children" | "className"
>) {
  const ref = useRef<HTMLAnchorElement>(null);
  useRearmar(ref);
  return (
    <a ref={ref} className={className} {...props}>
      <Letras texto={texto} clase="letra-hover" />
    </a>
  );
}
