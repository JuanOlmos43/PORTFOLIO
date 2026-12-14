import {
  Hero,
  About,
  Proceso,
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
    <ZonaParticulas>
      <Hero />
      {/* "Sobre mí" ocupa una pantalla: detrás, las partículas ya son la ola. */}
      <About />
      {/* La ola se levanta y arma el hilo de los cuatro pasos. */}
      <Proceso />
      {/* Al llegar, el hilo se junta en la imagen del primer proyecto. */}
      <Projects />
      {/* Las partículas quedan disueltas y vuelven como la ola en Contacto. */}
      <Columna>
        <Education />
        <Stack />
        <Contact />
      </Columna>
    </ZonaParticulas>
  );
}
