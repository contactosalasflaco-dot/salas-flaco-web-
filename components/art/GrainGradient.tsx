/**
 * Fondo base del sitio: rojo circo pleno, MUY granulado y ruidoso.
 * Todo viene "horneado" en dos imágenes para que ande fluido en
 * cualquier compu o celu (antes eran 6 filtros SVG en vivo y bajaban
 * mucho los FPS):
 *  - public/fondo.webp: rojo con manchas grandes de pintura (se estira).
 *  - public/grain.webp: grano fino, sal y pimienta, grano medio, grueso
 *    y relieve de papel, en un azulejo de 320px que se repite.
 * Encima: viñeta en los bordes y un parpadeo muy leve.
 * "Respira": el grano salta de posición como película vieja
 * (animaciones grain-jitter / film-flicker en globals.css).
 */
export default function GrainGradient() {
  /* Alto = pantalla "grande" + margen: en iPhone, al scrollear la barra
     de Safari se esconde y con inset-0 quedaba una franja sin grano abajo */
  return (
    <div aria-hidden="true" className="fixed inset-x-0 top-0 -z-10 h-[calc(100lvh+160px)]">
      {/* Rojo circo con manchas de pintura (el rojo no es parejo) */}
      <div
        className="absolute inset-0 bg-[var(--color-circus)]"
        style={{ backgroundImage: "url(/fondo.webp)", backgroundSize: "100% 100%" }}
      />

      {/* Grano + relieve de papel, salta de lugar como película vieja */}
      <div
        className="grain-jitter absolute -left-3 -top-3 h-[calc(100%+24px)] w-[calc(100%+24px)]"
        style={{ backgroundImage: "url(/grain.webp)", backgroundSize: "320px 320px" }}
      />

      {/* Viñeta: bordes de la pantalla apenas más oscuros, como foto vieja */}
      <div
        className="absolute inset-x-0 top-0 h-[100lvh]"
        style={{ background: "radial-gradient(ellipse 85% 75% at 50% 45%, transparent 55%, rgba(30,0,0,0.42) 100%)" }}
      />

      {/* Parpadeo de película vieja: oscurece apenas y de a saltos */}
      <div className="film-flicker absolute inset-0 bg-black" />
    </div>
  );
}
