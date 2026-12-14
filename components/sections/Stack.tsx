import { STACK } from "@/data/stack";

/* Stack: franja compacta, solo texto. Una fila por grupo, con el mismo estilo que Formación. */
export default function Stack() {
  return (
    <section id="stack" aria-labelledby="stack-titulo" className="px-6 pt-32 md:px-12 lg:px-20">
      <h2 id="stack-titulo" className="font-mono text-xs tracking-wider text-zinc-500 uppercase">
        Stack
      </h2>
      <dl className="mt-10 border-b border-zinc-800">
        {STACK.map((fila) => (
          <div
            key={fila.grupo}
            className="grid gap-2 border-t border-zinc-800 py-6 md:grid-cols-[14rem_minmax(0,1fr)] md:items-baseline md:gap-8"
          >
            <dt className="font-mono text-xs tracking-wider text-zinc-400 uppercase">{fila.grupo}</dt>
            <dd>
              <ul className="flex flex-wrap text-lg text-zinc-200 md:text-xl">
                {fila.items.map((item, i) => (
                  <li key={item} className="whitespace-nowrap">
                    {item}
                    {i < fila.items.length - 1 && (
                      <span aria-hidden="true" className="px-2 text-zinc-600">
                        ·
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
