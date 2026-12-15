import { PERSONAL } from "@/data/personal";
import { PIE } from "@/data/contacto";

const LINKS = [
  { href: PERSONAL.github, label: "GitHub" },
  { href: PERSONAL.linkedin, label: "LinkedIn" },
  { href: PERSONAL.cvPath, label: "CV" },
];

/*
  Pie: una línea. Va sobre la ola de Contacto, con un degradé para que se lea.
  El año sale del momento en que se genera la página.
*/
export function Footer() {
  return (
    <footer className="relative flex flex-col gap-4 border-t border-zinc-800 bg-linear-to-t from-black via-black/85 to-black/40 px-6 py-8 font-mono text-xs tracking-wider text-zinc-400 md:flex-row md:items-center md:justify-between md:px-12 lg:px-20">
      <div className="flex flex-col gap-1 md:flex-row md:gap-6">
        <p>
          © {new Date().getFullYear()} {PERSONAL.name}
        </p>
        <p>{PIE.hechoCon}</p>
      </div>
      <nav aria-label="Enlaces" className="flex gap-6">
        {LINKS.map((link) => (
          <a
            key={link.label}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="-my-2 py-2 text-zinc-300 transition-colors hover:text-white"
          >
            {link.label}
          </a>
        ))}
      </nav>
    </footer>
  );
}
