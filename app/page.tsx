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
import { Header } from "@/components/layout/Header";
import { FICHA } from "@/data/ficha";

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(FICHA).replace(/</g, "\\u003c") }}
      />
      <Header />
      <main>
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
      </main>
    </>
  );
}
