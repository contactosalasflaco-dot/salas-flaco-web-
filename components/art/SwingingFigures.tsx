"use client";

import { useRef } from "react";
import { jingle } from "@/lib/jingle";
import type { CSSProperties, PointerEvent as ReactPointerEvent } from "react";

/**
 * Los tres personajes colgados de sogas sobre cascabeles.
 * Cada uno se balancea como un péndulo real, pivotando desde
 * el punto donde la soga sale por arriba de la pantalla.
 *
 * Coordenadas en píxeles del lienzo original (1080x1920), donde
 * las tres capas (1.png, 2.png, 3.png) ya venían ubicadas.
 * Cada capa se recortó a su caja (public/columpio-N.webp).
 *
 * Física: el período de un péndulo crece con la raíz del largo
 * de la soga, así que el que cuelga más abajo va más lento.
 * La amplitud es mínima (≈1°) para que sea un vaivén sutil.
 *
 * Al pasar el mouse (o tocar en el celu) sobre un personaje, recibe
 * un "empujón": se balancea más fuerte hacia el lado contrario a
 * donde lo tocaste y se va frenando solo (oscilación amortiguada).
 */
const CANVAS_W = 1080;
const CANVAS_H = 1920;

const ALBUM_URL = "https://open.spotify.com/intl-es/album/5dZP5lZbXwI1zcbf7fQTPq";
const MERCH_URL = "https://lafamilia.ar/";
/* TODO: link del jueguito. Mientras esté vacío, el cartel se ve pero no es clickeable */
const JUEGUITO_URL = "https://elcircodemaximo.com/";

type Box = [x0: number, y0: number, x1: number, y1: number];

type Figure = {
  src: string;
  box: Box; // recorte dentro del lienzo
  pivotX: number; // x de la soga en el borde superior (lienzo)
  period: number; // segundos por ida y vuelta completa
  amplitude: number; // grados hacia cada lado
  delay: number; // desfase (negativo = arranca a mitad de camino)
  push: number; // grados del empujón al tocarlo
  pitch: number; // tono del cascabel al tocarlo (1 = normal)
  depth: number; // parallax con el mouse (px): más alto = más cerca
  hit: Box; // zona que reacciona al toque (lienzo)
  link?: {
    href: string;
    label: string;
    ariaLabel: string;
    labelAt: [x: number, y: number]; // centro del texto (lienzo)
    labelImg?: { src: string; width: string }; // texto dibujado a mano (imagen)
  };
};

const FIGURES: Figure[] = [
  {
    src: "/columpio-1.webp",
    box: [60, 0, 463, 975],
    pivotX: 245,
    period: 3.4,
    amplitude: 1.3,
    delay: -0.9,
    push: 4,
    pitch: 1.15,
    depth: 10,
    hit: [70, 120, 410, 960],
    link: {
      href: ALBUM_URL,
      label: "Escuchá el álbum",
      ariaLabel: "Escuchá el álbum en Spotify (se abre en otra pestaña)",
      labelAt: [245, 930],
      labelImg: { src: "/escucha-texto.webp", width: "36cqw" },
    },
  },
  {
    src: "/columpio-2.webp",
    box: [318, 0, 686, 1367],
    pivotX: 551,
    period: 4.3,
    amplitude: 0.9,
    delay: -2.6,
    push: 3,
    pitch: 1,
    depth: 16,
    hit: [400, 150, 680, 1500],
    link: {
      href: JUEGUITO_URL,
      label: "Jueguito",
      ariaLabel: "Jueguito (se abre en otra pestaña)",
      labelAt: [480, 1435],
      labelImg: { src: "/jueguito-texto.webp", width: "36cqw" },
    },
  },
  {
    src: "/columpio-3.webp",
    box: [636, 0, 1038, 1819],
    pivotX: 888,
    period: 4.7,
    amplitude: 0.75,
    delay: -1.4,
    push: 2.5,
    pitch: 0.88,
    depth: 24,
    hit: [650, 860, 1030, 1680],
    link: {
      href: MERCH_URL,
      label: "Merch",
      ariaLabel: "Merch — La Familia (se abre en otra pestaña)",
      labelAt: [850, 1650],
      labelImg: { src: "/merch-texto.webp", width: "38cqw" },
    },
  },
];

const pct = (v: number, total: number) => `${(v / total) * 100}%`;

/* Oscilación amortiguada: cada ida y vuelta pierde ~45% de amplitud */
const DAMPED = [0, 1, -0.62, 0.38, -0.22, 0.12, -0.05, 0];

function Swinger({ f }: { f: Figure }) {
  const nudgeRef = useRef<HTMLDivElement>(null);
  const running = useRef<Animation | null>(null);

  const push = (e: ReactPointerEvent<HTMLElement>, force: boolean) => {
    const el = nudgeRef.current;
    if (!el || !el.animate) return;
    /* Con mouse no re-empujamos mientras todavía se está hamacando */
    if (!force && running.current?.playState === "running") return;
    /* Tilín (solo si el sonido está prendido). Más arriba = cascabel más chico = más agudo */
    jingle(f.pitch);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    /* Empuja hacia el lado contrario al toque: tocado por la izquierda
       → la parte de abajo se va a la derecha (rotación negativa) */
    const rect = e.currentTarget.getBoundingClientRect();
    const fromLeft = e.clientX < rect.left + rect.width / 2;
    const amp = f.push * (fromLeft ? -1 : 1);

    running.current?.cancel();
    running.current = el.animate(
      DAMPED.map((k) => ({ transform: `rotate(${k * amp}deg)`, easing: "cubic-bezier(0.37, 0, 0.63, 1)" })),
      { duration: 2600 + f.period * 200, easing: "linear" },
    );
  };

  const [x0, y0, x1, y1] = f.box;
  const w = x1 - x0;
  const h = y1 - y0;
  const style = {
    left: pct(x0, CANVAS_W),
    top: pct(y0, CANVAS_H),
    width: pct(w, CANVAS_W),
    height: pct(h, CANVAS_H),
    "--pivot-x": pct(f.pivotX - x0, w),
    "--swing-amp": `${f.amplitude}deg`,
    "--swing-half": `${f.period / 2}s`,
    "--swing-delay": `${f.delay}s`,
    "--d": f.depth,
  } as CSSProperties;

  const hitStyle: CSSProperties = {
    left: pct(f.hit[0] - x0, w),
    top: pct(f.hit[1] - y0, h),
    width: pct(f.hit[2] - f.hit[0], w),
    height: pct(f.hit[3] - f.hit[1], h),
  };

  const handlers = {
    onPointerEnter: (e: ReactPointerEvent<HTMLElement>) => {
      if (e.pointerType === "mouse") push(e, false);
    },
    onPointerDown: (e: ReactPointerEvent<HTMLElement>) => push(e, e.pointerType !== "mouse"),
  };

  return (
    <div className="swing depth pointer-events-none absolute" style={style}>
      <div ref={nudgeRef} className="swing-nudge h-full w-full">
        <img
          src={f.src}
          alt=""
          aria-hidden="true"
          draggable={false}
          className="block h-full w-full"
        />

        {f.link ? (
          <a
            /* sin href (link pendiente) queda como cartel, no como link */
            href={f.link.href || undefined}
            /* links de afuera en pestaña nueva; el jueguito en la misma */
            target={f.link.href?.startsWith("http") ? "_blank" : undefined}
            rel={f.link.href?.startsWith("http") ? "noopener noreferrer" : undefined}
            aria-label={f.link.href ? f.link.ariaLabel : undefined}
            aria-hidden={f.link.href ? undefined : true}
            className="swing-link pointer-events-auto absolute rounded-[40%]"
            style={hitStyle}
            {...handlers}
          >
            {f.link.labelImg ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={f.link.labelImg.src}
                alt=""
                aria-hidden="true"
                draggable={false}
                className="swing-label absolute block h-auto max-w-none -translate-x-1/2 -translate-y-1/2"
                style={{
                  left: pct(f.link.labelAt[0] - f.hit[0], f.hit[2] - f.hit[0]),
                  top: pct(f.link.labelAt[1] - f.hit[1], f.hit[3] - f.hit[1]),
                  width: f.link.labelImg.width,
                }}
              />
            ) : (
              <span
                aria-hidden="true"
                className="swing-label absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap text-[var(--color-circus-yellow)]"
                style={{
                  left: pct(f.link.labelAt[0] - f.hit[0], f.hit[2] - f.hit[0]),
                  top: pct(f.link.labelAt[1] - f.hit[1], f.hit[3] - f.hit[1]),
                  fontFamily: "var(--font-crayon)",
                  fontSize: "6cqw",
                }}
              >
                {f.link.label}
              </span>
            )}
          </a>
        ) : (
          <div aria-hidden="true" className="pointer-events-auto absolute" style={hitStyle} {...handlers} />
        )}
      </div>
    </div>
  );
}

export default function SwingingFigures({ className = "" }: { className?: string }) {
  return (
    <div
      className={`swing-scene relative select-none ${className}`}
      style={{ aspectRatio: `${CANVAS_W} / ${CANVAS_H}`, containerType: "inline-size" }}
    >
      {FIGURES.map((f) => (
        <Swinger key={f.src} f={f} />
      ))}
    </div>
  );
}
