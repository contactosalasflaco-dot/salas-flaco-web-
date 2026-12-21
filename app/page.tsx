import GrainGradient from "@/components/art/GrainGradient";
import Hero from "@/components/sections/Hero";
import Gallery from "@/components/sections/Gallery";
import Floaters from "@/components/art/Floaters";
import Footer from "@/components/sections/Footer";
import RedBalloon from "@/components/art/RedBalloon";

export default function HomePage() {
  return (
    <>
      {/* Base visual: gradiente cyan granulado. Sobre esto construimos. */}
      <GrainGradient />
      {/* Estrellitas, papelitos y florcitas cayendo en toda la página */}
      <Floaters />
      <Hero />
      {/* Solo aparece al scrollear: el inicio ocupa el 100% de la pantalla */}
      <Gallery />
      <Footer />
      <RedBalloon />
    </>
  );
}
