/* Cada versión es una parada de la rueda. */
export type Vista = "escritorio" | "celular";

/*
  Anchos de cada video, en px reales. En escritorio el recuadro se ajusta a uno para que el navegador no reescale el
  video, que es lo que le saca nitidez al texto (ver useMedidaVideo.ts).
*/
export const ANCHOS_VIDEO = [1120, 1536, 1920] as const;
export type AnchoVideo = (typeof ANCHOS_VIDEO)[number];

export interface VersionVideo {
  /* Sin el ancho ni la extensión: "/carpeta/video" son /carpeta/video-1120.mp4, -1536.mp4 y -1920.mp4.
     Si se regraba, cambiar el nombre (-v2, -v3…): con el mismo, Next y el navegador siguen mostrando el anterior. */
  src: string;
  /* Primer cuadro del video: se ve mientras baja, y es el que arman las partículas. */
  primera: string;
  /* Sin nombrar a ningún comercio. */
  alt: string;
}

/* Las dos versiones son 16:9. La de celular trae el teléfono dibujado sobre negro, para que se funda con la página. */
export interface VideoProyecto {
  escritorio: VersionVideo;
  celular?: VersionVideo;
}

export interface Project {
  title: string;
  /* Pestaña en celular, donde el título no entra: hasta 12 letras. */
  short: string;
  role: string;
  description: string;
  /* Qué cambió para el cliente, en una línea. Un hecho, no una promesa: si no hay, se omite. */
  result?: string;
  tech: string[];
  video: VideoProyecto;
  link?: { label: string; href: string };
}

export const PROJECTS: Project[] = [
  {
    // Se puede decir el rubro, nunca la ciudad ni el nombre (ver Confidencialidad en AGENTS.md).
    title: "Gestión de óptica",
    short: "Óptica",
    role: "Para un cliente · análisis y desarrollo",
    description:
      "Aplicación web para la gestión de inventario de anteojos y lentes de contacto, y la administración de proveedores. Accesible desde computadoras y dispositivos móviles.",
    result: "Implementación del primer control de stock digital.",
    tech: ["Next.js", "TypeScript", "PostgreSQL", "Prisma"],
    // Grabado con una óptica inventada: nombre, logo, marcas, precios y fotos no son los reales.
    video: {
      escritorio: {
        src: "/projects/optica/escritorio-v7",
        primera: "/projects/optica/escritorio-v7.webp",
        alt: "Inventario en la computadora: se filtra por marca y categoría, se abre un anteojo, se cambia su costo y se resta uno del stock",
      },
      celular: {
        src: "/projects/optica/celular-v6",
        primera: "/projects/optica/celular-v6.webp",
        alt: "Inventario en el celular: se carga un anteojo, se le saca la foto y aparece primero en la lista",
      },
    },
  },
  {
    title: "Gestión inmobiliaria",
    short: "Inmobiliaria",
    role: "Análisis y desarrollo en equipo",
    description:
      "Plataforma web para la búsqueda de propiedades y gestión de contratos, con paneles diferenciados por rol de usuario.",
    result: "Proyecto final aprobado con nota 9.",
    tech: ["Next.js", "NestJS", "PostgreSQL", "Prisma"],
    // Grabado con una copia del repo y datos inventados: propiedades, personas y precios no existen.
    video: {
      escritorio: {
        src: "/projects/inmobiliaria/escritorio-v9",
        primera: "/projects/inmobiliaria/escritorio-v9.webp",
        alt: "Sitio de la inmobiliaria: se busca una casa en alquiler, se abre su ficha y se recorren los paneles de inquilino, propietario, agente, gerencia y administrador",
      },
    },
    link: { label: "Ver código", href: "https://github.com/JuanOlmos43/Inmobiliaria" },
  },
  {
    title: "Generador de recibos",
    short: "Recibos",
    role: "Para un cliente · análisis y desarrollo",
    description:
      "Aplicación de escritorio para la generación de recibos de alquiler en formato PDF, a partir de los datos del inquilino, el alquiler y los servicios.",
    result: "Automatización de la emisión de recibos.",
    tech: ["C#"],
    // La ventana está rehecha para grabarla. La inmobiliaria del recibo, la persona y los montos son inventados.
    video: {
      escritorio: {
        src: "/projects/recibos/escritorio-v6",
        primera: "/projects/recibos/escritorio-v6.webp",
        alt: "Generador de recibos: se cargan el inquilino, el alquiler y los servicios del mes, se toca Imprimir y se abre el recibo en PDF, con el detalle y el total",
      },
    },
  },
];

export interface Parada {
  proyecto: number; // lugar en PROJECTS
  vista: Vista;
  video: VersionVideo;
}

/* Una por video, en el orden en que se recorren. Las partículas las identifican por su lugar en esta lista. */
export const PARADAS: Parada[] = PROJECTS.flatMap((p, proyecto) =>
  (["escritorio", "celular"] as const).flatMap((vista) => {
    const video = p.video[vista];
    return video ? [{ proyecto, vista, video }] : [];
  }),
);
