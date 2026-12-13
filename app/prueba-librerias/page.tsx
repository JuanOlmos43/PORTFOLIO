import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PruebaLibrerias } from "./PruebaLibrerias";

/*
  Prueba mínima de las librerías del rediseño (Lenis, GSAP + ScrollTrigger, Three.js).
  Solo existe en desarrollo: en producción devuelve 404. Se reemplaza en la etapa 2.
*/

export const metadata: Metadata = {
  title: "Prueba de librerías",
  robots: { index: false, follow: false },
};

export default function Page() {
  if (process.env.NODE_ENV === "production") notFound();
  return <PruebaLibrerias />;
}
