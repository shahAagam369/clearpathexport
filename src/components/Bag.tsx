"use client";
import { useId } from "react";

type Props = {
  brand?: string;
  label?: string; // print colour
  size?: string; // e.g. "25 KG"
  variety?: string;
  logo?: string | null;
  kind?: "sack" | "pouch";
  className?: string;
};

/**
 * Realistic printed rice bag drawn in SVG:
 * woven polypropylene texture (fractal noise + weave pattern), cylinder lighting,
 * side gussets, stitched top hem, crimped bottom, and a print that sits *under*
 * the shading so the brand looks printed onto the bag.
 */
export function Bag({ brand = "YOUR BRAND", label = "#13284D", size = "25 KG", variety = "PREMIUM BASMATI RICE", logo, kind = "sack", className = "h-full w-full" }: Props) {
  const id = useId().replace(/:/g, "");
  const name = brand.trim().toUpperCase() || "YOUR BRAND";
  const fs = name.length > 14 ? 26 : name.length > 10 ? 32 : 40;
  if (kind === "pouch") return <Pouch id={id} name={name} label={label} size={size} variety={variety} logo={logo} className={className} />;

  // sack silhouette: slightly bulging body, pinched top, rounded bottom
  const body = "M58 70 C52 120 46 300 50 420 C52 452 66 470 96 474 L304 474 C334 470 348 452 350 420 C354 300 348 120 342 70 Z";
  return (
    <svg viewBox="0 0 400 520" className={className} role="img" aria-label={`${size} rice sack printed with ${name}`}>
      <defs>
        <filter id={`n${id}`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9 0.35" numOctaves="2" seed="4" result="t" />
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer><feFuncA type="table" tableValues="0 0.22" /></feComponentTransfer>
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
        <pattern id={`w${id}`} width="5" height="5" patternUnits="userSpaceOnUse">
          <rect width="5" height="5" fill="none" />
          <path d="M0 1.2h5M0 3.7h5" stroke="#000" strokeOpacity=".05" strokeWidth="1.1" />
          <path d="M1.2 0v5M3.7 0v5" stroke="#fff" strokeOpacity=".09" strokeWidth=".9" />
        </pattern>
        <linearGradient id={`cyl${id}`} x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity=".34" />
          <stop offset=".14" stopColor="#000" stopOpacity=".1" />
          <stop offset=".42" stopColor="#fff" stopOpacity=".2" />
          <stop offset=".58" stopColor="#fff" stopOpacity=".1" />
          <stop offset=".86" stopColor="#000" stopOpacity=".14" />
          <stop offset="1" stopColor="#000" stopOpacity=".38" />
        </linearGradient>
        <linearGradient id={`v${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity=".22" />
          <stop offset=".12" stopColor="#000" stopOpacity="0" />
          <stop offset=".85" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".28" />
        </linearGradient>
        <clipPath id={`c${id}`}><path d={body} /></clipPath>
        <radialGradient id={`sh${id}`} cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#0E1E3A" stopOpacity=".38" /><stop offset="1" stopColor="#0E1E3A" stopOpacity="0" /></radialGradient>
      </defs>

      <ellipse cx="200" cy="486" rx="172" ry="18" fill={`url(#sh${id})`} />

      <g clipPath={`url(#c${id})`}>
        {/* base fabric */}
        <rect x="40" y="40" width="320" height="450" fill="#F3EFE6" />
        {/* print */}
        <rect x="40" y="150" width="320" height="238" fill={label} />
        <rect x="40" y="150" width="320" height="6" fill="#C9A24A" />
        <rect x="40" y="382" width="320" height="6" fill="#C9A24A" />
        <g fill="#FAF6EC" fontFamily="Inter, Arial, sans-serif" textAnchor="middle">
          {logo ? (
            <image href={logo} x="150" y="168" width="100" height="56" preserveAspectRatio="xMidYMid meet" />
          ) : (
            <g transform="translate(200 196)" opacity=".95">
              <circle r="22" fill="none" stroke="#C9A24A" strokeWidth="2" />
              {[-1, 0, 1].map((k) => (<ellipse key={k} cx={k * 7} cy="0" rx="4" ry="12" transform={`rotate(${k * 18} ${k * 7} 0)`} fill="#C9A24A" />))}
            </g>
          )}
          <text x="200" y={262} fontSize={fs} fontWeight="800" letterSpacing="-0.5">{name}</text>
          <rect x="170" y="270" width="60" height="2.5" fill="#C9A24A" />
          <text x="200" y="292" fontSize="12" fontWeight="600" letterSpacing="3.2" fill="#E8D9B0">{variety}</text>
          <g transform="translate(0 0)" fill="#FAF6EC" opacity=".9">
            {Array.from({ length: 9 }).map((_, i) => (<ellipse key={i} cx={128 + i * 18} cy={322 + (i % 2) * 6} rx="3.2" ry="9" transform={`rotate(${(i * 23) % 50 - 25} ${128 + i * 18} ${322 + (i % 2) * 6})`} />))}
          </g>
          <text x="200" y="368" fontSize="11" fontWeight="600" letterSpacing="1.6" fill="#B9C3D6">PRODUCT OF INDIA · CROP 2025–26</text>
        </g>
        {/* net weight badge */}
        <g transform="translate(286 112)">
          <circle r="30" fill={label} />
          <circle r="25" fill="none" stroke="#C9A24A" strokeWidth="1.5" />
          <text y="-2" textAnchor="middle" fill="#FAF6EC" fontFamily="Inter, Arial, sans-serif" fontSize="15" fontWeight="800">{size.split(" ")[0]}</text>
          <text y="13" textAnchor="middle" fill="#E8D9B0" fontFamily="Inter, Arial, sans-serif" fontSize="8" fontWeight="700" letterSpacing="1.5">{size.split(" ")[1] ?? "KG"}</text>
        </g>
        <text x="200" y="430" textAnchor="middle" fill="#6B6455" fontFamily="Inter, Arial, sans-serif" fontSize="10" fontWeight="600" letterSpacing="1.4">PACKED FOR EXPORT · BATCH NO. ON SEAM</text>

        {/* fabric texture over print */}
        <rect x="40" y="40" width="320" height="450" fill={`url(#w${id})`} />
        <rect x="40" y="40" width="320" height="450" fill="#fff" filter={`url(#n${id})`} />
        {/* lighting */}
        <rect x="40" y="40" width="320" height="450" fill={`url(#cyl${id})`} />
        <rect x="40" y="40" width="320" height="450" fill={`url(#v${id})`} />
        {/* gusset folds and creases */}
        <path d="M74 80 C70 200 68 320 72 450" stroke="#000" strokeOpacity=".12" strokeWidth="10" fill="none" />
        <path d="M326 80 C330 200 332 320 328 450" stroke="#000" strokeOpacity=".12" strokeWidth="10" fill="none" />
        <path d="M120 470 C150 440 190 452 214 474 M240 474 C262 452 296 446 318 468" stroke="#000" strokeOpacity=".1" strokeWidth="3" fill="none" />
        <path d="M70 120 C130 132 180 128 240 118" stroke="#fff" strokeOpacity=".18" strokeWidth="4" fill="none" />
      </g>

      {/* stitched top hem */}
      <path d="M52 60 C120 48 280 48 348 60 L344 84 C280 74 120 74 56 84 Z" fill="#E7E1D3" />
      <path d="M52 60 C120 48 280 48 348 60 L344 84 C280 74 120 74 56 84 Z" fill={`url(#w${id})`} />
      <path d="M56 72 C120 62 280 62 344 72" stroke="#B5AA92" strokeWidth="1.6" strokeDasharray="5 4" fill="none" />
      <path d="M52 60 C120 48 280 48 348 60" stroke="#C9BFA6" strokeWidth="1.2" fill="none" />
      <path d="M58 70 C52 120 46 300 50 420 C52 452 66 470 96 474 L304 474 C334 470 348 452 350 420 C354 300 348 120 342 70" stroke="#000" strokeOpacity=".14" strokeWidth="1.2" fill="none" />
    </svg>
  );
}

function Pouch({ id, name, label, size, variety, logo, className }: { id: string; name: string; label: string; size: string; variety: string; logo?: string | null; className: string }) {
  const body = "M90 40 L310 40 L318 440 C318 462 300 474 280 474 L120 474 C100 474 82 462 82 440 Z";
  const fs = name.length > 12 ? 22 : 30;
  return (
    <svg viewBox="0 0 400 520" className={className} role="img" aria-label={`${size} stand-up rice pouch printed with ${name}`}>
      <defs>
        <linearGradient id={`pg${id}`} x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity=".32" />
          <stop offset=".2" stopColor="#fff" stopOpacity=".08" />
          <stop offset=".35" stopColor="#fff" stopOpacity=".38" />
          <stop offset=".45" stopColor="#fff" stopOpacity=".06" />
          <stop offset=".85" stopColor="#000" stopOpacity=".12" />
          <stop offset="1" stopColor="#000" stopOpacity=".36" />
        </linearGradient>
        <clipPath id={`pc${id}`}><path d={body} /></clipPath>
        <radialGradient id={`ps${id}`} cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#0E1E3A" stopOpacity=".36" /><stop offset="1" stopColor="#0E1E3A" stopOpacity="0" /></radialGradient>
      </defs>
      <ellipse cx="200" cy="482" rx="140" ry="14" fill={`url(#ps${id})`} />
      <g clipPath={`url(#pc${id})`}>
        <rect x="80" y="30" width="240" height="450" fill={label} />
        <rect x="80" y="30" width="240" height="60" fill="#000" opacity=".12" />
        <rect x="130" y="250" width="140" height="150" rx="14" fill="#FAF6EC" opacity=".12" />
        <g fill="#F1E7CF" opacity=".95">
          {Array.from({ length: 22 }).map((_, i) => (<ellipse key={i} cx={145 + (i % 6) * 22} cy={275 + Math.floor(i / 6) * 32} rx="4" ry="11" transform={`rotate(${(i * 37) % 70 - 35} ${145 + (i % 6) * 22} ${275 + Math.floor(i / 6) * 32})`} />))}
        </g>
        <g fill="#FAF6EC" fontFamily="Inter, Arial, sans-serif" textAnchor="middle">
          {logo && <image href={logo} x="160" y="108" width="80" height="46" preserveAspectRatio="xMidYMid meet" />}
          <text x="200" y="188" fontSize={fs} fontWeight="800">{name}</text>
          <text x="200" y="212" fontSize="10" fontWeight="600" letterSpacing="2.6" fill="#E8D9B0">{variety}</text>
          <text x="200" y="440" fontSize="15" fontWeight="800">{size}</text>
        </g>
        <rect x="80" y="30" width="240" height="450" fill={`url(#pg${id})`} />
      </g>
      <rect x="88" y="66" width="224" height="5" rx="2" fill="#000" opacity=".22" />
      <path d={body} fill="none" stroke="#000" strokeOpacity=".18" />
      <rect x="90" y="40" width="220" height="12" fill="#fff" opacity=".16" />
    </svg>
  );
}

/** Back of the sack: dummy lab-test table, cooking note, packer and marketer address, barcode. */
export function BagBack({ brand = "YOUR BRAND", label = "#13284D", size = "25 KG", className = "h-full w-full" }: { brand?: string; label?: string; size?: string; className?: string }) {
  const id = useId().replace(/:/g, "");
  const name = brand.trim().toUpperCase() || "YOUR BRAND";
  const body = "M58 70 C52 120 46 300 50 420 C52 452 66 470 96 474 L304 474 C334 470 348 452 350 420 C354 300 348 120 342 70 Z";
  const rows: [string, string][] = [
    ["Average grain length", "8.30 mm"],
    ["Moisture", "12.5% max"],
    ["Broken grains", "2% max"],
    ["Purity", "95% min"],
    ["Foreign matter", "Nil"],
    ["Vintage", "6–12 months"],
  ];
  const f = "Inter, Arial, sans-serif";
  return (
    <svg viewBox="0 0 400 520" className={className} role="img" aria-label={`Back of a ${size} rice sack with a lab test table and packer details`}>
      <defs>
        <pattern id={`bw${id}`} width="5" height="5" patternUnits="userSpaceOnUse">
          <path d="M0 1.2h5M0 3.7h5" stroke="#000" strokeOpacity=".05" strokeWidth="1.1" />
          <path d="M1.2 0v5M3.7 0v5" stroke="#fff" strokeOpacity=".09" strokeWidth=".9" />
        </pattern>
        <linearGradient id={`bc${id}`} x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity=".32" />
          <stop offset=".15" stopColor="#000" stopOpacity=".08" />
          <stop offset=".5" stopColor="#fff" stopOpacity=".14" />
          <stop offset=".85" stopColor="#000" stopOpacity=".12" />
          <stop offset="1" stopColor="#000" stopOpacity=".36" />
        </linearGradient>
        <clipPath id={`bcl${id}`}><path d={body} /></clipPath>
        <radialGradient id={`bs${id}`} cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#0E1E3A" stopOpacity=".38" /><stop offset="1" stopColor="#0E1E3A" stopOpacity="0" /></radialGradient>
      </defs>
      <ellipse cx="200" cy="486" rx="172" ry="18" fill={`url(#bs${id})`} />
      <g clipPath={`url(#bcl${id})`} fontFamily={f}>
        <rect x="40" y="40" width="320" height="450" fill="#F3EFE6" />
        <rect x="40" y="96" width="320" height="34" fill={label} />
        <text x="200" y="118" textAnchor="middle" fill="#FAF6EC" fontSize="13" fontWeight="800" letterSpacing="1.5">{name}</text>
        {/* lab table */}
        <text x="84" y="154" fill={label} fontSize="10" fontWeight="800" letterSpacing="1.6">LAB TEST REPORT · TYPICAL VALUES</text>
        <rect x="84" y="162" width="232" height={rows.length * 19 + 2} fill="#fff" stroke={label} strokeOpacity=".5" />
        {rows.map(([k, v], i) => (
          <g key={k}>
            {i > 0 && <line x1="84" x2="316" y1={163 + i * 19} y2={163 + i * 19} stroke={label} strokeOpacity=".2" />}
            <text x="92" y={176 + i * 19} fill="#2B3245" fontSize="10" fontWeight="500">{k}</text>
            <text x="308" y={176 + i * 19} textAnchor="end" fill="#0E1E3A" fontSize="10" fontWeight="700">{v}</text>
          </g>
        ))}
        <text x="84" y={186 + rows.length * 19} fill="#6B6455" fontSize="7.5" fontWeight="500">Sample values for preview. Each batch ships with its own lab report.</text>
        {/* cooking + details */}
        <text x="84" y="324" fill={label} fontSize="9.5" fontWeight="800" letterSpacing="1.4">COOKING</text>
        <text x="84" y="338" fill="#2B3245" fontSize="8.5">Rinse twice, soak 30 min.</text>
        <text x="84" y="350" fill="#2B3245" fontSize="8.5">1 cup rice : 2 cups water, 12 min.</text>
        <text x="84" y="374" fill={label} fontSize="9.5" fontWeight="800" letterSpacing="1.4">PACKED &amp; EXPORTED BY</text>
        <text x="84" y="388" fill="#2B3245" fontSize="8.5">Clearpath Export LLP, India · info@clearpathexport.com</text>
        <text x="84" y="406" fill={label} fontSize="9.5" fontWeight="800" letterSpacing="1.4">MARKETED BY</text>
        <text x="84" y="420" fill="#2B3245" fontSize="8.5">{name} · Importer address and licence no.</text>
        {/* barcode */}
        <g transform="translate(256 326)">
          <rect width="62" height="44" fill="#fff" />
          {Array.from({ length: 26 }).map((_, i) => (<rect key={i} x={5 + i * 2} y="5" width={i % 3 === 0 ? 1.6 : 0.8} height="28" fill="#111" />))}
          <text x="31" y="41" textAnchor="middle" fontSize="5.5" fill="#111">8 901234 567890</text>
        </g>
        <text x="200" y="446" textAnchor="middle" fill="#6B6455" fontSize="9" fontWeight="700" letterSpacing="1.4">NET WT {size} · PRODUCT OF INDIA</text>
        <rect x="40" y="40" width="320" height="450" fill={`url(#bw${id})`} />
        <rect x="40" y="40" width="320" height="450" fill={`url(#bc${id})`} />
        <path d="M74 80 C70 200 68 320 72 450" stroke="#000" strokeOpacity=".1" strokeWidth="10" fill="none" />
        <path d="M326 80 C330 200 332 320 328 450" stroke="#000" strokeOpacity=".1" strokeWidth="10" fill="none" />
      </g>
      <path d="M52 60 C120 48 280 48 348 60 L344 84 C280 74 120 74 56 84 Z" fill="#E7E1D3" />
      <path d="M56 72 C120 62 280 62 344 72" stroke="#B5AA92" strokeWidth="1.6" strokeDasharray="5 4" fill="none" />
      <path d={body} stroke="#000" strokeOpacity=".14" strokeWidth="1.2" fill="none" />
    </svg>
  );
}
