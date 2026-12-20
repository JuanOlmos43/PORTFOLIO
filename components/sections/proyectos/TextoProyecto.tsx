import type { Project } from "@/data/projects";
import { Letras } from "@/components/ui/Letras";

/* El texto de un proyecto. Las clases "letra" y "extra" son las que mueve animarTexto.ts. */
export function TextoProyecto({ project, i }: { project: Project; i: number }) {
  return (
    <div
      data-panel={i}
      className={`panel flex flex-col [grid-area:pila] ${i === 0 ? "" : "invisible opacity-0"}`}
    >
      <p className="extra font-mono text-xs tracking-wider text-zinc-400 uppercase">
        {project.role}
      </p>
      <h3 className="mt-4 text-5xl leading-[0.95] font-display bajo:mt-2 bajo:text-4xl md:text-6xl xl:text-[clamp(2.75rem,3.65vw,3.75rem)]">
        <Letras texto={project.title} />
      </h3>
      <p className="extra mt-5 max-w-md leading-relaxed text-zinc-300 bajo:mt-3 bajo:leading-normal">{project.description}</p>
      {project.result && (
        <p className="extra mt-3 max-w-md font-semibold text-acento">{project.result}</p>
      )}
      <ul className="extra mt-5 flex flex-wrap gap-2 bajo:mt-3 bajo:gap-1.5" aria-label="Tecnologías">
        {project.tech.map((t) => (
          <li
            key={t}
            className="rounded-full border border-zinc-700 px-3 py-1 font-mono text-xs text-zinc-300 bajo:px-2 bajo:py-0.5"
          >
            {t}
          </li>
        ))}
      </ul>
      {project.link && (
        <div className="extra mt-6 bajo:mt-3">
          <a
            href={project.link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="border-b border-zinc-600 pb-0.5 transition-colors hover:border-acento"
          >
            {project.link.label} →
          </a>
        </div>
      )}
    </div>
  );
}
