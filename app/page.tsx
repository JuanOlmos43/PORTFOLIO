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
      {/* "Sobre mí" ocupa una pantalla: detrás, las partículas ya son la ola. */}
      <About />
      {/* La ola se levanta y arma el hilo de los cuatro pasos. */}
      <Proceso />
      {/* Al llegar, el hilo se junta en la imagen del primer proyecto. */}
      {/*
        Ancla de "Proyectos": la sección queda fija con un pin y, después de soltarse, su posición es la del
        final (el proyecto 03). Este marcador está siempre donde empieza el primero.
      */}
      <div id="proyectos" aria-hidden="true" />
      <Projects />
      {/* La imagen del último proyecto se deshace en polvo, que en Contacto vuelve a ser la ola. */}
      <FormacionYStack />
      {/* Contacto y el pie comparten la última pantalla: la ola llena el espacio de abajo. */}
      <div className="max-md:snap-start max-md:snap-always flex min-h-svh flex-col">
        <Contact />
        <Footer />
      </div>
    </ZonaParticulas>
  );
}
