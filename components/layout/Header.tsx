import { PERSONAL } from "@/data/personal";

const LINKS = [
  { href: "#about", label: "Sobre mí" },
  { href: "#projects", label: "Proyectos" },
  { href: "#contact", label: "Contacto" },
];

/* Barra superior mínima. mix-blend-difference: se lee sobre fondo negro y sobre imágenes claras. */
export function Header() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 flex items-center justify-between px-6 py-5 text-sm text-white mix-blend-difference md:px-12 lg:px-20">
      <a href="#hero" className="font-medium tracking-tight">
        {PERSONAL.name}
      </a>
      <nav aria-label="Secciones" className="flex items-center gap-6">
        {LINKS.map((link) => (
          <a
            key={link.href}
            href={link.href}
            className="hidden text-zinc-300 transition-colors hover:text-white md:inline"
          >
            {link.label}
          </a>
        ))}
        <a href="#contact" className="md:hidden">
          Hablemos
        </a>
        <a
          href={PERSONAL.cvPath}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full border border-white/40 px-3 py-1 transition-colors hover:border-white"
        >
          CV
        </a>
      </nav>
    </header>
  );
}
