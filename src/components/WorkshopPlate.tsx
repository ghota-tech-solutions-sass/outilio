import Link from "next/link";

/** Original vector: a single static dial, no requests or animation. */
export default function WorkshopPlate() {
  return (
    <Link href="/outils/convertisseur-temps" className="workshop-plate">
      <span className="plate-caption">
        <i aria-hidden="true" /> À découvrir <span>Conversion / Temps</span>
      </span>
      <svg
        className="plate-drawing"
        viewBox="0 0 360 170"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <pattern id="plate-grid" width="17" height="17" patternUnits="userSpaceOnUse">
            <path d="M17 0H0V17" stroke="#688AA0" strokeWidth=".7" opacity=".42" />
          </pattern>
          <pattern
            id="plate-hatch"
            width="4"
            height="4"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(35)"
          >
            <path d="M0 0V4" stroke="#7296A4" strokeWidth="1.3" />
          </pattern>
        </defs>
        <rect width="360" height="170" fill="url(#plate-grid)" />
        <path
          d="M13 18h10m-5-5v10m318 121h10m-5-5v10M11 138h40m208-113h80"
          stroke="#aabdbd"
          strokeWidth="1"
        />
        <g transform="rotate(-12 155 94)">
          <path d="M110 35H81l-17 13m137 104h63" stroke="#ffd28c" strokeDasharray="3 4" />
          <path d="M145 33V17h20v16m-24-18h28v8h-28z" fill="#ffc168" stroke="#142f3c" strokeWidth="2" />
          <circle cx="158" cy="99" r="63" fill="url(#plate-hatch)" stroke="#d3e2dd" strokeWidth="1" />
          <circle cx="154" cy="94" r="62" fill="#f3c077" stroke="#102535" strokeWidth="2" />
          <circle cx="154" cy="94" r="55" fill="#f5f0d8" stroke="#173648" strokeWidth="2" />
          <path d="M154 94V42a52 52 0 0 1 43 23z" fill="#f58b52" />
          {Array.from({ length: 60 }, (_, i) => (
            <path
              key={i}
              d={i % 5 === 0 ? "M154 43v8" : "M154 44v3"}
              transform={`rotate(${i * 6} 154 94)`}
              stroke="#183848"
              strokeWidth={i % 5 === 0 ? 2 : 1}
            />
          ))}
          <circle cx="154" cy="94" r="35" stroke="#8d9f9e" strokeDasharray="2 5" />
          <path d="M154 94l28-28m-28 28-23-9" stroke="#143748" strokeWidth="5" strokeLinecap="round" />
          <path d="M148 106l22-46" stroke="#c04424" strokeWidth="2" />
          <circle cx="154" cy="94" r="5" fill="#173648" stroke="#ffe0a6" strokeWidth="2" />
        </g>
        <g stroke="#c1d5d4">
          <path d="M232 72h40l12-12h43" strokeDasharray="3 3" />
          <circle cx="232" cy="72" r="2" fill="#ffd28c" />
          <path d="M246 122h72m-72-4v8m72-8v8" />
        </g>
        <g fill="#e0e9e3" fontFamily="monospace" fontSize="9" letterSpacing="2">
          <text x="21" y="106">
            T.01
          </text>
          <text x="276" y="54">
            DURÉE
          </text>
          <text x="251" y="116">
            60 SEC
          </text>
        </g>
      </svg>
      <span className="plate-foot">
        <span>
          <span className="plate-small">Le convertisseur de temps</span>
          <strong>Un million de secondes ?</strong>
        </span>
        <span className="plate-arrow" aria-hidden="true">
          <svg
            width="16"
            height="16"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4.5 15.5l11-11m-9 0h9v9" />
          </svg>
        </span>
      </span>
    </Link>
  );
}
