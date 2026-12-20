import { PARADAS, PROJECTS } from "@/data/projects";
import { proyectoDe } from "@/components/sections/proyectos/paradas";

/* Barra de progreso de una parada. La llena el video (ver llenarBarra). */
function Barra({ ref }: { ref: React.Ref<HTMLSpanElement> }) {
  return (
    <span className="relative block h-[3px] w-full overflow-hidden rounded-full bg-zinc-500/60">
      <span
        ref={ref}
        // Con transform y no con scale-x-0: en Tailwind 4 esa clase usa la propiedad scale, que se multiplica
        // con el transform que pone el scroll y deja la barra siempre vacía.
        style={{ transform: "scaleX(0)" }}
        className="absolute inset-0 origin-left bg-acento"
      />
    </span>
  );
}

/*
  Pestañas con una barra de progreso por video. El proyecto que tiene dos (escritorio y celular) lleva la barra
  partida en dos. Alineadas abajo, para que todas las barras queden a la misma altura.
*/
export function Pestanas({
  parada,
  irA,
  anotarBarra,
}: {
  parada: number;
  irA: (k: number) => void;
  /* Guarda la barra de una parada, para que la llene el video. */
  anotarBarra: (k: number) => (el: HTMLSpanElement | null) => void;
}) {
  const activo = proyectoDe(parada);
  return (
    <div
      data-marco
      className="mt-4 grid items-end gap-4 bajo:mt-3 md:mt-7 petiso:mt-5"
      style={{ gridTemplateColumns: `repeat(${PROJECTS.length}, minmax(0, 1fr))` }}
    >
      {PROJECTS.map((project, i) => {
        const suyas = PARADAS.flatMap((p, k) => (p.proyecto === i ? [{ k, vista: p.vista }] : []));
        return (
          <div key={project.title}>
            {suyas.length > 1 && (
              <div className="flex gap-1.5">
                {suyas.map(({ k, vista }) => (
                  <button
                    key={vista}
                    type="button"
                    data-parada={k}
                    onClick={() => irA(k)}
                    aria-label={`${project.title}, en ${vista}`}
                    aria-current={parada === k ? "true" : undefined}
                    title={vista === "escritorio" ? "En escritorio" : "En el celular"}
                    className="flex-1 pt-6"
                  >
                    <Barra ref={anotarBarra(k)} />
                  </button>
                ))}
              </div>
            )}
            <button
              type="button"
              data-pestana={i}
              onClick={() => irA(suyas[0].k)}
              aria-current={activo === i ? "true" : undefined}
              className="group block w-full pb-2 text-left md:pb-0"
            >
              {suyas.length === 1 && <Barra ref={anotarBarra(suyas[0].k)} />}
              <span
                className={`block truncate pt-3 font-mono text-xs uppercase transition-colors md:tracking-wider ${
                  activo === i ? "text-white" : "text-zinc-400 group-hover:text-zinc-300"
                }`}
              >
                {/* En celular el título entero no entra: se ve el corto y el lector de pantalla lee el entero. */}
                <span aria-hidden="true" className="md:hidden">
                  {project.short}
                </span>
                <span className="sr-only md:not-sr-only">{project.title}</span>
              </span>
            </button>
          </div>
        );
      })}
    </div>
  );
}
