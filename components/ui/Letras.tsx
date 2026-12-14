/*
  Texto partido en letras, para animarlas una por una (títulos de Proyectos, nombre del inicio,
  "Hablemos", botones y menú). Los lectores de pantalla leen el texto entero; las letras están
  escondidas para ellos. Cada letra lleva su número en --i, para escalonar animaciones de CSS.
*/
export function Letras({ texto, clase = "letra" }: { texto: string; clase?: string }) {
  const palabras = texto.split(" ");
  let n = 0;
  return (
    <>
      <span className="sr-only">{texto}</span>
      <span aria-hidden="true">
        {palabras.map((palabra, i) => (
          <span key={i} className="inline-block whitespace-nowrap">
            {palabra.split("").map((letra, j) => (
              <span key={j} className={`${clase} inline-block`} style={{ "--i": n++ } as React.CSSProperties}>
                {letra}
              </span>
            ))}
            {i < palabras.length - 1 && <span className="inline-block">&nbsp;</span>}
          </span>
        ))}
      </span>
    </>
  );
}
