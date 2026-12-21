"use client";

import { useEffect, useState } from "react";
import { isSoundOn, jingle, onSoundChange, setSoundOn } from "@/lib/jingle";

/**
 * Botón para prender/apagar el sonido de los cascabeles.
 * Arranca apagado. Dibujado como crayón, abajo a la derecha.
 */
export default function SoundToggle() {
  const [on, setOn] = useState(false);

  useEffect(() => {
    setOn(isSoundOn());
    return onSoundChange(() => setOn(isSoundOn()));
  }, []);

  const toggle = () => {
    const next = !on;
    setSoundOn(next);
    if (next) jingle(1.1);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={on}
      aria-label={on ? "Apagar sonido de cascabeles" : "Prender sonido de cascabeles"}
      className="fixed bottom-4 right-4 z-[90] flex h-12 w-12 items-center justify-center rounded-full text-[var(--color-circus-yellow)] transition-transform hover:scale-110 focus-visible:outline-dashed focus-visible:outline-2 focus-visible:outline-offset-4 active:scale-95 md:bottom-6 md:right-6"
    >
      <svg viewBox="0 0 40 40" className="h-9 w-9" fill="none" style={{ filter: "url(#paint-wobble)" }}>
        {/* cascabel */}
        <circle cx="20" cy="22" r="10" stroke="currentColor" strokeWidth="2.6" />
        <path d="M11 21 C 15 23.5, 25 23.5, 29 21" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="20.5" cy="26.5" r="1.8" fill="currentColor" />
        <path d="M20 12 V 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
        {on ? (
          <>
            <path d="M6 15 C 4 19, 4 24, 6 28" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M34 15 C 36 19, 36 24, 34 28" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          </>
        ) : (
          <path d="M7 35 L 33 9" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
        )}
      </svg>
    </button>
  );
}
