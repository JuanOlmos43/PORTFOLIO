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
  /* Qué muestra cada captura, para lectores de pantalla (mismo orden que images). Sin nombrar a ningún comercio. */
  alts?: string[];
  /* Cómo entran las capturas en el recuadro 2:1: "cover" lo llena (recorta lo que sobra abajo), "contain" las deja
     enteras con barras negras a los costados. Por defecto, "cover". */
  ajuste?: "cover" | "contain";
  link?: { label: string; href: string };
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
    alts: [
      "Inventario: lista de anteojos con foto, marca, modelo, color, stock y precio",
      "Foto ampliada de un anteojo con su stock, costo y precio",
      "Formulario para agregar un anteojo al inventario",
      "Proveedores con las marcas y la cantidad de anteojos de cada uno",
      "Lista de marcas con su proveedor y su cantidad de anteojos",
    ],
  },
  {
    title: "Gestión inmobiliaria",
    role: "Análisis y desarrollo en equipo",
    description:
      "Sistema para gestionar propiedades y contratos. En equipo relevamos los requerimientos, definimos cinco roles, cada uno con su panel, y modelamos la base de datos.",
    result: "Proyecto final, aprobado con 9",
    tech: ["Next.js", "NestJS", "PostgreSQL", "Prisma"],
    image: "/projects/inmobiliaria/1.webp",
    images: capturas("inmobiliaria", 7),
    alts: [
      "Inicio del sitio, con buscador y propiedades destacadas",
      "Listado de propiedades con filtros",
      "Panel del administrador: usuarios por rol",
      "Panel del agente: propiedades en venta y en alquiler",
      "Panel de gerencia: totales y actividad de los últimos 12 meses",
      "Panel del propietario: sus propiedades publicadas",
      "Panel del inquilino: sus alquileres y contratos",
    ],
    link: { label: "Ver código", href: "https://github.com/JuanOlmos43/Inmobiliaria" },
  },
  {
    title: "Generador de recibos",
    role: "Freelance · análisis y desarrollo",
    description:
      "Aplicación de escritorio para una inmobiliaria: se cargan el alquiler y los servicios del mes y genera el recibo en PDF. Definí los requerimientos junto con el cliente.",
    result: "Los recibos dejaron de hacerse a mano",
    tech: ["C#"],
    image: "/projects/recibos/1.webp",
    images: capturas("recibos", 2),
    alts: ["Formulario para cargar el alquiler y los servicios del mes", "Recibo generado, con el detalle y el total"],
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
