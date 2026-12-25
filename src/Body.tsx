import { muscles, type Exercise } from "./types";
const shapes = [
  "M25 30Q36 25 43 29V43L29 45Z",
  "M28 46L42 45V63L34 68Z",
  "M15 39Q14 24 31 26L26 38Z",
  "M16 41L25 39L23 54L14 56Z",
  "M13 41L16 40L12 56L9 55Z",
  "M26 81L43 82L40 110L30 110Z",
  "M24 83L29 111L25 109L21 89Z",
  "M28 68L43 65V79H25Z",
  "M30 114H40L37 139H32Z",
  "M36 47H43V63H36Z",
  "M10 58L21 56L11 80H5Z",
  "M32 25L40 18L44 25Z",
];
export function Body({ counts }: { counts: Record<string, number> }) {
  const max = Math.max(1, ...Object.values(counts));
  return (
    <svg viewBox="0 0 90 145" aria-label="Muscle map" role="img">
      <circle cx="45" cy="10" r="9" fill="var(--head)" />
      {[0, 1].map((side) => (
        <g key={side} transform={side ? "translate(90 0) scale(-1 1)" : ""}>
          {shapes.map((path, i) => (
            <path
              key={i}
              d={path}
              fill={counts[muscles[i]] ? "var(--blue)" : "var(--muscle)"}
              opacity={
                counts[muscles[i]]
                  ? 0.45 + (0.55 * counts[muscles[i]]) / max
                  : 1
              }
            />
          ))}
        </g>
      ))}
    </svg>
  );
}
export function Diagram({ e }: { e: Exercise }) {
  return <Body counts={{ [e.muscle]: 1 }} />;
}
