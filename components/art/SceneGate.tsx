"use client";

import { useEffect } from "react";
import { GALLERY, GALLERY_SIZES } from "@/data/gallery";

/**
 * Cargador de página: el telón queda cerrado hasta que TODO lo
 * importante está descargado y listo (personajes, carteles, fotos
 * de la galería, firma del final y la tipografía), mostrando el
 * porcentaje. Cuando termina, agrega `scene-ready` al <html> y el
 * telón se abre. Con internet muy lento no hace esperar de más: si ya
 * están los personajes y carteles (lo que se ve primero) y pasaron 6
 * segundos, abre y la galería termina de bajar por detrás. Red de
 * seguridad: abre igual a los 20 segundos.
 */
const HERO = [
  "/columpio-1.webp",
  "/columpio-2.webp",
  "/columpio-3.webp",
  "/merch-texto.webp",
  "/escucha-texto.webp",
  "/jueguito-texto.webp",
  "/fondo.webp",
  "/grain.webp",
];
/* Lo que está más abajo (se ve recién al scrollear) */
const BELOW = ["/la-familia-firma.webp", "/sol.webp"];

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

    const heroTasks: Promise<unknown>[] = [
      ...HERO.map((src) => load(src)),
      document.fonts?.ready ?? Promise.resolve(),
    ];
    const tasks: Promise<unknown>[] = [
      ...heroTasks,
      ...BELOW.map((src) => load(src)),
      ...GALLERY.filter((g) => g.src).map((g) => load(g.src, g.small ? `${g.small} 540w, ${g.src} 1080w` : undefined)),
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
    /* internet lento: con lo de arriba listo, no esperar más de 6 s */
    const slowCap = new Promise((r) => setTimeout(r, 6000));
    Promise.all([slowCap, ...heroTasks]).then(show);

    const failsafe = setTimeout(show, 20000);
    return () => clearTimeout(failsafe);
  }, []);

  return null;
}
