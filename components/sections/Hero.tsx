import { SITE } from "@/lib/site";
import SwingingFigures from "@/components/art/SwingingFigures";
import MouseParallax from "@/components/art/MouseParallax";

/**
 * Home: los tres personajes columpiándose desde arriba
 * (los de los extremos llevan a Shows y Merch) + el nombre.
 *
 * Mobile: la ilustración se ajusta para entrar entera en la
 * pantalla (ancho o alto, lo que limite primero) y el nombre
 * va abajo a la izquierda, en el hueco libre de la ilustración.
 * Desktop: nombre a la izquierda, personajes a la derecha,
 * ocupando todo el alto.
 */
export default function Hero() {
  const [first, ...rest] = SITE.name.split(" ");
  const second = rest.join(" ");

  return (
    <section className="relative flex h-[100svh] justify-center overflow-hidden md:items-stretch md:gap-[5vw]">
      <MouseParallax />

      {/* Personajes colgando desde el borde superior */}
      <div className="scene-enter relative z-[1] shrink-0 md:order-2 md:h-full">
        <SwingingFigures className="w-[min(100vw,56.25svh)] md:h-full md:w-auto" />
      </div>

      {/* Nombre: dos líneas en mobile, una en desktop */}
      <h1
        className="depth boil absolute bottom-[9svh] left-[6vw] z-10 flex -rotate-2 flex-col text-4xl leading-tight text-[var(--color-circus-yellow)] md:static md:order-1 md:-rotate-1 md:flex-row md:gap-[0.3em] md:self-center md:text-5xl lg:text-6xl xl:text-7xl"
        style={{ fontFamily: "var(--font-crayon)", "--d": 8 } as React.CSSProperties}
      >
        <span>{first}</span>
        <span>{second}</span>
      </h1>

    </section>
  );
}
