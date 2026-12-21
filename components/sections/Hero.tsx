import { PERSONAL } from "@/data/personal";
import { Boton } from "@/components/ui/Boton";
import { Letras } from "@/components/ui/Letras";
import { ETIQUETA } from "@/lib/estilos";

export default function Hero() {
  return (
    <section
      id="hero"
      data-iman=""
      aria-label="Inicio"
      className="relative flex min-h-svh flex-col justify-end px-6 pb-14 md:justify-center md:px-12 md:pb-0 lg:px-20"
    >
      {/*
        Velo para leer el texto sobre la cara en celular. Sigue 8rem más abajo para que las partículas no se corten
        al bajar, y nunca es negro pleno: si no, queda una franja sin partículas a la altura de los botones.
      */}
      <div className="pointer-events-none absolute inset-x-0 -bottom-32 h-[calc(66%+8rem)] bg-[linear-gradient(to_top,transparent,rgb(0_0_0/0.1)_3rem,rgb(0_0_0/0.35)_7.5rem,rgb(0_0_0/0.55)_12rem,rgb(0_0_0/0.6)_60%,rgb(0_0_0/0.4)_80%,transparent)] md:hidden" />

      {/* data-texto-inicio: en celular, la cara de partículas termina donde empieza este bloque. */}
      <div data-texto-inicio className="relative max-w-2xl">
        {/* Cada rol lleva el "|" adelante; el que empieza una línea lo deja fuera del borde, recortado. */}
        <div className="animate-aparecer overflow-hidden font-mono text-xs tracking-wider text-zinc-400 uppercase [animation-delay:1100ms] md:text-sm">
          <ul className="-ml-[3ch] flex flex-wrap">
            {PERSONAL.roles.map((rol) => (
              <li key={rol} className="whitespace-nowrap">
                <span aria-hidden="true" className="inline-block w-[3ch] text-center">
                  |
                </span>
                {rol}
              </li>
            ))}
          </ul>
        </div>
        <h1 className="mt-4 text-6xl leading-[0.9] font-display text-balance [--retraso:250ms] md:text-8xl lg:text-9xl">
          <Letras texto={PERSONAL.name} clase="letra-inicio" />
        </h1>
        <div className="animate-aparecer mt-6 max-w-md [animation-delay:1250ms]">
          <p className="text-xl leading-snug text-pretty text-zinc-300">{PERSONAL.tagline}</p>
          <p className="mt-2 flex gap-1.5 text-sm text-pretty text-zinc-400">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinejoin="round"
              className="mt-[0.2rem] size-3.5 shrink-0"
            >
              <path d="M12 21.5s-7-6.3-7-11.7a7 7 0 0 1 14 0c0 5.4-7 11.7-7 11.7Z" />
              <circle cx="12" cy="9.8" r="2.6" />
            </svg>
            {/* Por debajo de 375 px no entra en un renglón: cada parte va en el suyo, sin el punto. */}
            <span>
              {PERSONAL.ubicacion[0]}
              <span aria-hidden="true" className="max-[374px]:hidden">
                {" · "}
              </span>
              <span className="sr-only">, </span>
              <span className="max-[374px]:block">{PERSONAL.ubicacion[1]}</span>
            </span>
          </p>
        </div>
        <div className="animate-aparecer mt-9 flex flex-wrap gap-3 [animation-delay:1400ms]">
          <Boton href="#proyectos">Ver proyectos</Boton>
          <Boton href="#contact" estilo="borde">
            Hablemos
          </Boton>
        </div>
      </div>

      <p
        aria-hidden="true"
        className={`animate-aparecer absolute right-6 bottom-6 hidden ${ETIQUETA} [animation-delay:1900ms] md:block md:right-12 lg:right-20`}
      >
        Bajá ↓
      </p>
    </section>
  );
}
