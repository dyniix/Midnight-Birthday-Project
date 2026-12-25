import { useId } from 'react'
import type { PolaroidArt as ArtKind } from '../config'

interface ArtProps {
  accent: string
}

function usePrefix() {
  return useId().replace(/[^a-zA-Z0-9]/g, '')
}

function Svg({ children }: { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 400 500"
      preserveAspectRatio="xMidYMid slice"
      className="block h-full w-full"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

/* ── 1. Moon — the first hello ─────────────────────────────────────── */

function MoonArt({ accent }: ArtProps) {
  const p = usePrefix()
  return (
    <Svg>
      <defs>
        <linearGradient id={`${p}bg`} x1="0" y1="0" x2="0.5" y2="1">
          <stop offset="0" stopColor="#0d0a24" />
          <stop offset="0.45" stopColor="#2a1a4e" />
          <stop offset="0.8" stopColor="#5b3268" />
          <stop offset="1" stopColor="#8a4a6a" />
        </linearGradient>
        <radialGradient id={`${p}glow`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#fff1d6" stopOpacity="0.65" />
          <stop offset="0.5" stopColor="#ffd9a0" stopOpacity="0.22" />
          <stop offset="1" stopColor="#ffd9a0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${p}moon`} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor="#fff8ea" />
          <stop offset="1" stopColor="#f2c891" />
        </linearGradient>
        <mask id={`${p}mask`}>
          <rect width="400" height="500" fill="black" />
          <circle cx="262" cy="176" r="86" fill="white" />
          <circle cx="228" cy="156" r="75" fill="black" />
        </mask>
      </defs>

      <rect width="400" height="500" fill={`url(#${p}bg)`} />

      {(
        [
          [40, 62, 2.2],
          [92, 112, 1.4],
          [150, 42, 2],
          [332, 72, 2.4],
          [362, 152, 1.4],
          [300, 262, 1.6],
          [58, 192, 1.3],
          [118, 232, 1.8],
          [30, 302, 1.4],
          [352, 316, 1.6],
          [250, 88, 1.2],
        ] as Array<[number, number, number]>
      ).map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill="#fff3dd" opacity={0.75} />
      ))}
      <path d="M62 148l3 8 8 3-8 3-3 8-3-8-8-3 8-3Z" fill="#ffe9c9" opacity="0.9" />
      <path d="M334 100l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" fill="#ffe9c9" opacity="0.8" />
      <path d="M70 34 L138 64" stroke="#fff3dd" strokeWidth="2" strokeLinecap="round" opacity="0.55" />

      <circle cx="262" cy="176" r="176" fill={`url(#${p}glow)`} />
      <rect width="400" height="500" fill={`url(#${p}moon)`} mask={`url(#${p}mask)`} />

      {/* tiny star-heart between us */}
      <g transform="translate(128 128) rotate(10)" fill="none" stroke={accent} strokeWidth="1.4" opacity="0.75">
        <path d="M0 6 C -4 -2 -14 0 -14 8 C -14 14 -6 20 0 25 C 6 20 14 14 14 8 C 14 0 4 -2 0 6Z" />
      </g>

      {/* hills */}
      <path d="M0 382 C 80 342 150 372 220 392 C 290 412 340 392 400 372 L400 500 L0 500Z" fill="#1a1038" />
      <path d="M0 430 C 100 402 190 446 300 436 C 340 432 372 420 400 412 L400 500 L0 500Z" fill="#0f0922" />

      {/* two silhouettes on the hill */}
      <g fill="#0a0618">
        <circle cx="170" cy="372" r="12" />
        <path d="M150 424 C150 400 160 388 170 388 C180 388 190 400 190 424Z" />
        <circle cx="206" cy="378" r="11" />
        <path d="M188 426 C188 404 197 394 206 394 C218 394 226 406 224 426Z" />
      </g>
      <path d="M188 406 C 194 402 200 402 204 406" stroke="#0a0618" strokeWidth="5" strokeLinecap="round" fill="none" />

      {/* little heart floating above them */}
      <g transform="translate(226 352) rotate(8)" fill={accent}>
        <path d="M0 4 C -3 -3 -11 -1 -11 6 C -11 11 -5 16 0 21 C 5 16 11 11 11 6 C 11 -1 3 -3 0 4Z" />
      </g>
    </Svg>
  )
}

/* ── 2. Cups — late night talks ────────────────────────────────────── */

function CupsArt({ accent }: ArtProps) {
  const p = usePrefix()
  return (
    <Svg>
      <defs>
        <linearGradient id={`${p}bg`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1e0f2e" />
          <stop offset="0.55" stopColor="#43203c" />
          <stop offset="1" stopColor="#7c3e45" />
        </linearGradient>
        <linearGradient id={`${p}cupA`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff6ea" />
          <stop offset="1" stopColor="#ffd3de" />
        </linearGradient>
        <linearGradient id={`${p}cupB`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff1dd" />
          <stop offset="1" stopColor="#ffd9a8" />
        </linearGradient>
        <radialGradient id={`${p}bulb`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#fff3cf" />
          <stop offset="0.45" stopColor="#ffcf7a" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffcf7a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${p}coffee`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7a4329" />
          <stop offset="1" stopColor="#3a1c14" />
        </linearGradient>
      </defs>

      <rect width="400" height="500" fill={`url(#${p}bg)`} />

      {/* string lights */}
      <path d="M-10 52 C 90 110 190 104 260 74 C 320 48 370 52 410 68" fill="none" stroke="#25122e" strokeWidth="2.5" />
      {(
        [
          [58, 88, 9],
          [124, 102, 10],
          [192, 96, 8.5],
          [258, 76, 9.5],
          [322, 58, 8],
          [372, 58, 8.5],
        ] as Array<[number, number, number]>
      ).map(([x, y, r], i) => (
        <g key={i}>
          <circle cx={x} cy={y + 10} r={r * 3.4} fill={`url(#${p}bulb)`} />
          <path d={`M${x - 4} ${y + 2} h8 v5 h-8Z`} fill="#3a2233" />
          <circle cx={x} cy={y + 13} r={r} fill={i % 2 === 0 ? '#ffe2a8' : '#ffc2d6'} />
        </g>
      ))}

      {/* table */}
      <rect x="0" y="386" width="400" height="114" fill="#1b0d22" />
      <path d="M0 386 H400" stroke="#ffb88a" strokeWidth="1.5" opacity="0.3" />

      {/* saucers */}
      <ellipse cx="128" cy="392" rx="86" ry="17" fill="#2a1528" stroke="#f6c79a" strokeOpacity="0.35" strokeWidth="1.5" />
      <ellipse cx="272" cy="398" rx="86" ry="17" fill="#2a1528" stroke="#f6c79a" strokeOpacity="0.35" strokeWidth="1.5" />

      {/* left cup */}
      <ellipse cx="128" cy="300" rx="54" ry="11" fill="#fff6ea" />
      <ellipse cx="128" cy="300" rx="45" ry="8" fill={`url(#${p}coffee)`} />
      <path d="M74 298 C 76 352 94 380 128 380 C 162 380 180 352 182 298 C 166 310 90 310 74 298Z" fill={`url(#${p}cupA)`} />
      <path d="M182 314 h12 a24 24 0 0 1 0 48 h-16" fill="none" stroke="#ffe3ea" strokeWidth="10" strokeLinecap="round" />
      <path d="M128 380 C 132 384 140 386 144 386" stroke={accent} strokeWidth="6" strokeLinecap="round" />

      {/* right cup (slightly lower / closer) */}
      <ellipse cx="272" cy="308" rx="54" ry="11" fill="#fff6ea" />
      <ellipse cx="272" cy="308" rx="45" ry="8" fill={`url(#${p}coffee)`} />
      <path d="M218 306 C 220 360 238 388 272 388 C 306 388 324 360 326 306 C 310 318 234 318 218 306Z" fill={`url(#${p}cupB)`} />
      <path d="M218 322 h-12 a24 24 0 0 0 0 48 h16" fill="none" stroke="#ffe9cf" strokeWidth="10" strokeLinecap="round" />

      {/* steam */}
      <g fill="none" stroke="#fff3e4" strokeLinecap="round" opacity="0.75">
        <path d="M104 280 C 94 262 116 252 106 236 C 99 224 108 216 112 208" strokeWidth="3.5" />
        <path d="M132 274 C 124 254 146 244 136 226 C 130 214 138 204 144 196" strokeWidth="4" />
        <path d="M158 280 C 150 264 168 254 160 240" strokeWidth="3" />
        <path d="M248 288 C 240 270 260 260 252 244 C 246 232 254 224 260 216" strokeWidth="3.5" />
        <path d="M296 290 C 288 272 308 262 300 246 C 294 234 302 226 308 218" strokeWidth="4" />
      </g>

      {/* heart made of steam */}
      <g transform="translate(276 198)" fill={accent} opacity="0.92">
        <path d="M0 4 C -3 -3 -11 -1 -11 6 C -11 11 -5 16 0 21 C 5 16 11 11 11 6 C 11 -1 3 -3 0 4Z" />
      </g>

      {/* sparkles */}
      <g fill="#ffe9c9">
        <circle cx="42" cy="242" r="2" opacity="0.7" />
        <circle cx="356" cy="352" r="2.2" opacity="0.6" />
        <circle cx="70" cy="336" r="1.6" opacity="0.5" />
      </g>
    </Svg>
  )
}

/* ── 3. Ferris — little adventures ─────────────────────────────────── */

function FerrisArt({ accent }: ArtProps) {
  const p = usePrefix()
  const cx = 196
  const cy = 244
  const rim = 118
  const spokes = Array.from({ length: 12 }, (_, i) => (i / 12) * Math.PI * 2)
  const gondolaColors = [accent, '#ffd27a', '#c9b6ff', '#9fe3c1', '#ffe9c9', '#ff9a62']
  return (
    <Svg>
      <defs>
        <linearGradient id={`${p}sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#17123f" />
          <stop offset="0.38" stopColor="#43246a" />
          <stop offset="0.66" stopColor="#a34a73" />
          <stop offset="0.86" stopColor="#f09a6b" />
          <stop offset="1" stopColor="#ffd28c" />
        </linearGradient>
        <radialGradient id={`${p}sun`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#fff1cf" />
          <stop offset="0.5" stopColor="#ffd08a" />
          <stop offset="1" stopColor="#ffb07a" />
        </radialGradient>
        <radialGradient id={`${p}halo`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#ffd9a0" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffd9a0" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="400" height="500" fill={`url(#${p}sky)`} />

      {/* stars */}
      {(
        [
          [36, 44, 1.8],
          [88, 80, 1.3],
          [150, 36, 1.6],
          [322, 50, 2],
          [362, 106, 1.3],
          [58, 140, 1.4],
          [286, 20, 1.2],
        ] as Array<[number, number, number]>
      ).map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill="#fff3dd" opacity={0.8} />
      ))}

      {/* low sun */}
      <circle cx="322" cy="336" r="120" fill={`url(#${p}halo)`} />
      <circle cx="322" cy="336" r="40" fill={`url(#${p}sun)`} />

      {/* far fair tents */}
      <g opacity="0.85">
        <path d="M36 412 L66 356 L96 412Z" fill="#2c1648" />
        <path d="M66 356 L60 412 H72Z" fill="#ffcf8a" opacity="0.75" />
        <path d="M308 414 L334 370 L360 414Z" fill="#2c1648" />
        <path d="M334 370 L329 414 H339Z" fill={accent} opacity="0.8" />
      </g>

      {/* ferris wheel */}
      <g>
        {/* supports */}
        <path d={`M${cx} ${cy} L${cx - 62} 436`} stroke="#1f1036" strokeWidth="8" strokeLinecap="round" />
        <path d={`M${cx} ${cy} L${cx + 62} 436`} stroke="#1f1036" strokeWidth="8" strokeLinecap="round" />
        <path d={`M${cx - 86} 436 H${cx + 86}`} stroke="#1f1036" strokeWidth="10" strokeLinecap="round" />

        {/* rims */}
        <circle cx={cx} cy={cy} r={rim} fill="none" stroke="#1f1036" strokeWidth="7" />
        <circle cx={cx} cy={cy} r={rim - 16} fill="none" stroke="#3a1d54" strokeWidth="2.5" />
        {spokes.map((a, i) => (
          <line
            key={i}
            x1={cx}
            y1={cy}
            x2={cx + Math.cos(a) * (rim - 16)}
            y2={cy + Math.sin(a) * (rim - 16)}
            stroke="#2a1542"
            strokeWidth="3"
          />
        ))}
        <circle cx={cx} cy={cy} r="15" fill="#1f1036" stroke="#ffd9a0" strokeWidth="3" />
        <circle cx={cx} cy={cy} r="5" fill="#ffd9a0" />

        {/* gondolas */}
        {spokes.map((a, i) => {
          const gx = cx + Math.cos(a) * rim
          const gy = cy + Math.sin(a) * rim
          return (
            <g key={i}>
              <line x1={gx} y1={gy} x2={gx} y2={gy + 15} stroke="#1f1036" strokeWidth="2.5" />
              <rect x={gx - 11} y={gy + 14} width="22" height="17" rx="7" fill={gondolaColors[i % gondolaColors.length]} />
              <rect x={gx - 11} y={gy + 14} width="22" height="6" rx="3" fill="#1f1036" opacity="0.35" />
              <circle cx={gx} cy={gy + 23} r="11" fill={gondolaColors[i % gondolaColors.length]} opacity="0.22" />
            </g>
          )
        })}
      </g>

      {/* mid + front hills */}
      <path d="M0 424 C 90 396 170 420 250 432 C 310 440 360 428 400 414 L400 500 L0 500Z" fill="#22113a" />
      <path d="M0 456 C 110 432 220 464 320 456 C 350 454 380 446 400 440 L400 500 L0 500Z" fill="#120a24" />

      {/* tiny string of lights on the hill */}
      <path d="M28 458 C 70 448 108 452 140 462" fill="none" stroke="#ffd9a0" strokeWidth="1.5" opacity="0.5" />
      {[38, 66, 94, 122].map((x, i) => (
        <circle key={x} cx={x} cy={458 + Math.sin(i * 1.4) * 3} r="3" fill={i % 2 === 0 ? '#ffe2a8' : accent} />
      ))}
    </Svg>
  )
}

/* ── 4. Hearts — that endless laugh ────────────────────────────────── */

function HeartsArt({ accent }: ArtProps) {
  const p = usePrefix()
  const heart =
    'M0 -6 C -8 -22 -34 -18 -34 4 C -34 22 -14 36 0 48 C 14 36 34 22 34 4 C 34 -18 8 -22 0 -6Z'
  return (
    <Svg>
      <defs>
        <radialGradient id={`${p}bg`} cx="50%" cy="38%" r="85%">
          <stop offset="0" stopColor="#a13364" />
          <stop offset="0.45" stopColor="#5f1c44" />
          <stop offset="1" stopColor="#220a24" />
        </radialGradient>
        <linearGradient id={`${p}big`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffd0df" />
          <stop offset="0.45" stopColor={accent} />
          <stop offset="1" stopColor="#c93a74" />
        </linearGradient>
        <radialGradient id={`${p}blob`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#ff9dc2" stopOpacity="0.35" />
          <stop offset="1" stopColor="#ff9dc2" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="400" height="500" fill={`url(#${p}bg)`} />
      <circle cx="90" cy="110" r="150" fill={`url(#${p}blob)`} />
      <circle cx="330" cy="400" r="170" fill={`url(#${p}blob)`} />

      {/* floating smaller hearts */}
      <g opacity="0.9">
        <path d={heart} transform="translate(84 96) scale(0.72) rotate(-18)" fill="#ffc2d6" />
        <path d={heart} transform="translate(328 128) scale(0.56) rotate(22)" fill="#ffd9a0" />
        <path d={heart} transform="translate(62 300) scale(0.5) rotate(14)" fill="#c9b6ff" />
        <path d={heart} transform="translate(336 330) scale(0.78) rotate(-12)" fill="#ff8fb8" />
        <path d={heart} transform="translate(130 420) scale(0.42) rotate(8)" fill="#ffe9c9" />
        <path d={heart} transform="translate(292 430) scale(0.36) rotate(-20)" fill="#ffc2d6" />
      </g>

      {/* hero heart */}
      <g transform="translate(196 252) scale(2.05) rotate(-6)">
        <path d={heart} fill={`url(#${p}big)`} />
        <path d="M-18 -2 C -16 -10 -6 -11 -2 -6" fill="none" stroke="#fff6ea" strokeWidth="3.2" strokeLinecap="round" opacity="0.55" />
        <path d="M8 28 C 14 24 20 20 24 14" fill="none" stroke="#fff6ea" strokeWidth="2.2" strokeLinecap="round" opacity="0.3" />
      </g>

      {/* sparkles & dots */}
      {(
        [
          [56, 200, 2],
          [140, 140, 1.6],
          [352, 230, 2],
          [300, 76, 1.8],
          [96, 400, 1.6],
          [250, 110, 1.5],
          [366, 430, 2],
          [40, 60, 1.4],
        ] as Array<[number, number, number]>
      ).map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill="#fff6ea" opacity="0.75" />
      ))}
      <path d="M322 64l2 7 7 2-7 2-2 7-2-7-7-2 7-2Z" fill="#ffe9c9" opacity="0.9" />
      <path d="M68 356l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" fill="#ffe9c9" opacity="0.8" />
    </Svg>
  )
}

/* ── 5. Sunset — golden evenings ───────────────────────────────────── */

function SunsetArt({ accent }: ArtProps) {
  const p = usePrefix()
  return (
    <Svg>
      <defs>
        <linearGradient id={`${p}sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a1246" />
          <stop offset="0.32" stopColor="#6f2857" />
          <stop offset="0.58" stopColor="#c94f5e" />
          <stop offset="0.8" stopColor="#f5956a" />
          <stop offset="1" stopColor="#ffd28c" />
        </linearGradient>
        <radialGradient id={`${p}sun`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#fff6de" />
          <stop offset="0.55" stopColor="#ffe0a3" />
          <stop offset="1" stopColor="#ffb877" />
        </radialGradient>
        <radialGradient id={`${p}glow`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#ffe0a8" stopOpacity="0.7" />
          <stop offset="0.55" stopColor="#ffb07a" stopOpacity="0.25" />
          <stop offset="1" stopColor="#ffb07a" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="400" height="500" fill={`url(#${p}sky)`} />

      {(
        [
          [44, 50, 1.8],
          [120, 26, 1.4],
          [330, 44, 2],
          [370, 96, 1.3],
          [262, 32, 1.3],
        ] as Array<[number, number, number]>
      ).map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill="#fff3dd" opacity={0.7} />
      ))}

      {/* sun */}
      <circle cx="204" cy="300" r="176" fill={`url(#${p}glow)`} />
      <circle cx="204" cy="300" r="84" fill={`url(#${p}sun)`} />

      {/* cloud bands */}
      <g fill="#ffd9b0" opacity="0.35">
        <rect x="18" y="182" width="140" height="12" rx="6" />
        <rect x="64" y="206" width="88" height="9" rx="4.5" />
        <rect x="244" y="158" width="136" height="12" rx="6" />
        <rect x="286" y="184" width="84" height="9" rx="4.5" />
        <rect x="150" y="240" width="72" height="8" rx="4" opacity="0.7" />
      </g>
      <g fill="#ff9c88" opacity="0.35">
        <rect x="30" y="216" width="96" height="8" rx="4" />
        <rect x="230" y="222" width="120" height="9" rx="4.5" />
      </g>

      {/* birds */}
      <g fill="none" stroke="#3a1738" strokeWidth="2.6" strokeLinecap="round" opacity="0.8">
        <path d="M84 132 q 9 -10 18 0 q 9 -10 18 0" />
        <path d="M126 112 q 6 -7 12 0 q 6 -7 12 0" />
        <path d="M300 120 q 7 -8 14 0 q 7 -8 14 0" />
      </g>

      {/* hills */}
      <path d="M0 332 C 90 292 170 320 250 332 C 320 342 370 320 400 300 L400 500 L0 500Z" fill="#521a48" />
      <path d="M0 382 C 80 350 162 374 232 394 C 302 412 362 392 400 376 L400 500 L0 500Z" fill="#301138" />
      <path d="M0 442 C 110 408 250 450 400 414 L400 500 L0 500Z" fill="#160a22" />

      {/* lone tree */}
      <g fill="#160a22" stroke="#160a22" strokeLinecap="round">
        <rect x="330" y="330" width="9" height="110" rx="4" />
        <path d="M334 368 L306 344" strokeWidth="6" fill="none" />
        <path d="M335 356 L362 332" strokeWidth="6" fill="none" />
        <circle cx="324" cy="322" r="34" />
        <circle cx="356" cy="322" r="30" />
        <circle cx="340" cy="298" r="30" />
      </g>

      {/* two silhouettes watching the sun */}
      <g fill="#160a22">
        <circle cx="156" cy="386" r="12" />
        <path d="M134 444 C136 416 146 402 156 402 C167 402 177 416 178 444Z" />
        <circle cx="192" cy="392" r="11" />
        <path d="M172 446 C173 420 182 408 192 408 C203 408 211 422 212 446Z" />
      </g>
      <path d="M174 416 C 180 411 186 411 190 416" stroke="#160a22" strokeWidth="5" strokeLinecap="round" fill="none" />
      <g transform="translate(212 360) rotate(8)" fill={accent}>
        <path d="M0 4 C -3 -3 -11 -1 -11 6 C -11 11 -5 16 0 21 C 5 16 11 11 11 6 C 11 -1 3 -3 0 4Z" />
      </g>
    </Svg>
  )
}

/* ── 6. Stars — us, always ─────────────────────────────────────────── */

function StarsArt({ accent }: ArtProps) {
  const p = usePrefix()
  const nodes: Array<[number, number, number]> = [
    [200, 232, 5.5],
    [166, 190, 4],
    [126, 202, 5],
    [116, 250, 3.6],
    [150, 296, 4.6],
    [200, 340, 6],
    [250, 296, 4.6],
    [284, 250, 3.6],
    [274, 202, 5],
    [234, 190, 4],
  ]
  const scattered: Array<[number, number, number, number]> = [
    [40, 60, 1.8, 0.85],
    [92, 104, 1.3, 0.7],
    [150, 44, 1.6, 0.8],
    [250, 60, 1.4, 0.75],
    [330, 84, 2.1, 0.9],
    [364, 160, 1.4, 0.7],
    [56, 176, 1.6, 0.75],
    [340, 250, 1.5, 0.7],
    [36, 320, 1.8, 0.8],
    [82, 400, 1.4, 0.7],
    [320, 368, 1.8, 0.8],
    [364, 430, 1.3, 0.65],
    [140, 440, 1.5, 0.7],
    [240, 452, 1.9, 0.8],
    [190, 390, 1.2, 0.6],
    [300, 300, 1.2, 0.6],
    [110, 270, 1.2, 0.6],
  ]
  return (
    <Svg>
      <defs>
        <radialGradient id={`${p}bg`} cx="50%" cy="45%" r="80%">
          <stop offset="0" stopColor="#2a1760" />
          <stop offset="0.45" stopColor="#160d3a" />
          <stop offset="1" stopColor="#070413" />
        </radialGradient>
        <radialGradient id={`${p}galaxy`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#ffe1ee" stopOpacity="0.55" />
          <stop offset="0.35" stopColor={accent} stopOpacity="0.35" />
          <stop offset="0.7" stopColor="#7d6bff" stopOpacity="0.16" />
          <stop offset="1" stopColor="#7d6bff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${p}star`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#fff8e8" stopOpacity="0.95" />
          <stop offset="0.35" stopColor="#ffe9b8" stopOpacity="0.5" />
          <stop offset="1" stopColor="#ffe9b8" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="400" height="500" fill={`url(#${p}bg)`} />

      {/* galaxy swirl */}
      <g transform="rotate(-24 200 250)">
        <ellipse cx="200" cy="250" rx="260" ry="92" fill={`url(#${p}galaxy)`} />
        <ellipse cx="200" cy="250" rx="150" ry="40" fill="#fff" opacity="0.06" />
      </g>

      {scattered.map(([x, y, r, o], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill="#fff6ea" opacity={o} />
      ))}
      <path d="M58 70 L122 98" stroke="#fff3dd" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
      <path d="M318 388 l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" fill="#ffe9c9" opacity="0.85" />

      {/* heart constellation */}
      <polygon
        points={nodes.map(([x, y]) => `${x},${y}`).join(' ')}
        fill="none"
        stroke="#ffe9c9"
        strokeWidth="1.4"
        strokeLinejoin="round"
        opacity="0.45"
      />
      {nodes.map(([x, y, r], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={r * 3} fill={`url(#${p}star)`} />
          <circle cx={x} cy={y} r={r} fill="#fff8ea" />
        </g>
      ))}

      {/* soft heart glow in the centre */}
      <g transform="translate(200 262) scale(0.9)" opacity="0.35">
        <path
          d="M0 -6 C -8 -22 -34 -18 -34 4 C -34 22 -14 36 0 48 C 14 36 34 22 34 4 C 34 -18 8 -22 0 -6Z"
          fill={accent}
        />
      </g>
    </Svg>
  )
}

const ARTS: Record<ArtKind, (props: ArtProps) => React.ReactElement> = {
  moon: MoonArt,
  cups: CupsArt,
  ferris: FerrisArt,
  hearts: HeartsArt,
  sunset: SunsetArt,
  stars: StarsArt,
}

export function PolaroidArt({ art, accent }: { art: ArtKind; accent: string }) {
  const Art = ARTS[art] ?? MoonArt
  return <Art accent={accent} />
}
