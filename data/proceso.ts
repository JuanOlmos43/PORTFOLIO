/*
  Cómo trabajo: los pasos del proceso. Las partículas arman un nudo por paso (el shader de
  lib/particulas.ts admite exactamente cuatro).
*/
export const PROCESO = [
  {
    titulo: "Relevamiento",
    texto:
      "Veo cómo trabaja hoy la gente que va a usar el sistema: qué anota, qué se repite y dónde se pierde tiempo.",
  },
  {
    titulo: "Especificación",
    texto:
      "Escribo qué tiene que hacer el sistema, dividido en etapas chicas, cada una con criterios para saber cuándo está terminada.",
  },
  {
    titulo: "Desarrollo por etapas",
    texto: "Desarrollo una etapa por vez, con agentes de IA, y reviso cada cambio antes de seguir.",
  },
  {
    titulo: "Validación",
    texto: "El cliente lo prueba en su trabajo real. Lo que no cierra vuelve a la especificación.",
  },
] as const;
