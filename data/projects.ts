export interface Project {
  title: string;
  /* Qué hice en el proyecto. */
  role: string;
  description: string;
  /* Resultado medible. Ojo: los números del sistema de inventario se confirman con Juan antes de publicar. */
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
    // Caso de estudio. Texto provisorio: se escribe en la etapa de contenido.
    title: "Sistema de inventario",
    role: "Análisis funcional y desarrollo",
    description:
      "Sistema web para controlar el stock de un comercio. Relevé cómo trabajaban, escribí las especificaciones por etapas y lo desarrollé con ellas.",
    result: "Resultado medible: a confirmar.",
    tech: ["Next.js", "TypeScript", "PostgreSQL", "Prisma"],
    // Maqueta provisoria (sin datos): las capturas con datos inventados se hacen en la etapa 7.
    image: "/projects/inventario-maqueta.svg",
    linkPending: "Caso de estudio · próximamente",
  },
  {
    title: "Sistema web para inmobiliaria",
    role: "Desarrollo full stack",
    description:
      "Gestión de propiedades y clientes, con perfiles de usuario para ordenar el flujo de ventas y alquileres.",
    tech: ["React", "Next.js", "Nest.js", "Prisma"],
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
    role: "Desarrollo",
    description:
      "Aplicación de escritorio que arma, numera y guarda los recibos de pago. Evita los errores de hacerlos a mano.",
    tech: ["C#"],
    image: "/projects/app-recibo.webp",
    images: ["/projects/app-recibo.webp", "/projects/recibo.webp"],
  },
];
