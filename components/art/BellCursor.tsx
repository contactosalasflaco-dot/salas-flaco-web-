"use client";

import { useEffect, useRef } from "react";
import { jingle } from "@/lib/jingle";

/**
 * Cursor con física (solo compu con mouse).
 *
 * La punta del hilo ES el cursor (ahí se hace click) y el cascabel
 * cuelga como un péndulo: tiene gravedad e inercia, así que si movés
 * el mouse en círculos el cascabel gira en círculos, si frenás de golpe
 * se sigue hamacando, y si el hilo queda flojo se curva.
 *
 * Física: integración de Verlet a paso fijo (120 Hz) con un hilo
 * inextensible (solo tira, no empuja). Sobre links y botones el
 * cascabel "suena" (rayitas) y al hacer click recibe un sacudón.
 *
 * Con "reducir movimiento" activado no se monta: queda el cursor
 * PNG estático definido en globals.css.
 */
const SCALE = 2; // tamaño del cascabel (1 = original, 2 = doble)
const ROPE = 26 * SCALE; // largo del hilo (px)
const GRAVITY = 2200 * SCALE; // px/s² (escala con el tamaño para que no se vuelva lento)
const DAMPING = 0.992; // pérdida de energía por paso (aire)
const STEP = 1 / 120;

export default function BellCursor() {
  const svgRef = useRef<SVGSVGElement>(null);
  const ropeOutRef = useRef<SVGPathElement>(null);
  const ropeInRef = useRef<SVGPathElement>(null);
  const tipRef = useRef<SVGCircleElement>(null);
  const bellRef = useRef<SVGGElement>(null);
  const ringRef = useRef<SVGGElement>(null);

  useEffect(() => {
    /* Sin chequear media queries de "puntero fino": algunas Macs/navegadores
       las reportan mal. Se activa recién cuando llega un evento de MOUSE
       real (en celulares nunca llega uno, así que ahí no aparece). */
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) return;

    const html = document.documentElement;
    const svg = svgRef.current!;
    let visible = false;

    // ancla (mouse) y cascabel (posición actual y anterior)
    const a = { x: -100, y: -100 };
    const p = { x: -100, y: -100 + ROPE };
    const pp = { x: p.x, y: p.y };

    const show = (v: boolean) => {
      visible = v;
      svg.style.opacity = v ? "1" : "0";
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (!visible) {
        // primera aparición: el cascabel arranca colgando quieto
        p.x = pp.x = e.clientX;
        p.y = pp.y = e.clientY + ROPE;
        html.classList.add("bell-cursor");
        show(true);
      }
      a.x = e.clientX;
      a.y = e.clientY;
      const t = e.target as Element | null;
      ringRef.current!.style.opacity = t?.closest("a, button, [role='button'], label[for], summary") ? "1" : "0";
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      jingle(1.5, 0.04); // tilín chiquito (si el sonido está prendido)
      // sacudón: empuja el cascabel de costado
      const dir = p.x >= a.x ? 1 : -1;
      pp.x = p.x - dir * 5 * SCALE;
      pp.y = p.y + 2 * SCALE;
    };

    const onLeave = () => show(false);

    let raf = 0;
    let last = performance.now();
    let acc = 0;

    const tick = (now: number) => {
      acc += Math.min((now - last) / 1000, 1 / 20);
      last = now;

      while (acc >= STEP) {
        acc -= STEP;
        // Verlet
        const vx = (p.x - pp.x) * DAMPING;
        const vy = (p.y - pp.y) * DAMPING;
        pp.x = p.x;
        pp.y = p.y;
        p.x += vx;
        p.y += vy + GRAVITY * STEP * STEP;

        // hilo inextensible: si se estira de más, lo devolvemos al largo
        const dx = p.x - a.x;
        const dy = p.y - a.y;
        const d = Math.hypot(dx, dy) || 0.0001;
        if (d > ROPE) {
          p.x = a.x + (dx / d) * ROPE;
          p.y = a.y + (dy / d) * ROPE;
        }
      }

      // dibujar
      const dx = p.x - a.x;
      const dy = p.y - a.y;
      const d = Math.hypot(dx, dy);
      const angle = (Math.atan2(-dx, dy) * 180) / Math.PI;
      // si el hilo queda flojo, se curva hacia abajo
      const sag = Math.max(0, ROPE - d) * 0.9;
      const cx = (a.x + p.x) / 2;
      const cy = (a.y + p.y) / 2 + sag;
      const path = `M${a.x} ${a.y} Q${cx} ${cy} ${p.x} ${p.y}`;
      ropeOutRef.current!.setAttribute("d", path);
      ropeInRef.current!.setAttribute("d", path);
      tipRef.current!.setAttribute("cx", String(a.x));
      tipRef.current!.setAttribute("cy", String(a.y));
      bellRef.current!.setAttribute("transform", `translate(${p.x} ${p.y}) rotate(${angle}) scale(${SCALE})`);

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      html.classList.remove("bell-cursor");
    };
  }, []);

  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999] h-full w-full overflow-visible"
      style={{ opacity: 0 }}
    >
      {/* hilo */}
      <path ref={ropeOutRef} fill="none" stroke="#1e1712" strokeWidth={4 * SCALE} strokeLinecap="round" />
      <path ref={ropeInRef} fill="none" stroke="#f2d9b8" strokeWidth={2 * SCALE} strokeLinecap="round" />

      {/* cascabel: el (0,0) es donde se ata el hilo; cuelga hacia +y */}
      <g ref={bellRef}>
        <ellipse cx="0" cy="2" rx="2.6" ry="2" fill="#fcd34d" stroke="#1e1712" strokeWidth="1.5" />
        <circle cx="0" cy="15.5" r="12" fill="#fcd34d" stroke="#1e1712" strokeWidth="2" />
        <path d="M-8 11.5 C -5 9, 3 8.5, 9 10.5" fill="none" stroke="#fde68a" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M-11.5 15 C -6 17.5, 6 17.5, 11.5 14.5" fill="none" stroke="#1e1712" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="1" cy="20.5" r="2.6" fill="#1e1712" />
        <path d="M1 21.5 C 0 24, -3 25.5, -6 26" fill="none" stroke="#1e1712" strokeWidth="1.8" strokeLinecap="round" />
        {/* rayitas de "sonido" sobre links */}
        <g ref={ringRef} style={{ opacity: 0, transition: "opacity 0.15s" }}>
          <path d="M-15 10 C -18 13, -18 18, -16 21" fill="none" stroke="#fff7d6" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M15 10 C 18 13, 18 18, 16 21" fill="none" stroke="#fff7d6" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      </g>

      {/* punta del hilo = punto exacto del click */}
      <circle ref={tipRef} r={2.4 * SCALE} fill="#f2d9b8" stroke="#1e1712" strokeWidth={1.5 * SCALE} />
    </svg>
  );
}
