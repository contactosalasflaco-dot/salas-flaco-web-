import SunRise from "@/components/art/SunRise";

/**
 * Cierre de la página: "La Familia 2027" + créditos (dibujado a mano),
 * con el sol del dibujo del circo asomando por detrás.
 */
export default function Footer() {
  return (
    <footer className="relative z-[1] flex min-h-[70svh] items-center justify-center px-6 pb-14 pt-10 md:min-h-[80svh] md:pb-20">
      <SunRise />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/la-familia-firma.webp"
        alt="La Familia 2027. Diseño: Lauti Sens. Programado por josessoria."
        width={992}
        height={543}
        loading="lazy"
        decoding="async"
        className="boil relative h-auto w-[min(88vw,520px)]"
      />
    </footer>
  );
}
