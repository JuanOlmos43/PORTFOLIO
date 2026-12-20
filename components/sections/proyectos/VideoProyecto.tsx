"use client";

import { useCallback, useEffect, useRef } from "react";
import gsap from "gsap";
import type { AnchoVideo, VersionVideo } from "@/data/projects";

/*
  Video de una parada. Arranca de cero y recién cuando terminó de aparecer, porque las partículas arman su primer cuadro
  (quien lo muestra lo rebobina mientras está escondido).
*/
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
  /* Su lugar en PARADAS: va con cada aviso de avance. */
  parada: number;
  video: VersionVideo;
  /* Es el que corresponde a donde está el scroll. */
  activa: boolean;
  /* true = además, la sección se ve entera y la imagen ya terminó de aparecer. */
  visible: boolean;
  enPausa: boolean;
  /* Ancho del archivo a bajar. null = la sección está lejos: todavía no se baja nada, ni la primera imagen. */
  ancho: AnchoVideo | null;
  /* Se baja antes de que haga falta: es el que se ve o uno de los de al lado. */
  precargar: boolean;
  /* El navegador no dejó que arranque solo (por ejemplo, con ahorro de batería). */
  alBloquear: () => void;
  /* En cada cuadro, por dónde va (0…1). */
  alAvanzar: (parada: number, avance: number) => void;
  /* Llegó al final: quien lo muestra decide cuándo reiniciarlo. */
  alTerminar: (reiniciar: () => void) => void;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const andando = useRef(false); // se está reproduciendo, no está en pausa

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
    // Terminado, espera a que lo reinicien (alTerminar).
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
