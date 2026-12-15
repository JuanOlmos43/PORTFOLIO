export interface Project {
  title: string;
  /* Qué hice en el proyecto. */
  role: string;
  description: string;
  /* Qué cambió para el cliente, en una línea (va en naranja). Un hecho, no una promesa: si no hay, se omite. */
  result?: string;
  tech: string[];
  /* Sin imagen se muestra un relleno neutro (todavía no hay capturas con datos inventados). */
  image?: string;
  images?: string[];
  /* Cómo entran las capturas en el recuadro 2:1: "cover" lo llena (recorta lo que sobra abajo), "contain" las deja
     enteras con barras negras a los costados. Por defecto, "cover". */
  ajuste?: "cover" | "contain";
  link?: { label: string; href: string };
  /* Texto en lugar del link cuando todavía no existe la página. */
}

const capturas = (carpeta: string, cantidad: number) =>
  Array.from({ length: cantidad }, (_, i) => `/projects/${carpeta}/${i + 1}.webp`);

export const PROJECTS: Project[] = [
  {
    // Caso de estudio. Se puede decir el rubro, nunca la ciudad ni el nombre (ver Confidencialidad en PLAN.md).
    title: "Gestión de óptica",
    role: "Freelance · análisis y desarrollo",
    description:
      "Relevé cómo trabaja una óptica y desarrollé por etapas el sistema con el que maneja su stock, sus proveedores y los lentes de contacto.",
    result: "Primer control de stock que tuvo la óptica",
    tech: ["Next.js", "TypeScript", "PostgreSQL", "Prisma"],
    image: "/projects/optica/1.webp",
    images: capturas("optica", 5),
  },
  {
    title: "Gestión inmobiliaria",
    role: "Análisis y desarrollo en equipo",
    description:
      "Para gestionar propiedades y contratos: relevamos los requerimientos, definimos cinco roles con su panel y modelamos la base de datos.",
    result: "Proyecto final, aprobado con 9",
    tech: ["Next.js", "NestJS", "PostgreSQL", "Prisma"],
    image: "/projects/inmobiliaria/1.webp",
    images: capturas("inmobiliaria", 7),
    link: { label: "Ver código", href: "https://github.com/JuanOlmos43/Inmobiliaria" },
  },
  {
    title: "Generador de recibos",
    role: "Freelance · análisis y desarrollo",
    description:
      "Aplicación de escritorio para una inmobiliaria: genera recibos personalizados en PDF. Definí los requerimientos junto con el cliente.",
    result: "Los recibos dejaron de hacerse a mano",
    tech: ["C#"],
    image: "/projects/recibos/1.webp",
    images: capturas("recibos", 2),
    // Son documentos (recibos): recortarlos corta texto, así que se ven enteros aunque queden barras a los costados.
    ajuste: "contain",
  },
];

/*
  Todas las capturas en una sola lista, en el orden en que se recorren. Las partículas (lib/particulas.ts) arman
  la captura que se está viendo, así que la identifican por su lugar en esta lista.
*/
export const CAPTURAS = PROJECTS.flatMap((p, proyecto) =>
  (p.images ?? (p.image ? [p.image] : [])).map((src, paso) => ({ src, proyecto, paso, ajuste: p.ajuste ?? "cover" })),
);

/* Lugar de la captura `paso` del proyecto `proyecto` en CAPTURAS (-1 si no existe). */
export const indiceCaptura = (proyecto: number, paso: number) =>
  CAPTURAS.findIndex((c) => c.proyecto === proyecto && c.paso === paso);
