import { PERSONAL } from "@/data/personal";

/*
  Inicio. Todo el texto es HTML real: se lee aunque el canvas de partículas no cargue.
  Las partículas van detrás (ver ZonaParticulas).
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

      <div className="relative max-w-2xl">
        {/* Cada rol lleva el "|" adelante; el que empieza una línea lo deja fuera del borde, recortado. */}
        <div className="animate-aparecer overflow-hidden font-mono text-xs tracking-wider text-zinc-400 uppercase [animation-delay:200ms] md:text-sm">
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
        <h1 className="animate-aparecer mt-4 text-6xl leading-[0.9] font-display text-balance [animation-delay:350ms] md:text-8xl lg:text-9xl">
          {PERSONAL.name}
        </h1>
        <p className="animate-aparecer mt-6 max-w-md text-lg leading-snug text-zinc-300 [animation-delay:500ms] md:text-xl">
          {PERSONAL.tagline}
        </p>
        <div className="animate-aparecer mt-9 flex flex-wrap gap-3 [animation-delay:650ms]">
          <a
            href="#projects"
            className="rounded-full bg-acento px-6 py-3 text-sm font-medium text-black transition-[filter] hover:brightness-90"
          >
            Ver proyectos
          </a>
          <a
            href="#contact"
            className="rounded-full border border-zinc-600 px-6 py-3 text-sm font-medium text-white transition-colors hover:border-white"
          >
            Hablemos
          </a>
        </div>
      </div>

      <p
        aria-hidden="true"
        className="animate-aparecer absolute right-6 bottom-6 hidden font-mono text-xs tracking-wider text-zinc-500 uppercase [animation-delay:1200ms] md:block md:right-12 lg:right-20"
      >
        Bajá ↓
      </p>
    </section>
  );
}
