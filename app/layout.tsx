import type { Metadata, Viewport } from "next";
import { Rock_Salt } from "next/font/google";
import "@/styles/globals.css";

/* Fuente estilo crayón para los titulares */
const crayon = Rock_Salt({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-crayon",
  display: "swap",
});
import SmoothScroll from "@/components/art/SmoothScroll";
import SceneGate from "@/components/art/SceneGate";
import BellCursor from "@/components/art/BellCursor";
import SoundToggle from "@/components/ui/SoundToggle";
import CartDrawer from "@/components/ui/CartDrawer";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} — Sitio oficial`,
    template: `%s — ${SITE.name}`,
  },
  description: SITE.description,
  keywords: [
    SITE.name,
    "música",
    "artista",
    "shows",
    "recitales",
    "entradas",
    "merch",
    "Buenos Aires",
    "Argentina",
  ],
  applicationName: SITE.name,
  authors: [{ name: SITE.name, url: SITE.url }],
  creator: SITE.name,
  formatDetection: { telephone: false },
  alternates: { canonical: "/" },
  openGraph: {
    title: `${SITE.name} — Sitio oficial`,
    description: SITE.description,
    url: SITE.url,
    siteName: SITE.name,
    locale: SITE.locale,
    type: "website",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: `${SITE.name}: personajes colgando de sogas sobre cascabeles dorados`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE.name} — Sitio oficial`,
    description: SITE.description,
    images: ["/og.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export const viewport: Viewport = {
  themeColor: "#850706",
};

/** JSON-LD del artista para buscadores. */
function ArtistJsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@type": "MusicGroup",
    name: SITE.name,
    url: SITE.url,
    description: SITE.description,
    image: `${SITE.url}/og.png`,
    logo: `${SITE.url}/icon-512.png`,
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className={`${crayon.variable} canvas-grain antialiased`}>
        <ArtistJsonLd />
        {/* Filtro global: ondulación de pintura para titulares (uso: filter: url(#paint-wobble)) */}
        <svg aria-hidden="true" className="absolute h-0 w-0">
          <defs>
            <filter id="paint-wobble">
              <feTurbulence type="fractalNoise" baseFrequency="0.012 0.05" numOctaves="2" seed="3" result="n" />
              <feDisplacementMap in="SourceGraphic" in2="n" scale="6" />
            </filter>
            {/* "Nombre vivo": 3 versiones del mismo temblor con distinta
                semilla; la animación .boil va saltando entre ellas como
                dibujo animado cuadro por cuadro */}
            {[3, 8, 15].map((seed, i) => (
              <filter key={seed} id={`boil-${i + 1}`}>
                <feTurbulence type="fractalNoise" baseFrequency="0.012 0.05" numOctaves="2" seed={seed} result="n" />
                <feDisplacementMap in="SourceGraphic" in2="n" scale="7" />
              </filter>
            ))}
          </defs>
        </svg>

        <SmoothScroll />
        <SceneGate />
        {/* Telón = cargador de página: no se abre hasta que carga todo (SceneGate) */}
        <div aria-hidden="true" className="scene-curtain">
          {/* Telón de circo: dos paños que se abren + bambalina arriba */}
          <div className="curtain-panel curtain-left">
            <span className="curtain-tassel" />
          </div>
          <div className="curtain-panel curtain-right">
            <span className="curtain-tassel" />
          </div>
          <div className="curtain-valance-trim" />
          <div className="curtain-valance" />
          <div className="scene-loader">
            <span className="boil text-3xl md:text-5xl" style={{ fontFamily: "var(--font-crayon)" }}>
              {SITE.name}
            </span>
            <div className="scene-loader-ring" />
            <span className="text-sm" style={{ fontFamily: "var(--font-crayon)" }}>
              cargando… <span id="scene-progress">0%</span>
            </span>
          </div>
        </div>
        <main>{children}</main>
        <CartDrawer />
        <SoundToggle />
        <BellCursor />
      </body>
    </html>
  );
}
