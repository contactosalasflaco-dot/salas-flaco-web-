/**
 * Cosas flotando en el fondo de TODA la página (fijas a la pantalla,
 * siguen cayendo mientras scrolleás): estrellitas, papelitos y
 * la florcita de la ilustración, cayendo lento y meciéndose.
 * Lista fija (no aleatoria) para que el servidor y el navegador
 * dibujen exactamente lo mismo. Solo CSS (animaciones en globals.css).
 */
type Kind = "star" | "flower" | "confetti";

const ITEMS: { kind: Kind; left: number; size: number; dur: number; delay: number; color: string; spin: number }[] = [
  { kind: "flower", left: 6, size: 18, dur: 19, delay: -3, color: "#fcc419", spin: 1 },
  { kind: "confetti", left: 14, size: 10, dur: 14, delay: -9, color: "#f2d9b8", spin: -1 },
  { kind: "star", left: 23, size: 12, dur: 17, delay: -1, color: "#fcc419", spin: 1 },
  { kind: "confetti", left: 31, size: 8, dur: 12, delay: -6, color: "#f4a6a0", spin: 1 },
  { kind: "flower", left: 40, size: 14, dur: 22, delay: -14, color: "#f2d9b8", spin: -1 },
  { kind: "star", left: 48, size: 9, dur: 15, delay: -11, color: "#fff7d6", spin: -1 },
  { kind: "confetti", left: 57, size: 11, dur: 13, delay: -2, color: "#fcc419", spin: 1 },
  { kind: "star", left: 64, size: 14, dur: 20, delay: -16, color: "#fcc419", spin: 1 },
  { kind: "flower", left: 72, size: 16, dur: 18, delay: -7, color: "#fcc419", spin: -1 },
  { kind: "confetti", left: 80, size: 9, dur: 16, delay: -12, color: "#f2d9b8", spin: -1 },
  { kind: "star", left: 88, size: 11, dur: 14, delay: -4, color: "#fff7d6", spin: 1 },
  { kind: "confetti", left: 95, size: 10, dur: 21, delay: -18, color: "#f4a6a0", spin: 1 },
  { kind: "flower", left: 52, size: 12, dur: 24, delay: -20, color: "#f4a6a0", spin: 1 },
  { kind: "star", left: 3, size: 10, dur: 16, delay: -13, color: "#f2d9b8", spin: -1 },
];

function Shape({ kind, color }: { kind: Kind; color: string }) {
  if (kind === "star")
    return (
      <svg viewBox="0 0 20 20" className="h-full w-full">
        <path d="M10 1.5 L12.2 7.6 L18.5 8 L13.5 12 L15.2 18.3 L10 14.6 L4.8 18.3 L6.5 12 L1.5 8 L7.8 7.6 Z" fill={color} stroke="#1e1712" strokeWidth="1.2" strokeLinejoin="round" />
      </svg>
    );
  if (kind === "flower")
    return (
      <svg viewBox="0 0 20 20" className="h-full w-full">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((r) => (
          <ellipse key={r} cx="10" cy="4.2" rx="1.8" ry="3.6" fill={color} stroke="#1e1712" strokeWidth="0.9" transform={`rotate(${r} 10 10)`} />
        ))}
        <circle cx="10" cy="10" r="3" fill="#c8862a" stroke="#1e1712" strokeWidth="1" />
      </svg>
    );
  return (
    <svg viewBox="0 0 20 12" className="h-full w-full">
      <path d="M2 3 C 7 0, 13 6, 18 2 L 18 9 C 13 12, 7 6, 2 10 Z" fill={color} stroke="#1e1712" strokeWidth="1" />
    </svg>
  );
}

export default function Floaters() {
  return (
    <div aria-hidden="true" className="depth pointer-events-none fixed inset-x-0 top-0 z-0 h-[100lvh]" style={{ "--d": -14 } as React.CSSProperties}>
      {ITEMS.map((it, i) => (
        <span
          key={i}
          className="floater absolute top-0"
          style={
            {
              left: `${it.left}%`,
              width: it.size * 1.8,
              height: it.size * 1.8,
              "--dur": `${it.dur}s`,
              "--delay": `${it.delay}s`,
              "--spin": it.spin,
            } as React.CSSProperties
          }
        >
          <span className="floater-sway block h-full w-full opacity-85">
            <Shape kind={it.kind} color={it.color} />
          </span>
        </span>
      ))}
    </div>
  );
}
