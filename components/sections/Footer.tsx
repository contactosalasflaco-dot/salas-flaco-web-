/**
 * Cierre de la página: "La Familia 2027" + créditos
 * (diseño y programación), dibujado a mano.
 */
export default function Footer() {
  return (
    <footer className="relative z-[1] flex justify-center px-6 pb-14 pt-4 md:pb-20">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/la-familia-firma.webp"
        alt="La Familia 2027. Diseño: Lauti Sens. Programado por josessoria."
        width={992}
        height={543}
        loading="lazy"
        decoding="async"
        className="boil h-auto w-[min(88vw,520px)]"
      />
    </footer>
  );
}
