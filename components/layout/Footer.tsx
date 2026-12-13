import { Github, Linkedin, Mail } from "lucide-react";
import { PERSONAL } from "@/data/personal";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full flex justify-center border-t border-zinc-800/80 py-20 bg-zinc-900/10">
      <div className="max-w-5xl w-full px-6 flex flex-col items-center gap-8">
        {/* Name and Title */}
        <div className="text-center space-y-3">
          <p className="text-2xl font-semibold tracking-tight text-white mb-1">
            {PERSONAL.name}
          </p>
          <p className="text-sm md:text-base font-light text-zinc-400">
            {PERSONAL.title}
          </p>
        </div>

        {/* Social Links */}
        <div className="flex gap-5 items-center">
          <a
            href={PERSONAL.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            className="group p-3 rounded-full border border-zinc-800 bg-zinc-900 text-zinc-400 transition-all hover:border-zinc-600 hover:text-white hover:bg-zinc-800 shadow-sm"
          >
            <Github
              size={20}
              className="group-hover:scale-110 transition-transform"
            />
          </a>
          <a
            href={PERSONAL.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            className="group p-3 rounded-full border border-zinc-800 bg-zinc-900 text-zinc-400 transition-all hover:border-zinc-600 hover:text-white hover:bg-zinc-800 shadow-sm"
          >
            <Linkedin
              size={20}
              className="group-hover:scale-110 transition-transform"
            />
          </a>
          <a
            href="#contact"
            aria-label="Contacto"
            className="group p-3 rounded-full border border-zinc-800 bg-zinc-900 text-zinc-400 transition-all hover:border-zinc-600 hover:text-white hover:bg-zinc-800 shadow-sm"
          >
            <Mail
              size={20}
              className="group-hover:scale-110 transition-transform"
            />
          </a>
        </div>

        {/* Bottom text */}
        <div className="flex flex-col items-center gap-3 mt-8 pt-8 border-t border-zinc-800/60 w-full sm:w-2/3">
          <p className="text-sm font-light tracking-wide text-zinc-400 text-center">
            © {currentYear} {PERSONAL.name}. Todos los derechos reservados.
          </p>
          <p className="text-xs font-light text-zinc-500 text-center">
            Hecho con Next.js, Three.js y GSAP
          </p>
        </div>
      </div>
    </footer>
  );
}
