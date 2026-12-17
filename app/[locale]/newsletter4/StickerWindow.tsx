// A window with curtains and flower pots, a dotted line dropping to a basket
// holding a magazine, bread and an apple: a tall strip. Outline only.
export default function StickerWindow({className}: {className?: string}) {
  return (
    <svg
      className={className}
      viewBox="0 0 160 440"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        {/* A slightly shaky pen line */}
        <filter id="window-pen" x="-5%" y="-5%" width="110%" height="110%">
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
      <rect x="4" y="4" width="152" height="432" rx="14" fill="#fff" />
      <g
        filter="url(#window-pen)"
        fill="none"
        stroke="#141414"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="12" y="12" width="136" height="416" rx="8" strokeWidth="3" />
        {/* Window with curtains */}
        <rect x="38" y="32" width="84" height="84" strokeWidth="3.5" />
        <path d="M80,32V116M38,74H122" strokeWidth="2" />
        <path
          d="M38,32H80C78,62 70,88 62,112H38Z"
          fill="#fff"
          strokeWidth="3"
        />
        <path
          d="M122,32H80C82,62 90,88 98,112H122Z"
          fill="#fff"
          strokeWidth="3"
        />
        <path
          d="M52,40C54,64 52,88 50,108M108,40C106,64 108,88 110,108"
          strokeWidth="2"
        />
        {/* Flower pots on the sill */}
        <path
          d="M18,112H36L33,134H21ZM124,112H142L139,134H127Z"
          strokeWidth="3"
        />
        <circle cx="27" cy="102" r="8" strokeWidth="3" />
        <circle cx="133" cy="102" r="8" strokeWidth="3" />
        {/* The dotted line down to the basket */}
        <path d="M80,140V290" strokeWidth="4" strokeDasharray="0 11" />
        {/* A magazine standing in the basket, behind the bread and apple */}
        <g transform="rotate(7 82 310)">
          <rect
            x="64"
            y="268"
            width="38"
            height="76"
            fill="#fff"
            strokeWidth="3"
          />
          <rect x="64" y="268" width="38" height="16" strokeWidth="2.5" />
          <path d="M71,276H95" strokeWidth="2.5" />
          <circle cx="83" cy="306" r="9" strokeWidth="2.5" />
          <path d="M71,326H95M71,333H88" strokeWidth="2.5" />
        </g>
        {/* Bread and apple in the basket */}
        <g transform="rotate(-14 52 322)">
          <rect
            x="39"
            y="290"
            width="26"
            height="58"
            rx="13"
            fill="#fff"
            strokeWidth="3"
          />
          <path
            d="M45,304L59,310M45,318L59,324M45,332L59,338"
            strokeWidth="2.5"
          />
        </g>
        <circle cx="108" cy="326" r="17" fill="#fff" strokeWidth="3" />
        <path d="M108,309C110,301 116,299 120,301" strokeWidth="3" />
        <path d="M100,320C101,316 104,314 107,314" strokeWidth="2.5" />
        {/* Basket: a woven grid */}
        <path d="M34,336H126L116,412H44Z" fill="none" strokeWidth="4" />
        <path
          d="M37,352H123M40,368H120M42,384H118M44,400H116M52,336L50,412M70,336L68,412M88,336L88,412M106,336L108,412"
          strokeWidth="2"
        />
      </g>
    </svg>
  );
}
