"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { type LenisRef, ReactLenis, useLenis } from "lenis/react";
import * as THREE from "three";
import "lenis/dist/lenis.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/* Lenis avisa a ScrollTrigger en cada scroll (tiene que estar dentro de ReactLenis). */
function ScrollTriggerSync() {
  useLenis(ScrollTrigger.update);
  return null;
}

/* Nube de partículas mínima con Three.js. */
function Particulas() {
  const contenedor = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = contenedor.current;
    if (!el) return;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(el.clientWidth, el.clientHeight);
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, el.clientWidth / el.clientHeight, 0.1, 100);
    camera.position.z = 4;

    const cantidad = 2000;
    const posiciones = new Float32Array(cantidad * 3);
    for (let i = 0; i < posiciones.length; i++) {
      posiciones[i] = THREE.MathUtils.randFloatSpread(4);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(posiciones, 3));
    const material = new THREE.PointsMaterial({ color: 0xffffff, size: 0.02 });
    const puntos = new THREE.Points(geometry, material);
    scene.add(puntos);

    renderer.setAnimationLoop((t) => {
      puntos.rotation.y = t * 0.0002;
      renderer.render(scene, camera);
    });

    return () => {
      renderer.setAnimationLoop(null);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={contenedor} className="h-80 w-full rounded-lg border border-zinc-800" />;
}

export function PruebaLibrerias() {
  const lenisRef = useRef<LenisRef>(null);
  const seccion = useRef<HTMLDivElement>(null);

  /* GSAP maneja el ritmo de Lenis: un solo bucle de animación. */
  useEffect(() => {
    function update(time: number) {
      lenisRef.current?.lenis?.raf(time * 1000);
    }
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);
    return () => gsap.ticker.remove(update);
  }, []);

  useGSAP(
    () => {
      gsap.to(".caja", {
        rotation: 360,
        x: 200,
        scrollTrigger: { trigger: ".caja", start: "top 80%", end: "top 20%", scrub: true },
      });
    },
    { scope: seccion },
  );

  return (
    <ReactLenis root options={{ autoRaf: false }} ref={lenisRef}>
      <ScrollTriggerSync />
      <div ref={seccion} className="flex flex-col gap-16">
        <h1 className="text-2xl font-semibold">Prueba de librerías (solo desarrollo)</h1>
        <Particulas />
        <div className="h-[80vh]" />
        <div className="caja size-16 rounded bg-white" />
        <div className="h-[80vh]" />
      </div>
    </ReactLenis>
  );
}
