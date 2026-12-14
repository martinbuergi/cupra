/** Original stylised side-view of a compact EV hatch (not a brand asset). */
export default function CarArt({ charging = false, climaOn = false }: { charging?: boolean; climaOn?: boolean }) {
  return (
    <svg viewBox="0 0 360 150" className="car-art" role="img" aria-label="Your vehicle">
      <defs>
        <linearGradient id="body" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#4b5260" />
          <stop offset="0.55" stopColor="#262b34" />
          <stop offset="1" stopColor="#14171d" />
        </linearGradient>
        <linearGradient id="glass" x1="0" x2="1">
          <stop offset="0" stopColor="#0c0e12" />
          <stop offset="1" stopColor="#2b3240" />
        </linearGradient>
        <radialGradient id="shadow">
          <stop offset="0" stopColor="#000" stopOpacity="0.7" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="180" cy="132" rx="160" ry="12" fill="url(#shadow)" />
      <path
        d="M22 104c0-14 8-22 26-25l52-8 40-30c10-7 20-10 34-10h64c18 0 30 6 42 16l26 22 24 4c14 2 22 10 22 22v14c0 4-3 7-7 7H30c-5 0-8-3-8-8v-4Z"
        fill="url(#body)"
        stroke="#5b6372"
        strokeWidth="1"
      />
      <path d="M112 72 146 46c8-6 16-8 28-8h28v34H112Z" fill="url(#glass)" />
      <path d="M210 38h28c14 0 24 5 34 14l20 20h-82V38Z" fill="url(#glass)" />
      <path d="M40 92h18" stroke={climaOn ? "#7fd1c7" : "#b2764d"} strokeWidth="3" strokeLinecap="round" />
      <path d="M318 92h12" stroke="#c0392b" strokeWidth="3" strokeLinecap="round" />
      <path d="M60 104h240" stroke="#b2764d" strokeWidth="1.5" opacity="0.8" />
      {[92, 268].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="118" r="22" fill="#0b0d10" />
          <circle cx={cx} cy="118" r="14" fill="#2a2f38" stroke="#b2764d" strokeWidth="1.5" />
          <circle cx={cx} cy="118" r="4" fill="#0b0d10" />
        </g>
      ))}
      {charging && (
        <g className="pulse">
          <path d="M300 80h18v-10" stroke="#7fd1c7" strokeWidth="2" fill="none" />
          <path d="m322 56-6 10h6l-4 8" stroke="#7fd1c7" strokeWidth="2" fill="none" strokeLinejoin="round" />
        </g>
      )}
    </svg>
  );
}
