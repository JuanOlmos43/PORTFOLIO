"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { CONTACTO } from "@/data/contacto";
import { PERSONAL } from "@/data/personal";
import { Boton } from "@/components/ui/Boton";
import { Letras } from "@/components/ui/Letras";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { armarLetras, desarmarLetras } from "@/lib/letras";
import { ETIQUETA } from "@/lib/estilos";

gsap.registerPlugin(useGSAP, ScrollTrigger);

type Campo = keyof typeof CONTACTO.campos;
type Datos = Record<Campo, string>;
type Errores = Partial<Record<Campo, string>>;
type Estado = "listo" | "enviando" | "enviado" | "error";

const VACIO: Datos = { nombre: "", email: "", mensaje: "" };

function validar(datos: Datos): Errores {
  const { errores } = CONTACTO;
  const e: Errores = {};
  if (!datos.nombre.trim()) e.nombre = errores.nombre;
  if (!datos.email.trim()) e.email = errores.email;
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.email)) e.email = errores.emailInvalido;
  if (!datos.mensaje.trim()) e.mensaje = errores.mensaje;
  else if (datos.mensaje.trim().length < 10) e.mensaje = errores.mensajeCorto;
  return e;
}

const ESTILO_CAMPO =
  "w-full rounded-lg border border-zinc-500 bg-black px-4 py-3 text-white placeholder:text-zinc-400 transition-colors focus:border-acento focus:ring-1 focus:ring-acento focus:outline-none aria-[invalid=true]:border-red-400/70";

function Campo({ id, campo, error, children }: { id: string; campo: Campo; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="block w-fit bg-black pr-2 font-mono text-xs tracking-wider text-zinc-400 uppercase">
        {CONTACTO.campos[campo].etiqueta}
      </label>
      <div className="mt-2">{children}</div>
      {error && (
        <p id={`${id}-error`} className="mt-2 text-sm text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}

/*
  Contacto: la última pantalla. "Hablemos" y LinkedIn a un lado, el formulario (Formspree) al otro.
  Detrás vuelve la ola de partículas (ver ZonaParticulas); el formulario tiene fondo propio para leerse.
  Es HTML común: se usa aunque la animación no cargue.
*/
export default function Contact() {
  const [datos, setDatos] = useState<Datos>(VACIO);
  const [errores, setErrores] = useState<Errores>({});
  const [estado, setEstado] = useState<Estado>("listo");
  const [trampa, setTrampa] = useState("");
  const cargado = useRef(0);
  const titulo = useRef<HTMLHeadingElement>(null);
  const bloque = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  // "Hablemos" se arma letra por letra cada vez que se llega a Contacto y se desarma al subir, así vuelve a
  // armarse en la próxima bajada. Si el JavaScript no carga, se ve entero desde el principio.
  useGSAP(
    () => {
      if (reduced) return;
      const letras = gsap.utils.toArray<HTMLElement>(".letra", titulo.current);
      // El texto de abajo y el enlace entran como los textos secundarios de Proyectos: suben desde abajo.
      const extras = gsap.utils.toArray<HTMLElement>(".extra", bloque.current);
      gsap.set(letras, { opacity: 0 });
      gsap.set(extras, { opacity: 0, y: 14 });
      // Se guardan para cortarlas con kill(): gsap.killTweensOf no corta las escalonadas.
      let enCurso: gsap.core.Tween[] = [];
      ScrollTrigger.create({
        trigger: titulo.current,
        start: "top 80%",
        onEnter: () => {
          enCurso.forEach((t) => t.kill());
          enCurso = [
            armarLetras(letras, letras.length),
            gsap.to(extras, { opacity: 1, y: 0, duration: 0.6, stagger: 0.06, delay: 0.15, ease: "power2.out" }),
          ];
        },
        onLeaveBack: () => {
          enCurso.forEach((t) => t.kill());
          enCurso = [
            desarmarLetras(letras, letras.length),
            gsap.to(extras, { opacity: 0, y: -10, duration: 0.4, ease: "power2.in" }),
          ];
        },
      });
    },
    { scope: bloque, dependencies: [reduced], revertOnUpdate: true },
  );

  // Se marca al montar (no en el render) para la trampa de tiempo anti-spam.
  useEffect(() => {
    cargado.current = Date.now();
  }, []);

  function cambiar(campo: Campo, valor: string) {
    setDatos((d) => ({ ...d, [campo]: valor }));
    if (errores[campo]) setErrores((e) => ({ ...e, [campo]: undefined }));
    // Después de enviar (o de un error), al volver a escribir el botón queda listo para otro mensaje.
    if (estado === "enviado" || estado === "error") setEstado("listo");
  }

  async function enviar(e: FormEvent) {
    e.preventDefault();
    const nuevos = validar(datos);
    if (Object.keys(nuevos).length > 0) {
      setErrores(nuevos);
      // El foco va al primer campo con error: el lector de pantalla lo lee con su mensaje.
      const primero = (Object.keys(VACIO) as Campo[]).find((campo) => nuevos[campo]);
      if (primero) document.getElementById(`contacto-${primero}`)?.focus();
      return;
    }

    // Anti-spam invisible: si un bot llena el campo oculto o envía en menos de 3 s, se simula el envío.
    if (trampa || (Date.now() - cargado.current) / 1000 < 3) {
      setEstado("enviado");
      setDatos(VACIO);
      return;
    }

    setEstado("enviando");
    try {
      const respuesta = await fetch(CONTACTO.formspree, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: datos.nombre, email: datos.email, message: datos.mensaje, _gotcha: trampa }),
      });
      if (!respuesta.ok) throw new Error(String(respuesta.status));
      setEstado("enviado");
      setDatos(VACIO);
      setErrores({});
    } catch {
      setEstado("error");
    }
  }

  const propsCampo = (campo: Campo) => ({
    id: `contacto-${campo}`,
    name: campo,
    required: true,
    value: datos[campo],
    placeholder: CONTACTO.campos[campo].placeholder,
    "aria-invalid": errores[campo] ? true : undefined,
    "aria-describedby": errores[campo] ? `contacto-${campo}-error` : undefined,
    className: ESTILO_CAMPO,
  });

  return (
    <section
      id="contact"
      aria-labelledby="contact-titulo"
      className="grid flex-1 content-center gap-16 px-6 pt-28 pb-16 md:grid-cols-2 md:gap-20 md:px-12 lg:px-20"
    >
      <div ref={bloque}>
        <p className={ETIQUETA}>Contacto</p>
        <h2 ref={titulo} id="contact-titulo" className="mt-6 text-6xl leading-[0.9] font-display md:text-8xl">
          <Letras texto={CONTACTO.titulo} />
        </h2>
        <p className="extra mt-8 max-w-sm text-xl leading-snug text-pretty text-zinc-300">{CONTACTO.texto}</p>
        <div className="extra mt-8 flex flex-wrap items-center gap-6">
          <Boton href={PERSONAL.cvPath} target="_blank" rel="noopener noreferrer" estilo="borde">
            Ver CV
          </Boton>
          <a
            href={PERSONAL.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="border-b border-zinc-600 pb-0.5 transition-colors hover:border-acento"
          >
            LinkedIn ↗
          </a>
        </div>
      </div>

      <form onSubmit={enviar} noValidate className="relative flex max-w-lg flex-col gap-6">
        <Campo id="contacto-nombre" campo="nombre" error={errores.nombre}>
          <input type="text" autoComplete="name" onChange={(e) => cambiar("nombre", e.target.value)} {...propsCampo("nombre")} />
        </Campo>
        <Campo id="contacto-email" campo="email" error={errores.email}>
          <input type="email" autoComplete="email" onChange={(e) => cambiar("email", e.target.value)} {...propsCampo("email")} />
        </Campo>
        <Campo id="contacto-mensaje" campo="mensaje" error={errores.mensaje}>
          <textarea rows={5} onChange={(e) => cambiar("mensaje", e.target.value)} {...propsCampo("mensaje")} className={`${ESTILO_CAMPO} resize-none`} />
        </Campo>

        {/* Trampa anti-spam: campo fuera de pantalla que una persona no ve ni completa. */}
        <div aria-hidden="true" className="absolute -left-[9999px] size-0 overflow-hidden">
          <label htmlFor="contacto-web">Web</label>
          <input
            id="contacto-web"
            type="text"
            name="_gotcha"
            tabIndex={-1}
            autoComplete="off"
            value={trampa}
            onChange={(e) => setTrampa(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <Boton type="submit" disabled={estado === "enviando" || estado === "enviado"}>
            {estado === "enviando"
              ? CONTACTO.boton.enviando
              : estado === "enviado"
                ? CONTACTO.boton.enviado
                : CONTACTO.boton.enviar}
          </Boton>
          {/* El botón ya dice "Mensaje enviado": acá se repite solo para lectores de pantalla. */}
          <p role="status" className={estado === "enviado" ? "sr-only" : "text-sm text-red-400"}>
            {estado === "error" ? CONTACTO.errores.envio : estado === "enviado" ? CONTACTO.boton.enviado : ""}
          </p>
        </div>
      </form>
    </section>
  );
}
