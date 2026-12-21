"use client";

import { useEffect } from "react";
import { GALLERY, GALLERY_SIZES } from "@/data/gallery";

/**
 * Cargador de página: el telón queda cerrado hasta que TODO lo
 * importante está descargado y listo (personajes, carteles, fotos
 * de la galería, firma del final y la tipografía), mostrando el
 * porcentaje. Cuando termina, agrega `scene-ready` al <html> y el
 * telón se abre. Red de seguridad: si algo tarda demasiado (conexión
 * muy lenta), abre igual a los 20 segundos.
 */
const HERO = [
  "/columpio-1.webp",
  "/columpio-2.webp",
  "/columpio-3.webp",
  "/merch-texto.webp",
  "/escucha-texto.webp",
  "/jueguito-texto.webp",
  "/la-familia-firma.webp",
  "/sol.webp",
];

/** Descarga y decodifica una imagen; resuelve igual si falla. */
function load(src: string, srcset?: string) {
  return new Promise<void>((resolve) => {
    const img = new Image();
    const done = () => {
      if (img.decode) img.decode().then(resolve, () => resolve());
      else resolve();
    };
    img.onload = done;
    img.onerror = () => resolve();
    if (srcset) {
      // mismo srcset/sizes que la galería: el navegador baja la misma versión
      // que después va a mostrar (la liviana en celu), y queda en caché
      img.sizes = GALLERY_SIZES;
      img.srcset = srcset;
    }
    img.src = src;
  });
}

export default function SceneGate() {
  useEffect(() => {
    let finished = false;
    const label = document.getElementById("scene-progress");

    const show = () => {
      if (finished) return;
      finished = true;
      if (label) label.textContent = "100%";
      document.documentElement.classList.add("scene-ready");
    };

    const tasks: Promise<unknown>[] = [
      ...HERO.map((src) => load(src)),
      ...GALLERY.filter((g) => g.src).map((g) => load(g.src, g.small ? `${g.small} 540w, ${g.src} 1080w` : undefined)),
      document.fonts?.ready ?? Promise.resolve(),
    ];

    let loaded = 0;
    tasks.forEach((t) =>
      t.then(() => {
        loaded++;
        if (label && !finished) label.textContent = `${Math.round((loaded / tasks.length) * 100)}%`;
      }),
    );

    /* un mínimo con el telón cerrado para que se aprecie la apertura */
    const minClosed = new Promise((r) => setTimeout(r, 700));
    Promise.all([minClosed, ...tasks]).then(show);

    const failsafe = setTimeout(show, 20000);
    return () => clearTimeout(failsafe);
  }, []);

  return null;
}
