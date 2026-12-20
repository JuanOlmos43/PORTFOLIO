"use client";

import { useCallback, useEffect, useRef } from "react";
import gsap from "gsap";
import type { AnchoVideo, VersionVideo } from "@/data/projects";

/* Arranca de cero y recién cuando terminó de aparecer: las partículas arman su primer cuadro. */
export function VideoProyecto({
  parada,
  video,
  activa,
  visible,
  enPausa,
  ancho,
  precargar,
  alBloquear,
  alAvanzar,
  alTerminar,
}: {
  parada: number;
  video: VersionVideo;
  activa: boolean;
  /* activa, con la sección entera a la vista y la imagen ya aparecida */
  visible: boolean;
  enPausa: boolean;
  /* null = la sección está lejos: no se baja nada, ni la primera imagen */
  ancho: AnchoVideo | null;
  precargar: boolean;
  /* El navegador no dejó que arranque solo (por ejemplo, con ahorro de batería). */
  alBloquear: () => void;
  alAvanzar: (parada: number, avance: number) => void;
  alTerminar: (reiniciar: () => void) => void;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const andando = useRef(false);

  const reproducir = useCallback(
    (el: HTMLVideoElement) => {
      el.play().catch((e: unknown) => {
        if (e instanceof DOMException && e.name === "NotAllowedError") alBloquear();
      });
    },
    [alBloquear],
  );

  useEffect(() => {
    const el = ref.current;
    if (visible && el && el.currentTime > 0) el.currentTime = 0;
  }, [visible]);

  useEffect(() => {
    const el = ref.current;
    if (!el || !visible || enPausa || ancho === null) return;
    const avanzar = () => alAvanzar(parada, el.duration ? el.currentTime / el.duration : 0);
    andando.current = true;
    gsap.ticker.add(avanzar);
    if (!el.ended) reproducir(el);
    return () => {
      andando.current = false;
      gsap.ticker.remove(avanzar);
      el.pause();
    };
  }, [parada, visible, enPausa, ancho, reproducir, alAvanzar]);

  return (
    <video
      ref={ref}
      src={ancho ? `${video.src}-${ancho}.mp4` : undefined}
      poster={ancho ? video.primera : undefined}
      preload={precargar ? "auto" : "none"}
      muted
      playsInline
      disablePictureInPicture
      aria-label={video.alt}
      aria-hidden={!activa}
      onEnded={(e) => {
        const el = e.currentTarget;
        alTerminar(() => {
          el.currentTime = 0;
          if (andando.current) reproducir(el);
        });
      }}
      className="absolute inset-0 h-full w-full object-cover"
    />
  );
}
