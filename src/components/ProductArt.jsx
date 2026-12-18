import { useId } from 'react'

const ICONS = {
  jar: (<><rect x="62" y="44" width="76" height="24" rx="6" /><path d="M66 68 H134 V160 Q134 172 122 172 H78 Q66 172 66 160 Z" /><rect x="76" y="94" width="48" height="36" rx="6" fill="#fff" fillOpacity=".85" /></>),
  dish: (<><path d="M40 70 Q100 190 160 70 Z" /><path d="M100 118 V160 M70 172 H130" fill="none" /></>),
  coaster: (<><circle cx="100" cy="100" r="62" /><circle cx="100" cy="100" r="38" fill="none" /></>),
  tee: (<path d="M55 55 L85 40 C92 56 108 56 115 40 L145 55 L168 92 L142 104 L142 166 L58 166 L58 104 L32 92 Z" />),
  cap: (<><path d="M40 120 Q44 60 100 58 Q156 60 160 120 Z" /><path d="M150 120 H188 Q188 134 170 134 H150 Z" /></>),
  shoe: (<><path d="M30 120 L30 84 Q62 90 82 64 L96 76 Q116 94 152 100 Q178 106 178 134 L30 134 Z" /><rect x="26" y="134" width="156" height="16" rx="6" /></>),
  slide: (<><path d="M34 122 Q40 82 100 82 Q162 82 168 122 V140 H34 Z" /><path d="M60 100 Q100 70 140 100" fill="none" /></>),
  rock: (<path d="M44 130 L62 84 L100 60 L146 80 L160 126 L124 156 L72 154 Z" />),
  pouch: (<><path d="M56 44 H144 L150 62 L144 168 H56 L50 62 Z" /><circle cx="100" cy="112" r="22" fill="none" /></>),
  can: (<><rect x="64" y="48" width="72" height="124" rx="12" /><path d="M64 78 H136 M64 142 H136" fill="none" /></>),
  clock: (<><circle cx="100" cy="100" r="64" /><path d="M100 100 V62 M100 100 L128 114" fill="none" /></>),
  planter: (<><path d="M56 100 H144 L132 168 H68 Z" /><path d="M100 100 C100 70 80 60 70 54 M100 100 C100 70 120 60 132 54" fill="none" /></>),
  book: (<><path d="M48 44 H152 V166 H48 Z" /><path d="M66 44 V166" fill="none" /></>),
  stickers: (<path d="M100 36 L116 78 L162 80 L126 108 L140 152 L100 126 L60 152 L74 108 L38 80 L84 78 Z" />),
  candle: (<><rect x="70" y="84" width="60" height="88" rx="8" /><path d="M100 40 Q114 58 100 68 Q86 58 100 40 Z" /></>),
  tote: (<><path d="M54 80 H146 L154 170 H46 Z" /><path d="M76 80 V62 Q76 44 100 44 Q124 44 124 62 V80" fill="none" /></>),
}

function hash(s) {
  let h = 7
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return h
}

/** Original poster-style art generated from the product data: no image files to load or break. */
export default function ProductArt({ product, view = 'front' }) {
  const uid = useId().replace(/:/g, '')
  const [bg, accent, item] = product.art
  const h = hash(product.id)
  const detail = view === 'detail'
  const px = detail ? 200 - (36 + (h % 4) * 38) : 36 + (h % 4) * 38
  const py = 30 + ((h >> 3) % 3) * 30
  const r = 30 + (h % 3) * 8
  const tilt = -25 + (h % 5) * 12
  const stars = Array.from({ length: 14 }, (_, i) => ({ x: ((h * (i + 3) * 37) % 196) + 2, y: ((h * (i + 5) * 53) % 190) + 2, s: (i % 3) + 1, o: 0.35 + (i % 4) * 0.15 }))
  const icon = ICONS[product.icon] || ICONS.rock
  return (
    <svg viewBox="0 0 200 200" role="img" aria-label={detail ? `${product.name}, close-up view` : `${product.brand} ${product.name}`} preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={`${uid}bg`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={bg} />
          <stop offset="1" stopColor={bg} stopOpacity=".55" />
        </linearGradient>
        <linearGradient id={`${uid}night`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0a0918" stopOpacity=".05" />
          <stop offset="1" stopColor="#0a0918" stopOpacity=".72" />
        </linearGradient>
        <radialGradient id={`${uid}planet`} cx=".32" cy=".3" r=".85">
          <stop offset="0" stopColor="#fff" stopOpacity=".75" />
          <stop offset=".35" stopColor={accent} />
          <stop offset="1" stopColor={accent} stopOpacity=".55" />
        </radialGradient>
        <radialGradient id={`${uid}glow`} cx=".5" cy=".55" r=".5">
          <stop offset="0" stopColor={item} stopOpacity=".4" />
          <stop offset="1" stopColor={item} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="200" height="200" fill={`url(#${uid}bg)`} />
      <rect width="200" height="200" fill={`url(#${uid}night)`} />
      {stars.map((s, i) => (<circle key={i} cx={s.x} cy={s.y} r={s.s * 0.6} fill="#fff" opacity={s.o} />))}
      <circle cx={px} cy={py} r={r} fill={`url(#${uid}planet)`} />
      <ellipse cx={px} cy={py} rx={r + 24} ry="8" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="2.5" transform={`rotate(${tilt} ${px} ${py})`} />
      <circle cx="100" cy="112" r="82" fill={`url(#${uid}glow)`} />
      {!detail && <ellipse cx="100" cy="178" rx="52" ry="7" fill="#000" opacity=".4" />}
      <g transform={detail ? 'translate(100 100) scale(1.45) translate(-100 -108)' : undefined} fill={item} stroke="#0a0918" strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round">{icon}</g>
      {detail && (
        <text x="100" y="190" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9" fontWeight="700" fill="#fff" opacity=".9">
          {`${product.variants.label}: ${product.variants.options.slice(0, 4).join(" · ")}`.slice(0, 38)}
        </text>
      )}
    </svg>
  )
}
