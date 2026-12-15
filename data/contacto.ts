/* Contacto y pie. Sin mail visible: el formulario llega por Formspree. */
export const CONTACTO = {
  titulo: "Hablemos",
  texto: "Si tenés un proyecto o una búsqueda, escribime acá o por LinkedIn.",
  formspree: "https://formspree.io/f/xaqppaag",
  campos: {
    nombre: { etiqueta: "Nombre", placeholder: "Tu nombre" },
    email: { etiqueta: "Email", placeholder: "tu@email.com" },
    mensaje: { etiqueta: "Mensaje", placeholder: "Contame en qué te puedo ayudar." },
  },
  errores: {
    nombre: "Falta tu nombre.",
    email: "Falta tu email.",
    emailInvalido: "Ese email no parece válido.",
    mensaje: "Falta el mensaje.",
    mensajeCorto: "Contame un poco más (mínimo 10 caracteres).",
    envio: "No se pudo enviar. Probá de nuevo o escribime por LinkedIn.",
  },
  boton: { enviar: "Enviar mensaje", enviando: "Enviando…", enviado: "Mensaje enviado" },
} as const;

export const PIE = {
  hechoCon: "Hecho con Next.js, Three.js y GSAP",
} as const;
