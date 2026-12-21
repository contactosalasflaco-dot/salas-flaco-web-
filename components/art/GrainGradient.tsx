/**
 * Fondo base del sitio: rojo circo con manchas grandes de pintura
 * (public/fondo.webp, se estira), viñeta en los bordes y un parpadeo
 * muy leve (film-flicker en globals.css).
 * Sin grano: el usuario pidió sacarlo (dic 2026). Si se quiere volver,
 * el azulejo de grano horneado está en public/grain.webp.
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
