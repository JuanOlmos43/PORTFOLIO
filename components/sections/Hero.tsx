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
      className="max-md:snap-start max-md:snap-always relative flex min-h-svh flex-col justify-end px-6 pb-14 md:justify-center md:px-12 md:pb-0 lg:px-20"
    >
      {/*
        En celular la cara queda arriba y el texto abajo: un velo ayuda a leerlo. Se desvanece por los dos lados:
        sigue 8rem más abajo del inicio (hasta donde empieza el texto de Sobre mí), para que al bajar las partículas
        pasen por detrás sin un corte. Es parejo y nunca negro pleno: si no, a la altura de los botones
        queda una franja sin partículas.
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
