import {
  Hero,
  About,
  Stack,
  Projects,
  Education,
  Contact,
} from "@/components/sections";
import { ZonaParticulas } from "@/components/hero/ZonaParticulas";

/* Secciones con el ancho de lectura de siempre (todavía sin rediseñar). */
function Columna({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto flex max-w-4xl flex-col gap-y-32 px-6 py-32">{children}</div>;
}

export default function Home() {
  return (
    <>
      <ZonaParticulas>
        <Hero />
        {/* "Sobre mí" ocupa una pantalla: detrás, las partículas ya son la ola. */}
        <div className="mx-auto flex min-h-svh max-w-4xl items-center px-6 py-32">
          <About />
        </div>
        {/* Al llegar, la ola se junta en la imagen del primer proyecto. */}
        <Projects />
      </ZonaParticulas>
      <Columna>
        <Stack />
        <Education />
        <Contact />
      </Columna>
    </>
  );
}
