"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { jingle, pop } from "@/lib/jingle";
import { BALLOON_COLORS, UNLOCK_AT, pickHp, riseSeconds, spawnEvery } from "@/components/game/difficulty";

/**
 * Globos rojos (como el de la foto 1 de la galería) que suben flotando
 * por la pantalla, de distintos tamaños y velocidades. Si tocás uno,
 * explota en papelitos (y suena "pop" si el sonido está prendido).
 *
 * Jueguito escondido: reventar un globo arranca el juego ahí mismo, sin
 * pantalla de inicio ni nada que tape la web. Aparece un contador (ese
 * globo ya cuenta 1) y los mismos globos empiezan a salir cada vez más
 * seguido, más rápido y de colores que piden más toques
 * (ver components/game/difficulty.ts). Perdés si se escapa uno por
 * arriba o si tocás fuera de un globo. El récord queda en el navegador.
 * Con "reducir movimiento" no aparecen globos.
 */
const IDLE_MAX = 4;
const PLAY_MAX = 60;
const CONFETTI = ["#d0161d", "#fcc419", "#f2d9b8", "#f4a6a0", "#ffffff"];
const REDS = ["#d0161d", "#c3121a", "#e0262b", "#b80f17"];
const RECORD_KEY = "salasflaco-globos-record";

type Balloon = { id: number; left: number; size: number; dur: number; sway: number; hp: number; red: string };
type Mode = "idle" | "playing" | "over";

let nextId = 1;
function makeBalloon(playingScore: number | null): Balloon {
  const playing = playingScore !== null;
  return {
    id: nextId++,
    left: 4 + Math.random() * 84,
    size: 0.7 + Math.random() * 0.6, // escala
    // segundos para cruzar la pantalla
    dur: playing ? riseSeconds(playingScore) * (0.85 + Math.random() * 0.3) : 13 + Math.random() * 9,
    sway: 2.8 + Math.random() * 1.8,
    hp: playing ? pickHp(playingScore) : 1,
    red: REDS[Math.floor(Math.random() * REDS.length)],
  };
}

function readRecord() {
  try {
    return Number(localStorage.getItem(RECORD_KEY)) || 0;
  } catch {
    return 0;
  }
}

export default function RedBalloon() {
  const [balloons, setBalloons] = useState<Balloon[]>([]);
  const [mode, setMode] = useState<Mode>("idle");
  const [score, setScore] = useState(0);
  const [record, setRecord] = useState(0);
  const [newRecord, setNewRecord] = useState(false);
  const [lostBy, setLostBy] = useState<"escaped" | "missed">("escaped");
  const [unlocked, setUnlocked] = useState<number | null>(null);
  const [enabled, setEnabled] = useState(false);
  const layerRef = useRef<HTMLDivElement>(null);
  const modeRef = useRef<Mode>("idle");
  const scoreRef = useRef(0);

  const setModeBoth = (m: Mode) => {
    modeRef.current = m;
    setMode(m);
  };

  /* arrancan un rato después de que se abre el telón */
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setRecord(readRecord());
    let timer: ReturnType<typeof setTimeout>;
    const begin = () => {
      timer = setTimeout(() => {
        setBalloons([makeBalloon(null), makeBalloon(null)]);
        setEnabled(true);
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

  /* aparición de globos: tranquila de fondo, y cada vez más rápida jugando */
  useEffect(() => {
    if (!enabled || mode === "over") return;
    let timer: ReturnType<typeof setTimeout>;
    const spawn = () => {
      const playing = modeRef.current === "playing";
      setBalloons((bs) => (bs.length < (playing ? PLAY_MAX : IDLE_MAX) ? [...bs, makeBalloon(playing ? scoreRef.current : null)] : bs));
      const wait = playing ? spawnEvery(scoreRef.current) * (0.75 + Math.random() * 0.5) * 1000 : 2500 + Math.random() * 3500;
      timer = setTimeout(spawn, wait);
    };
    timer = setTimeout(spawn, mode === "playing" ? 500 : 2500);
    return () => clearTimeout(timer);
  }, [enabled, mode]);

  const endGame = useCallback((why: "escaped" | "missed") => {
    if (modeRef.current !== "playing") return;
    setLostBy(why);
    setModeBoth("over");
    const best = readRecord();
    if (scoreRef.current > best) {
      try {
        localStorage.setItem(RECORD_KEY, String(scoreRef.current));
      } catch {}
      setRecord(scoreRef.current);
      setNewRecord(true);
    } else setNewRecord(false);
  }, []);

  /* jugando: un toque fuera de los globos (y fuera del contador) es un error */
  useEffect(() => {
    if (mode !== "playing") return;
    const onClick = (e: MouseEvent) => {
      const t = e.target as Element | null;
      if (t?.closest("[data-balloon], [data-game-ui]")) return;
      endGame("missed");
    };
    // el click llega recién después de soltar: scrollear con el dedo no cuenta
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [mode, endGame]);

  /* el aviso de "nuevo color" se va solo */
  useEffect(() => {
    if (unlocked === null) return;
    const t = setTimeout(() => setUnlocked(null), 2600);
    return () => clearTimeout(t);
  }, [unlocked]);

  const startGame = (fromScore: number) => {
    scoreRef.current = fromScore;
    setScore(fromScore);
    setUnlocked(null);
    setModeBoth("playing");
  };

  const remove = (id: number) => setBalloons((bs) => bs.filter((b) => b.id !== id));

  const confetti = (cx: number, cy: number) => {
    const layer = layerRef.current;
    if (!layer) return;
    for (let i = 0; i < 26; i++) {
      const s = document.createElement("span");
      const size = 6 + Math.random() * 8;
      s.className = "absolute block";
      s.style.cssText = `left:${cx}px;top:${cy}px;width:${size}px;height:${size * (0.4 + Math.random() * 0.6)}px;background:${CONFETTI[i % CONFETTI.length]};border:1px solid #1e1712;border-radius:${Math.random() < 0.4 ? "50%" : "2px"}`;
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

  const hit = (b: Balloon, e: React.MouseEvent<HTMLButtonElement>) => {
    // le faltan toques: cambia al color de los toques que quedan y se sacude
    if (b.hp > 1) {
      setBalloons((bs) => bs.map((x) => (x.id === b.id ? { ...x, hp: x.hp - 1 } : x)));
      e.currentTarget.firstElementChild?.animate(
        [{ rotate: "0deg" }, { rotate: "-12deg" }, { rotate: "10deg" }, { rotate: "-5deg" }, { rotate: "0deg" }],
        { duration: 260 },
      );
      jingle(1.3, 0.05);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    remove(b.id);
    pop();
    confetti(rect.left + rect.width / 2, rect.top + rect.height * 0.32); // centro del globo (sin el hilo)

    if (modeRef.current === "playing") {
      scoreRef.current++;
      setScore(scoreRef.current);
      const justUnlocked = UNLOCK_AT.indexOf(scoreRef.current);
      if (justUnlocked >= 2) setUnlocked(justUnlocked);
    } else if (modeRef.current === "idle") {
      startGame(1); // easter egg: este globo ya cuenta
    }
  };

  const fill = (b: Balloon) => (b.hp === 1 ? b.red : BALLOON_COLORS[b.hp]);
  const crayon = { fontFamily: "var(--font-crayon)" };

  return (
    <div ref={layerRef} className="pointer-events-none fixed inset-0 z-[70] overflow-hidden">
      {balloons.map((b) => (
        <div
          key={b.id}
          className="balloon-rise absolute bottom-0"
          style={{ left: `${b.left}vw`, animationDuration: `${b.dur}s` }}
          onAnimationEnd={(e) => {
            if (e.target !== e.currentTarget) return;
            remove(b.id);
            endGame("escaped"); // solo cuenta si se está jugando
          }}
        >
          <button
            type="button"
            data-balloon
            onClick={(e) => hit(b, e)}
            aria-label="Reventar el globo"
            className="balloon-sway pointer-events-auto block"
            style={{ width: `${Math.round(60 * b.size)}px`, animationDuration: `${b.sway}s` }}
          >
            <svg viewBox="0 0 70 130" className="block h-auto w-full overflow-visible" style={{ transformOrigin: "50% 60%" }}>
              {/* hilo */}
              <path d="M35 84 C 30 96, 42 104, 34 116 S 38 126, 33 132" fill="none" stroke="#f2d9b8" strokeWidth="2" strokeLinecap="round" />
              {/* globo */}
              <path
                d="M35 2 C 15 2, 3 20, 4 38 C 5 58, 22 74, 33 80 L 37 80 C 48 74, 66 58, 66 38 C 67 20, 55 2, 35 2 Z"
                fill={fill(b)}
                stroke="#1e1712"
                strokeWidth="2.6"
              />
              {/* nudito */}
              <path d="M30 86 L 35 79 L 40 86 Z" fill={b.hp === 1 ? "#a50f14" : fill(b)} stroke="#1e1712" strokeWidth="2" strokeLinejoin="round" />
              {/* brillos */}
              <path d="M18 18 C 13 25, 12 33, 14 40" fill="none" stroke="#ffffff" strokeOpacity="0.85" strokeWidth="4" strokeLinecap="round" />
              <circle cx="22" cy="12" r="2.4" fill="#ffffff" fillOpacity="0.85" />
            </svg>
          </button>
        </div>
      ))}

      {/* Contador: aparece al reventar el primer globo, sin tapar nada */}
      {mode !== "idle" && (
        <div className="absolute inset-x-0 top-3 flex flex-col items-center text-[var(--color-circus-yellow)] md:top-5" style={crayon}>
          <div className="text-5xl leading-none drop-shadow-[2px_2px_0_#1e1712] md:text-6xl" aria-live="polite">
            {score}
          </div>
          <div className="mt-1 text-[10px] md:text-xs">récord {record}</div>
        </div>
      )}

      {unlocked !== null && mode === "playing" && (
        <div className="absolute inset-x-0 top-24 text-center text-sm text-[var(--color-circus-yellow)] drop-shadow-[1px_1px_0_#1e1712] md:top-28 md:text-lg" style={crayon}>
          ¡Globo nuevo! <span style={{ color: BALLOON_COLORS[unlocked] }}>●</span> se revienta con {unlocked} toques
        </div>
      )}

      {/* Game over: una tarjetita, la web sigue igual atrás */}
      {mode === "over" && (
        <div
          data-game-ui
          className="pointer-events-auto absolute left-1/2 top-24 flex w-[min(88vw,340px)] -translate-x-1/2 flex-col items-center gap-2 rounded-2xl border-[3px] border-[#1e1712] bg-[var(--color-circus-yellow)] px-5 py-4 text-center text-[#1e1712] shadow-[4px_4px_0_#1e1712] md:top-28"
          style={crayon}
        >
          <div className="text-xl md:text-2xl">{lostBy === "missed" ? "¡Le erraste!" : "¡Se escapó un globo!"}</div>
          <div className="text-sm">
            {score} {score === 1 ? "globo" : "globos"} · {newRecord ? "¡nuevo récord!" : `récord ${record}`}
          </div>
          <div className="mt-1 flex items-center gap-4">
            <button
              type="button"
              onClick={() => {
                setBalloons([]);
                startGame(0);
              }}
              className="rounded-full border-2 border-[#1e1712] bg-white px-4 py-1.5 text-sm active:translate-y-px"
            >
              Reintentar
            </button>
            <button type="button" onClick={() => setModeBoth("idle")} aria-label="Cerrar" className="px-2 text-lg">
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
