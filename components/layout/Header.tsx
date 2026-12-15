import { NombreBarra } from "@/components/layout/NombreBarra";
import { BarraAlBajar } from "@/components/layout/BarraAlBajar";
import { EnlaceMenu } from "@/components/ui/EnlaceMenu";
import { PERSONAL } from "@/data/personal";

const LINKS = [
  { href: "#about", label: "Sobre mí" },
  { href: "#proyectos", label: "Proyectos" },
  { href: "#contact", label: "Contacto" },
];

/* Barra superior mínima, con un degradé negro para que no se monte sobre el contenido; se esconde al bajar (salvo que el foco del teclado esté adentro). */
export function Header() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 flex items-center justify-between bg-linear-to-b from-black via-black/75 to-transparent px-6 pt-5 pb-10 text-sm text-white transition-transform duration-500 ease-out not-has-focus-visible:data-oculta:-translate-y-full md:px-12 lg:px-20">
      <NombreBarra />
      <BarraAlBajar />
      <nav aria-label="Secciones" className="flex items-center gap-6">
        {LINKS.map((link) => (
          <EnlaceMenu
            key={link.href}
            href={link.href}
            texto={link.label}
            className="hidden font-mono text-xs tracking-wider text-zinc-300 uppercase transition-colors hover:text-white md:inline"
          />
        ))}
        <a href="#contact" className="-my-2 py-2 font-mono text-xs tracking-wider uppercase md:hidden">
          Hablemos
        </a>
        <EnlaceMenu
          href={PERSONAL.cvPath}
          target="_blank"
          rel="noopener noreferrer"
          texto="CV"
          className="rounded-full border border-white/40 px-3 py-1 font-mono text-xs tracking-wider uppercase transition-colors hover:border-white hover:bg-white hover:text-black"
        />
      </nav>
    </header>
  );
}
