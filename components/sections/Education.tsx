import { FORMACION } from "@/data/education";

/* Formación: una fila por título, con una línea fina arriba (el mismo estilo que Stack). */
export default function Education() {
  return (
    <section id="education" aria-labelledby="education-titulo" className="px-6 pt-32 md:px-12 lg:px-20">
      <h2 id="education-titulo" className="font-mono text-xs tracking-wider text-zinc-500 uppercase">
        Formación
      </h2>
      <ul className="mt-10 border-b border-zinc-800">
        {FORMACION.map((item) => (
          <li
            key={item.titulo}
            className="grid gap-2 border-t border-zinc-800 py-6 md:grid-cols-[minmax(0,1fr)_10rem_12rem] md:items-baseline md:gap-8"
          >
            <h3 className="text-2xl leading-tight font-display md:text-3xl">{item.titulo}</h3>
            <p className="font-mono text-xs tracking-wider text-zinc-400 uppercase">
              {item.lugar}
              <span className="md:hidden"> · {item.estado}</span>
            </p>
            <p className="hidden text-right font-mono text-xs tracking-wider text-zinc-400 uppercase md:block">
              {item.estado}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
