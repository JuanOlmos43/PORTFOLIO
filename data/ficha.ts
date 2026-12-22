import { META } from "@/data/meta";
import { PERSONAL } from "@/data/personal";
import { URL_SITIO } from "@/lib/sitio";

/* Ficha para buscadores (schema.org): no se ve en la página. */
export const FICHA = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  url: URL_SITIO,
  inLanguage: "es-AR",
  mainEntity: {
    "@type": "Person",
    name: PERSONAL.name,
    alternateName: "Juan Olmos",
    description: META.description,
    url: URL_SITIO,
    jobTitle: PERSONAL.roles[0],
    address: {
      "@type": "PostalAddress",
      addressLocality: "Paraná",
      addressRegion: "Entre Ríos",
      addressCountry: "AR",
    },
    sameAs: [PERSONAL.linkedin, PERSONAL.github],
  },
};
