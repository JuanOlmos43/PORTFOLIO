import { FORMACION } from "@/data/education";
import { DATO, ETIQUETA, FILA } from "@/lib/estilos";

export default function Education() {
  return (
    <section id="education" aria-labelledby="education-titulo" className="px-6 md:px-0">
      <h2 id="education-titulo" className={ETIQUETA}>
        Formación
      </h2>
      <ul className="mt-6 max-md:mt-5 bajo:mt-3">
        {FORMACION.map((item) => (
          <li key={item.titulo} className={FILA}>
            <h3 className="text-2xl leading-tight font-display bajo:text-xl">{item.titulo}</h3>
            <p className={DATO}>
              {item.lugar} · {item.estado}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
