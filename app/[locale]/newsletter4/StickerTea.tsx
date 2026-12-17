const GLASS =
  "M88,128C90,162 106,190 106,216C106,246 92,274 92,302H168C168,274 154,246 154,216C154,190 170,162 172,128Z";
// Dots round the saucer's front rim.
const RIM_DOTS = Array.from({length: 13}, (_, i) => {
  const angle = (i / 12) * Math.PI;

  return {x: 130 + Math.cos(angle) * 52, y: 314 + Math.sin(angle) * 10};
});

// A Turkish tea glass on a saucer, with steam, inside an oval. Outline only.
export default function StickerTea({className}: {className?: string}) {
  return (
    <svg
      className={className}
      viewBox="0 0 260 380"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        {/* A slightly shaky pen line */}
        <filter id="tea-pen" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.02"
            numOctaves="2"
            seed="4"
            result="noise"
          />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="3.5" />
        </filter>
      </defs>
      <ellipse cx="130" cy="190" rx="126" ry="184" fill="#fff" />
      <g
        filter="url(#tea-pen)"
        fill="none"
        stroke="#141414"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <ellipse cx="130" cy="190" rx="118" ry="176" strokeWidth="3.5" />
        {/* Steam: two dotted strands crossing, ending in two rings */}
        <g strokeWidth="4" strokeDasharray="0 10">
          <path d="M104,118C122,100 138,90 156,66" />
          <path d="M156,118C138,100 122,90 104,66" />
        </g>
        <g strokeWidth="3">
          <circle cx="104" cy="56" r="9" />
          <circle cx="156" cy="56" r="9" />
        </g>
        {/* Saucer and spoon */}
        <path d="M150,312L210,288" strokeWidth="3.5" />
        <ellipse
          cx="206"
          cy="290"
          rx="9"
          ry="5"
          transform="rotate(-24 206 290)"
          strokeWidth="3"
        />
        <ellipse cx="130" cy="308" rx="68" ry="16" strokeWidth="3.5" />
        {RIM_DOTS.map(({x, y}) => (
          <circle key={x} cx={x} cy={y} r="1.6" fill="#141414" stroke="none" />
        ))}
        {/* Glass: outline, the tea's surface, and a few strokes of shading */}
        <path d={GLASS} fill="#fff" strokeWidth="4" />
        <path
          d="M91,172C104,178 118,166 130,172C142,178 156,166 169,172"
          strokeWidth="3"
        />
        <path
          d="M104,196L108,290M116,200L118,292M142,200L142,292"
          strokeWidth="2"
        />
        <path d="M152,188C146,218 150,252 156,284" strokeWidth="3" />
      </g>
    </svg>
  );
}
