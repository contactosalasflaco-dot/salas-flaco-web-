"use client";

import { useEffect } from "react";

/**
 * La escena queda tapada por el telón con loader hasta que las
 * tres ilustraciones estén cargadas y decodificadas. Cuando termina,
 * agrega la clase `scene-ready` al <html>, que dispara la entrada CSS.
 * Red de seguridad: si algo falla, muestra igual a los 8 segundos.
 */
const ASSETS = ["/columpio-1.webp", "/columpio-2.webp", "/columpio-3.webp", "/merch-texto.webp", "/escucha-texto.webp", "/jueguito-texto.webp"];

export default function SceneGate() {
  useEffect(() => {
    let done = false;
    const show = () => {
      if (done) return;
      done = true;
      document.documentElement.classList.add("scene-ready");
    };

    Promise.all(
      ASSETS.map(
        (src) =>
          new Promise<void>((resolve) => {
            const img = new Image();
            img.onload = () => {
              if (img.decode) img.decode().then(resolve, () => resolve());
              else resolve();
            };
            img.onerror = () => resolve();
            img.src = src;
          }),
      ),
    ).then(show);

    const failsafe = setTimeout(show, 8000);
    return () => clearTimeout(failsafe);
  }, []);

  return null;
}
