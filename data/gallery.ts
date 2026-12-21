/**
 * Fotos de la galería de la home (debajo de los personajes).
 *
 * Para agregar una foto: copiala a public/galeria/ y poné acá
 * su ruta en `src` (ej: "/galeria/niceto.jpg") y una descripción
 * corta en `alt` (la leen los lectores de pantalla y Google).
 * Si `src` queda vacío se muestra un recuadro vacío.
 */
export type GalleryItem = {
  src: string;
  alt: string;
};

/* Fotos en public/galeria/foto-N.webp (1080x1350, optimizadas desde
   los originales "galeria N" de public/). */
export const GALLERY: GalleryItem[] = [
  { src: "/galeria/foto-1.webp", alt: "Chica con globo rojo y pantalón a rayas sentada en el piso" },
  { src: "/galeria/foto-2.webp", alt: "Retrato con campera de terciopelo bajando la escalera de una calesita" },
  { src: "/galeria/foto-3.webp", alt: "Ilustración de payasos sobre fondo de rombos blanco y negro" },
  { src: "/galeria/foto-4.webp", alt: "Tigre de calesita" },
  { src: "/galeria/foto-5.webp", alt: "Retrato con remera roja comiendo pizza en la calle" },
  { src: "/galeria/foto-6.webp", alt: "Show en vivo con el público iluminando con celulares" },
  { src: "/galeria/foto-7.webp", alt: "Ilustración de un arlequín subiendo una escalera de soga" },
  { src: "/galeria/foto-8.webp", alt: "Ilustración de un circo con carpas, sol y avión" },
  { src: "/galeria/foto-9.webp", alt: "Chica sobre los caballitos de una calesita" },
];
