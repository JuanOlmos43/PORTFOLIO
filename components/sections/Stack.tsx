import { STACK } from "@/data/stack";
import { DATO, ETIQUETA, FILA } from "@/lib/estilos";

/*
  Stack: franja compacta, solo texto. Misma fila que Formación (al lado): lo grande en serif arriba y el
  dato en mono abajo (acá, el grupo). En el HTML el grupo va primero (<dt>), y se muestra abajo con order.
*/
export default function Stack() {
  return (
    <section id="stack" aria-labelledby="stack-titulo" className="px-6 md:px-0">
      <h2 id="stack-titulo" className={ETIQUETA}>
        Stack
      </h2>
      <dl className="mt-6 max-md:mt-5 bajo:mt-3">
        {STACK.map((fila) => (
          <div key={fila.grupo} className={FILA}>
            <dt className={`order-2 ${DATO}`}>{fila.grupo}</dt>
            <dd className="order-1">
              <ul className="flex flex-wrap text-2xl leading-tight font-display text-white bajo:text-xl">
                {fila.items.map((item, i) => (
                  <li key={item} className="whitespace-nowrap">
                    {item}
                    {i < fila.items.length - 1 && (
                      <span aria-hidden="true" className="px-2 text-zinc-400">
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
