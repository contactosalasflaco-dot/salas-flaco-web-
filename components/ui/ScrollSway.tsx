"use client";

import { useEffect, useRef } from "react";

/**
 * Hace que lo que cuelga adentro se meza al scrollear: escribe --sway
 * (grados) con un resorte amortiguado según la velocidad del scroll.
 * Los hijos con la clase `hang` lo usan (cada uno con su --k).
 */
export default function ScrollSway({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = ref.current!;
    let lastY = window.scrollY;
    let angle = 0,
      vel = 0,
      target = 0,
      raf = 0;

    const tick = () => {
      const y = window.scrollY;
      const dy = y - lastY;
      lastY = y;
      // al bajar, lo colgado "se queda atrás" y se inclina; tope de 7°
      target = Math.max(-7, Math.min(7, -dy * 0.35));
      // resorte: tira hacia el objetivo y pierde energía
      vel += (target - angle) * 0.06;
      vel *= 0.9;
      angle += vel;
      el.style.setProperty("--sway", angle.toFixed(3));
      const settled = Math.abs(angle) < 0.01 && Math.abs(vel) < 0.01 && dy === 0;
      raf = settled ? 0 : requestAnimationFrame(tick);
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
