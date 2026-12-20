/*
  Estilos que comparten varias secciones. Tailwind encuentra las clases acá igual que en los componentes.
*/

/* Título chico de cada sección ("Sobre mí", "Cómo trabajo"…) y las demás etiquetas. */
export const ETIQUETA = "font-mono text-xs tracking-wider text-zinc-400 uppercase";

/* Enlace subrayado dentro de una sección. */
export const ENLACE = "border-b border-zinc-600 pb-0.5 transition-colors hover:border-acento";

/* Una fila de Formación o de Stack, que van lado a lado, y el dato que lleva abajo. */
export const FILA = "grid gap-1 border-t border-zinc-800 py-4 max-md:py-3.5 bajo:py-2";
export const DATO = "font-mono text-xs tracking-wider text-zinc-300 uppercase";

/* Opacidad de lo que todavía no se encendió: las palabras de Sobre mí y los pasos de Cómo trabajo. */
export const APAGADO = 0.18;
