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
  link?: { label: string; href: string };
  /* Texto en lugar del link cuando todavía no existe la página. */
  linkPending?: string;
}

export const PROJECTS: Project[] = [
  {
    // Caso de estudio. Se puede decir el rubro, nunca la ciudad ni el nombre (ver Confidencialidad en PLAN.md).
    title: "Gestión de óptica",
    role: "Freelance · análisis y desarrollo",
    description:
      "Relevé cómo trabaja una óptica y desarrollé por etapas el sistema con el que maneja su stock, sus proveedores y los lentes de contacto.",
    result: "Primer control de stock que tuvo la óptica",
    tech: ["Next.js", "TypeScript", "PostgreSQL", "Prisma"],
    // Maqueta provisoria (sin datos): las capturas con datos inventados se hacen en la etapa 7.
    image: "/projects/inventario-maqueta.svg",
    linkPending: "Caso de estudio · próximamente",
  },
  {
    title: "Gestión inmobiliaria",
    role: "Análisis y desarrollo en equipo",
    description:
      "Para gestionar propiedades y contratos: relevamos los requerimientos, definimos cinco roles con su panel y modelamos la base de datos.",
    result: "Proyecto final, aprobado con 9",
    tech: ["Next.js", "NestJS", "PostgreSQL", "Prisma"],
    image: "/projects/inmohogar-1.webp",
    images: [
      "/projects/inmohogar-1.webp",
      "/projects/inmohogar-2.webp",
      "/projects/inmohogar-3.webp",
      "/projects/inmohogar-4.webp",
      "/projects/inmohogar-5.webp",
      "/projects/inmohogar-6.webp",
      "/projects/inmohogar-7.webp",
    ],
    link: { label: "Ver código", href: "https://github.com/JuanOlmos43/Inmobiliaria" },
  },
  {
    title: "Generador de recibos",
    role: "Freelance · análisis y desarrollo",
    description:
      "Aplicación de escritorio para una inmobiliaria: genera recibos personalizados en PDF. Definí los requerimientos junto con el cliente.",
    result: "Los recibos dejaron de hacerse a mano",
    tech: ["C#"],
    image: "/projects/app-recibo.webp",
    images: ["/projects/app-recibo.webp", "/projects/recibo.webp"],
  },
];
