import { SITE } from "@/lib/site";
import SwingingFigures from "@/components/art/SwingingFigures";
import MouseParallax from "@/components/art/MouseParallax";

/**
 * Home: los tres personajes columpiándose desde arriba, centrados
 * (sus carteles llevan al álbum, al jueguito y al merch).
 *
 * Mobile: la ilustración se ajusta para entrar entera en la
 * pantalla (ancho o alto, lo que limite primero).
 * Desktop: más grande que el alto de la pantalla, centrada.
 */
export default function Hero() {
  return (
    <section className="relative flex h-[100svh] justify-center overflow-hidden md:items-start">
      <MouseParallax />

      {/* Personajes colgando desde el borde superior */}
      {/* En pantalla grande: más grandes (116% del alto) y centrados. Se
          recorta un poco de soga arriba y abajo no se pierde nada: el
          último cascabel termina al 95% de la ilustración */}
      <div className="scene-enter relative z-[1] shrink-0 md:-mt-[11svh] md:h-[116svh]">
        <SwingingFigures className="w-[min(100vw,56.25svh)] md:h-full md:w-auto" />
      </div>

      {/* El nombre no se muestra (pedido del artista), pero queda para
          buscadores y lectores de pantalla */}
      <h1 className="sr-only">{SITE.name}</h1>
    </section>
  );
}
