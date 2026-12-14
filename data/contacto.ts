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
    nombre: "El nombre es requerido.",
    email: "El email es requerido.",
    emailInvalido: "Ingresá un email válido.",
    mensaje: "El mensaje es requerido.",
    mensajeCorto: "El mensaje debe tener al menos 10 caracteres.",
    envio: "Hubo un error. Intentá de nuevo.",
  },
  boton: { enviar: "Enviar mensaje", enviando: "Enviando…", enviado: "Mensaje enviado" },
} as const;

export const PIE = {
  hechoCon: "Hecho con Next.js, Three.js y GSAP",
} as const;
