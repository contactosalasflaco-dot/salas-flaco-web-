/**
 * Fotos de la galería de la home (debajo de los personajes).
 *
 * Para agregar una foto: copiala a public/galeria/ y poné acá
 * su ruta en `src` (ej: "/galeria/niceto.jpg") y una descripción
 * corta en `alt` (la leen los lectores de pantalla y Google).
 * Si `src` queda vacío se muestra un recuadro vacío.
 */
export type GalleryItem = {
  src: string; // versión grande (1080x1350)
  small?: string; // versión liviana para celulares (540x675)
  alt: string;
};

/** Tamaño con que se muestra cada foto: el navegador elige la versión justa. */
export const GALLERY_SIZES = "(min-width: 1024px) 470px, 46vw";

/* Fotos en public/galeria/foto-N.webp (1080x1350) y foto-N-540.webp
   (para celu), optimizadas desde los originales "galeria N" de public/. */
export const GALLERY: GalleryItem[] = [
  { src: "/galeria/foto-1.webp", small: "/galeria/foto-1-540.webp", alt: "Chica con globo rojo y pantalón a rayas sentada en el piso" },
  { src: "/galeria/foto-2.webp", small: "/galeria/foto-2-540.webp", alt: "Retrato con campera de terciopelo bajando la escalera de una calesita" },
  { src: "/galeria/foto-3.webp", small: "/galeria/foto-3-540.webp", alt: "Ilustración de payasos sobre fondo de rombos blanco y negro" },
  { src: "/galeria/foto-4.webp", small: "/galeria/foto-4-540.webp", alt: "Tigre de calesita" },
  { src: "/galeria/foto-5.webp", small: "/galeria/foto-5-540.webp", alt: "Retrato con remera roja comiendo pizza en la calle" },
  { src: "/galeria/foto-6.webp", small: "/galeria/foto-6-540.webp", alt: "Show en vivo con el público iluminando con celulares" },
  { src: "/galeria/foto-7.webp", small: "/galeria/foto-7-540.webp", alt: "Ilustración de un arlequín subiendo una escalera de soga" },
  { src: "/galeria/foto-8.webp", small: "/galeria/foto-8-540.webp", alt: "Ilustración de un circo con carpas, sol y avión" },
  { src: "/galeria/foto-9.webp", small: "/galeria/foto-9-540.webp", alt: "Chica sobre los caballitos de una calesita" },
];
