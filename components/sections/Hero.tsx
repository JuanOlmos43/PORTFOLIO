import { PERSONAL } from "@/data/personal";
import { Boton } from "@/components/ui/Boton";
import { Letras } from "@/components/ui/Letras";

/*
  Inicio. Todo el texto es HTML real: se lee aunque el canvas de partículas no cargue.
  Las partículas van detrás (ver ZonaParticulas). Primero se arma el nombre, letra por letra (CSS, ver
  .letra-inicio en globals.css), y después aparece el resto.
*/
export default function Hero() {
  return (
    <section
      id="hero"
      aria-label="Inicio"
      className="relative flex min-h-svh flex-col justify-end px-6 pb-14 md:justify-center md:px-12 md:pb-0 lg:px-20"
    >
      {/* En celular la cara queda arriba y el texto abajo: un degradé ayuda a leerlo. */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-t from-black via-black/80 to-transparent md:hidden" />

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
        <p className="animate-aparecer mt-6 max-w-md text-xl leading-snug text-pretty text-zinc-300 [animation-delay:1250ms]">
          {PERSONAL.tagline}
        </p>
        <div className="animate-aparecer mt-9 flex flex-wrap gap-3 [animation-delay:1400ms]">
          <Boton href="#proyectos">Ver proyectos</Boton>
          <Boton href="#contact" estilo="borde">
            Hablemos
          </Boton>
        </div>
      </div>

      <p
        aria-hidden="true"
        className="animate-aparecer absolute right-6 bottom-6 hidden font-mono text-xs tracking-wider text-zinc-400 uppercase [animation-delay:1900ms] md:block md:right-12 lg:right-20"
      >
        Bajá ↓
      </p>
    </section>
  );
}
