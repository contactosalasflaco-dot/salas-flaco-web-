"use client";

import { useEffect, useRef, useState } from "react";

/**
 * El sol con cara del dibujo del circo (foto 8 de la galería) que
 * asoma desde abajo, detrás de "La Familia", cuando llegás al final
 * de la página. Después queda respirando apenas (sube y baja).
 */
export default function SunRise() {
  const ref = useRef<HTMLDivElement>(null);
  const [up, setUp] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setUp(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/sol.webp"
        alt=""
        width={610}
        height={575}
        loading="lazy"
        decoding="async"
        className={`sun-rise absolute bottom-0 right-0 h-auto w-[min(62vw,440px)] ${up ? "is-up" : ""}`}
      />
    </div>
  );
}
