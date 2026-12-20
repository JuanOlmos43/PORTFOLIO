import {
  Hero,
  About,
  Proceso,
  Projects,
  FormacionYStack,
  Contact,
} from "@/components/sections";
import { ZonaParticulas } from "@/components/hero/ZonaParticulas";
import { Footer } from "@/components/layout/Footer";

export default function Home() {
  return (
    <ZonaParticulas>
      <Hero />
      <About />
      <Proceso />
      {/*
        Ancla de Proyectos: la sección es sticky y, al soltarse, queda en el último proyecto. Este marcador siempre
        está donde empieza el primero.
      */}
      <div id="proyectos" aria-hidden="true" />
      <Projects />
      <FormacionYStack />
      <div data-iman="" className="flex min-h-svh flex-col">
        <Contact />
        <Footer />
      </div>
    </ZonaParticulas>
  );
}
