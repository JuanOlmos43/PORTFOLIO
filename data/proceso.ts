/* Exactamente cuatro pasos: el shader de lib/particulas/shaders.ts arma un nudo por paso y admite cuatro. */
export const PROCESO = [
  {
    titulo: "Relevamiento",
    texto: "Hablo con quienes van a usar el sistema y veo cómo trabajan hoy.",
  },
  {
    titulo: "Especificación",
    texto: "Escribo qué tiene que hacer el sistema y lo divido en etapas chicas.",
  },
  {
    titulo: "Desarrollo por etapas",
    texto: "Programo una etapa por vez, con ayuda de IA, y reviso cada cambio.",
  },
  {
    titulo: "Validación",
    texto: "El cliente lo prueba en su trabajo de todos los días y ajustamos lo que haga falta.",
  },
] as const;
