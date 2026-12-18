/** Drawn placeholders used until real photos are uploaded in the CMS. */

export function GrainArt({ tone = "#EADFC4", className = "" }: { tone?: string; className?: string }) {
  const grains = Array.from({ length: 34 }).map((_, i) => {
    const x = 18 + ((i * 53) % 360);
    const y = 18 + ((i * 37) % 220);
    const r = ((i * 47) % 120) - 60;
    return <ellipse key={i} cx={x} cy={y} rx="26" ry="6.5" transform={`rotate(${r} ${x} ${y})`} fill={tone} stroke="#CDBE98" strokeWidth="1" />;
  });
  return (
    <svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-label="Illustration of rice grains">
      <rect width="400" height="260" fill="#F2EBDA" />
      {grains}
    </svg>
  );
}

export function WarehouseArt({ className = "" }: { className?: string }) {
  const sacks = [];
  for (let row = 0; row < 5; row++)
    for (let col = 0; col < 9; col++) {
      const x = 120 + col * 110 + (row % 2) * 55;
      const y = 560 - row * 62;
      sacks.push(<rect key={`${row}-${col}`} x={x} y={y} width="104" height="58" rx="22" fill={row % 2 ? "#E9DFC8" : "#F1E8D4"} stroke="#CDBE98" />);
    }
  return (
    <svg viewBox="0 0 1400 800" preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-label="Illustration of a grain warehouse with stacked rice sacks">
      <rect width="1400" height="800" fill="#1B2F55" />
      <path d="M0 260 L700 60 L1400 260 V800 H0 Z" fill="#22396A" />
      {Array.from({ length: 12 }).map((_, i) => (<rect key={i} x={60 + i * 115} y="230" width="70" height="40" rx="4" fill="#2E4A80" opacity=".7" />))}
      <rect x="0" y="640" width="1400" height="160" fill="#14264A" />
      {sacks}
      <rect x="1080" y="300" width="250" height="340" fill="#0E1E3A" stroke="#33476F" strokeWidth="6" />
      <rect x="1100" y="320" width="210" height="300" fill="#22396A" />
    </svg>
  );
}

export function BagArt({ brand = "YOUR BRAND", label = "#0E1E3A", size = "5 KG", logo }: { brand?: string; label?: string; size?: string; logo?: string | null }) {
  return (
    <svg viewBox="0 0 300 380" className="h-full w-full" role="img" aria-label={`Rice bag with ${brand} label`}>
      <defs>
        <linearGradient id="sackg" x1="0" x2="1">
          <stop offset="0" stopColor="#E9DFC6" />
          <stop offset=".5" stopColor="#FBF7EE" />
          <stop offset="1" stopColor="#DED1B2" />
        </linearGradient>
      </defs>
      <path d="M50 40 Q150 10 250 40 L268 330 Q150 372 32 330 Z" fill="url(#sackg)" stroke="#D3C6A6" />
      <path d="M50 40 Q150 58 250 40" fill="none" stroke="#C9BA96" strokeWidth="2" strokeDasharray="6 5" />
      <rect x="66" y="96" width="168" height="186" rx="16" fill={label} />
      {logo ? <image href={logo} x="110" y="108" width="80" height="60" preserveAspectRatio="xMidYMid meet" /> : null}
      <text x="150" y={logo ? 196 : 164} textAnchor="middle" fill="#FAF6EC" fontFamily="Inter, sans-serif" fontSize={brand.length > 12 ? 19 : 25}>{brand}</text>
      <text x="150" y={logo ? 220 : 192} textAnchor="middle" fill="#DCE3EF" fontFamily="Inter, sans-serif" fontSize="10.5" letterSpacing="2">PREMIUM BASMATI RICE</text>
      <text x="150" y="258" textAnchor="middle" fill="#FAF6EC" fontFamily="Inter, sans-serif" fontSize="15" fontWeight="700">{size}</text>
    </svg>
  );
}
