import type { Metadata } from "next";
import { Boton } from "@/components/ui/Boton";
import { Letras } from "@/components/ui/Letras";
import { NO_ENCONTRADA } from "@/data/error";
import { ETIQUETA } from "@/lib/estilos";

export const metadata: Metadata = { title: "Página no encontrada" };

export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col justify-center px-6 py-16 md:px-12 lg:px-20">
      <p className={`animate-aparecer ${ETIQUETA}`}>{NO_ENCONTRADA.etiqueta}</p>
      <h1 className="mt-6 text-6xl leading-[0.9] font-display text-balance md:text-8xl lg:text-9xl">
        <Letras texto={NO_ENCONTRADA.titulo} clase="letra-inicio" />
      </h1>
      <p className="animate-aparecer mt-8 max-w-xl text-xl leading-snug text-pretty text-zinc-300 [animation-delay:500ms]">
        {NO_ENCONTRADA.texto}
      </p>
      <div className="animate-aparecer mt-9 [animation-delay:650ms]">
        <Boton href="/">{NO_ENCONTRADA.boton}</Boton>
      </div>
    </main>
  );
}
