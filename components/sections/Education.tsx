import { FORMACION } from "@/data/education";
import { ETIQUETA } from "@/lib/estilos";

/* Formación: una fila por título, con una línea fina arriba (el mismo estilo que Stack, al lado). */
export default function Education() {
  return (
    <section id="education" aria-labelledby="education-titulo" className="px-6 md:px-0">
      <h2 id="education-titulo" className={ETIQUETA}>
        Formación
      </h2>
      <ul className="mt-6 max-md:mt-5 bajo:mt-3">
        {FORMACION.map((item) => (
          <li key={item.titulo} className="grid gap-1 border-t border-zinc-800 py-4 max-md:py-3.5 bajo:py-2">
            <h3 className="text-2xl leading-tight font-display bajo:text-xl">{item.titulo}</h3>
            <p className="font-mono text-xs tracking-wider text-zinc-300 uppercase">
              {item.lugar} · {item.estado}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
