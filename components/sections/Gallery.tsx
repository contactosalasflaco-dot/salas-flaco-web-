import Reveal from "@/components/ui/Reveal";
import ScrollSway from "@/components/ui/ScrollSway";
import { GALLERY, GALLERY_SIZES } from "@/data/gallery";

/**
 * Galería de fotos en cuadrícula de 2 columnas (celu y compu).
 * Va debajo del inicio, así que solo se ve al scrollear.
 * Cada foto cuelga de un hilo con un clavito y se mece al scrollear
 * (ScrollSway). Las fotos se cargan desde data/gallery.ts.
 */
/* cuánto se mece cada foto (variación para que no se muevan todas igual) */
const SWAY_K = [1, 0.75, 1.2, 0.9, 0.8, 1.1, 1.05, 0.7];

export default function Gallery() {
  return (
    <section aria-labelledby="galeria-titulo" className="relative z-[1] mx-auto w-full max-w-5xl px-4 pb-16 pt-14 md:px-8 md:pb-24 md:pt-20">
      <h2
        id="galeria-titulo"
        className="boil mb-6 -rotate-1 text-3xl text-[var(--color-circus-yellow)] md:mb-8 md:text-5xl"
        style={{ fontFamily: "var(--font-crayon)" }}
      >
        Galería
      </h2>

      <ScrollSway>
        <ul className="grid grid-cols-2 gap-x-3 gap-y-10 md:gap-x-6 md:gap-y-14">
          {GALLERY.map((item, i) => (
            <li
              key={i}
              /* si la cantidad es impar, la última va sola y centrada */
              className={`pt-8 md:pt-10 ${
                GALLERY.length % 2 === 1 && i === GALLERY.length - 1 ? "col-span-2 mx-auto w-[calc(50%-0.375rem)] md:w-[calc(50%-0.75rem)]" : ""
              }`}
            >
              <Reveal delay={(i % 2) * 0.08}>
                <figure
                  className="hang relative aspect-[4/5] rounded-md bg-[var(--color-crimson-deep)] shadow-[var(--shadow-paint)]"
                  style={{ "--k": SWAY_K[i % SWAY_K.length] } as React.CSSProperties}
                >
                  {/* hilo + clavito del que cuelga */}
                  <span aria-hidden="true" className="hang-string" />
                  <span aria-hidden="true" className="hang-pin" />

                  <div className="h-full w-full overflow-hidden rounded-md">
                    {item.src ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.src}
                        srcSet={item.small ? `${item.small} 540w, ${item.src} 1080w` : undefined}
                        sizes={GALLERY_SIZES}
                        alt={item.alt}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                      />
                    ) : (
                      <div
                        aria-hidden="true"
                        className="flex h-full w-full items-center justify-center rounded-md border-2 border-dashed border-[var(--color-circus-yellow)]/40 text-sm text-[var(--color-circus-yellow)]/60 md:text-xl"
                        style={{ fontFamily: "var(--font-crayon)" }}
                      >
                        {item.alt}
                      </div>
                    )}
                  </div>
                </figure>
              </Reveal>
            </li>
          ))}
        </ul>
      </ScrollSway>

    </section>
  );
}
