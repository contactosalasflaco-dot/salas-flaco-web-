"use client";

import { useEffect, useRef, useState } from "react";
import { pop } from "@/lib/jingle";

/**
 * Globos rojos (como el de la foto 1 de la galería) que suben flotando
 * por la pantalla, varios a la vez, de distintos tamaños y velocidades.
 * Si tocás uno, explota en papelitos (y suena "pop" si el sonido está
 * prendido). Con "reducir movimiento" no aparecen.
 */
const MAX_AT_ONCE = 4;
const COLORS = ["#d0161d", "#fcc419", "#f2d9b8", "#f4a6a0", "#ffffff"];
const REDS = ["#d0161d", "#c3121a", "#e0262b", "#b80f17"];

type Balloon = { id: number; left: number; size: number; dur: number; sway: number; color: string };

let nextId = 1;
function makeBalloon(): Balloon {
  return {
    id: nextId++,
    left: 4 + Math.random() * 84,
    size: 0.7 + Math.random() * 0.6, // escala
    dur: 13 + Math.random() * 9, // segundos para cruzar la pantalla
    sway: 2.8 + Math.random() * 1.8,
    color: REDS[Math.floor(Math.random() * REDS.length)],
  };
}

export default function RedBalloon() {
  const [balloons, setBalloons] = useState<Balloon[]>([]);
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer: ReturnType<typeof setTimeout>;
    const spawn = () => {
      setBalloons((bs) => (bs.length < MAX_AT_ONCE ? [...bs, makeBalloon()] : bs));
      timer = setTimeout(spawn, 2500 + Math.random() * 3500);
    };
    // arrancan un rato después de que se abre el telón
    const begin = () => {
      timer = setTimeout(() => {
        setBalloons([makeBalloon(), makeBalloon()]);
        timer = setTimeout(spawn, 2500);
      }, 3000);
    };
    const html = document.documentElement;
    let obs: MutationObserver | undefined;
    if (html.classList.contains("scene-ready")) begin();
    else {
      obs = new MutationObserver(() => {
        if (html.classList.contains("scene-ready")) {
          obs?.disconnect();
          begin();
        }
      });
      obs.observe(html, { attributes: true, attributeFilter: ["class"] });
    }
    return () => {
      obs?.disconnect();
      clearTimeout(timer);
    };
  }, []);

  const remove = (id: number) => setBalloons((bs) => bs.filter((b) => b.id !== id));

  const burst = (b: Balloon, e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height * 0.32; // centro del globo (sin el hilo)
    remove(b.id);
    pop();

    const layer = layerRef.current;
    if (!layer) return;
    for (let i = 0; i < 26; i++) {
      const s = document.createElement("span");
      const size = 6 + Math.random() * 8;
      s.className = "absolute block";
      s.style.cssText = `left:${cx}px;top:${cy}px;width:${size}px;height:${size * (0.4 + Math.random() * 0.6)}px;background:${COLORS[i % COLORS.length]};border:1px solid #1e1712;border-radius:${Math.random() < 0.4 ? "50%" : "2px"}`;
      layer.appendChild(s);
      const ang = Math.random() * Math.PI * 2;
      const dist = 50 + Math.random() * 90;
      const dx = Math.cos(ang) * dist;
      const dy = Math.sin(ang) * dist;
      const rot = (Math.random() - 0.5) * 720;
      s.animate(
        [
          { transform: "translate(-50%,-50%) rotate(0deg)", opacity: 1 },
          { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) rotate(${rot / 2}deg)`, opacity: 1, offset: 0.35 },
          { transform: `translate(calc(-50% + ${dx * 1.2}px), calc(-50% + ${dy + 160}px)) rotate(${rot}deg)`, opacity: 0 },
        ],
        { duration: 1300 + Math.random() * 500, easing: "cubic-bezier(0.2, 0.7, 0.4, 1)" },
      ).onfinish = () => s.remove();
    }
  };

  return (
    <div ref={layerRef} className="pointer-events-none fixed inset-0 z-[70] overflow-hidden">
      {balloons.map((b) => (
        <div
          key={b.id}
          className="balloon-rise absolute bottom-0"
          style={{ left: `${b.left}vw`, animationDuration: `${b.dur}s` }}
          onAnimationEnd={(e) => {
            if (e.target === e.currentTarget) remove(b.id);
          }}
        >
          <button
            type="button"
            onClick={(e) => burst(b, e)}
            aria-label="Reventar el globo"
            className="balloon-sway pointer-events-auto block"
            style={{ width: `${Math.round(60 * b.size)}px`, animationDuration: `${b.sway}s` }}
          >
            <svg viewBox="0 0 70 130" className="block h-auto w-full overflow-visible">
              {/* hilo */}
              <path d="M35 84 C 30 96, 42 104, 34 116 S 38 126, 33 132" fill="none" stroke="#f2d9b8" strokeWidth="2" strokeLinecap="round" />
              {/* globo */}
              <path
                d="M35 2 C 15 2, 3 20, 4 38 C 5 58, 22 74, 33 80 L 37 80 C 48 74, 66 58, 66 38 C 67 20, 55 2, 35 2 Z"
                fill={b.color}
                stroke="#1e1712"
                strokeWidth="2.6"
              />
              {/* nudito */}
              <path d="M30 86 L 35 79 L 40 86 Z" fill="#a50f14" stroke="#1e1712" strokeWidth="2" strokeLinejoin="round" />
              {/* brillos */}
              <path d="M18 18 C 13 25, 12 33, 14 40" fill="none" stroke="#ffffff" strokeOpacity="0.85" strokeWidth="4" strokeLinecap="round" />
              <circle cx="22" cy="12" r="2.4" fill="#ffffff" fillOpacity="0.85" />
            </svg>
          </button>
        </div>
      ))}
    </div>
  );
}
