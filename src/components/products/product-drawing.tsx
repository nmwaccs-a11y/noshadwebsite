/**
 * Technical line drawings of each product, in the spirit of a cable-reel
 * label or an engineering sheet. Lightweight SVG instead of photography.
 */
const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.4,
  vectorEffect: "non-scaling-stroke" as const,
};

const drawings: Record<string, React.JSX.Element> = {
  "copper-bus-bar": (
    <g {...stroke}>
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${i * 14} ${i * 26})`}>
          <path d="M40 70 L200 40 L230 52 L70 82 Z" />
          <path d="M70 82 L70 92 L230 62 L230 52" />
          {[0, 1, 2, 3].map((h) => (
            <ellipse key={h} cx={78 + h * 38} cy={67 - h * 7} rx="5" ry="2.6" />
          ))}
        </g>
      ))}
    </g>
  ),
  "enameled-copper-wire": (
    <g {...stroke}>
      <ellipse cx="140" cy="45" rx="80" ry="22" />
      <path d="M60 45 L60 145 M220 45 L220 145" />
      <ellipse cx="140" cy="145" rx="80" ry="22" />
      {Array.from({ length: 9 }, (_, i) => (
        <path key={i} d={`M72 ${62 + i * 9} Q140 ${82 + i * 9} 208 ${62 + i * 9}`} opacity={0.85} />
      ))}
      <ellipse cx="140" cy="45" rx="26" ry="7" />
    </g>
  ),
  "copper-strip": (
    <g {...stroke}>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <ellipse key={i} cx="120" cy="95" rx={20 + i * 13} ry={46 + i * 9} />
      ))}
      <path d="M185 70 L250 40 L250 70 L185 100" />
    </g>
  ),
  "copper-wire": (
    <g {...stroke}>
      {Array.from({ length: 12 }, (_, i) => (
        <ellipse
          key={i}
          cx={140 + Math.sin(i) * 3}
          cy={70 + i * 5}
          rx={92 + Math.cos(i * 1.3) * 4}
          ry="30"
        />
      ))}
      <path d="M232 90 Q260 110 250 150" />
    </g>
  ),
  "copper-ingot": (
    <g {...stroke}>
      {[
        [40, 120],
        [110, 120],
        [180, 120],
        [75, 92],
        [145, 92],
        [110, 64],
      ].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <path d="M0 22 L8 0 L58 0 L66 22 Z" />
          <path d="M8 0 L14 -8 L62 -8 L58 0 M62 -8 L70 14 L66 22" />
        </g>
      ))}
    </g>
  ),
  lab: (
    <g {...stroke}>
      <rect x="40" y="30" width="200" height="110" rx="8" />
      <path d="M50 110 L80 110 L95 60 L115 125 L135 45 L155 110 L230 110" />
      <path d="M40 150 L240 150 M90 140 L90 165 M190 140 L190 165" />
      <circle cx="215" cy="50" r="7" />
    </g>
  ),
  "copper-furnace": (
    <g {...stroke}>
      <path d="M70 60 L80 160 L200 160 L210 60" />
      <ellipse cx="140" cy="60" rx="70" ry="16" />
      <ellipse cx="140" cy="62" rx="56" ry="11" />
      <path d="M120 40 Q125 20 118 6 M140 38 Q150 18 142 0 M160 40 Q164 24 158 10" opacity={0.8} />
    </g>
  ),
};

export function ProductDrawing({ slug, className = "" }: { slug: string; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 280 190" className={className}>
      {drawings[slug] ?? drawings["copper-wire"]}
    </svg>
  );
}
