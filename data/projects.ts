/* Desde dónde se usa el sistema en el video. Cada versión es una parada de la rueda. */
export type Vista = "escritorio" | "celular";

/*
  Anchos en que está cada video, en px reales de la pantalla. En escritorio, el recuadro se ajusta a uno de estos para
  que el navegador no tenga que reescalar el video, que es lo que le saca nitidez al texto (ver useMedidaVideo.ts).
*/
export const ANCHOS_VIDEO = [1120, 1536, 1920] as const;
export type AnchoVideo = (typeof ANCHOS_VIDEO)[number];

export interface VersionVideo {
  /* Sin el ancho ni la extensión: "/carpeta/video" son /carpeta/video-1120.mp4, -1536.mp4 y -1920.mp4.
     Si se regraba, cambiar el nombre (-v2, -v3…): con el mismo, Next y el navegador siguen mostrando el anterior. */
  src: string;
  /* Primer cuadro del video: se ve mientras baja, y es el que arman las partículas. */
  primera: string;
  /* Qué muestra, para lectores de pantalla. Sin nombrar a ningún comercio. */
  alt: string;
}

/* Las dos versiones son 16:9. La de celular trae el teléfono dibujado sobre negro, para que se funda con la página. */
export interface VideoProyecto {
  escritorio: VersionVideo;
  celular?: VersionVideo;
}

export interface Project {
  title: string;
  /* Nombre para la pestaña en celular, donde el título no entra (hasta 12 letras). */
  short: string;
  /* Qué hice en el proyecto. */
  role: string;
  description: string;
  /* Qué cambió para el cliente, en una línea (va en naranja). Un hecho, no una promesa: si no hay, se omite. */
  result?: string;
  tech: string[];
  video: VideoProyecto;
  link?: { label: string; href: string };
}

export const PROJECTS: Project[] = [
  {
    // Caso de estudio. Se puede decir el rubro, nunca la ciudad ni el nombre (ver Confidencialidad en PLAN.md).
    title: "Gestión de óptica",
    short: "Óptica",
    role: "Para un cliente · análisis y desarrollo",
    description:
      "Sistema web para una óptica. Lleva el stock de anteojos, los proveedores y los lentes de contacto, y se usa desde la computadora o el celular.",
    result: "Primer control de stock que tuvo la óptica",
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
      "Sitio para buscar propiedades y sistema para manejar sus contratos. Inquilinos, propietarios, agentes, gerencia y administrador tienen cada uno su panel.",
    result: "Proyecto final, aprobado con 9",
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
      "Aplicación de escritorio para una inmobiliaria. Se cargan el inquilino, el alquiler y los servicios del mes, y genera el recibo en PDF.",
    result: "Los recibos dejaron de hacerse a mano",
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

/*
  Paradas de la rueda, en el orden en que se recorren: una por video. Las partículas (lib/particulas/) arman la
  primera imagen de cada una y las identifican por su lugar en esta lista.
*/
export const PARADAS: Parada[] = PROJECTS.flatMap((p, proyecto) =>
  (["escritorio", "celular"] as const).flatMap((vista) => {
    const video = p.video[vista];
    return video ? [{ proyecto, vista, video }] : [];
  }),
);
