import { useId } from 'react'

/** Original glowing sky-lantern illustration. */
export function LanternSvg({ className = '' }: { className?: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  const body =
    'M60 16 C 80 16 92 28 95 48 C 97 66 99 94 102 118 C 102.8 126 94 131 84 133 H36 C26 131 17.2 126 18 118 C21 94 23 66 25 48 C28 28 40 16 60 16 Z'
  return (
    <svg viewBox="0 0 120 170" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}p`} x1="0.1" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor="#ffe8b4" />
          <stop offset="0.38" stopColor="#ffbe68" />
          <stop offset="0.78" stopColor="#f0784a" />
          <stop offset="1" stopColor="#b8303f" />
        </linearGradient>
        <radialGradient id={`${id}c`} cx="50%" cy="80%" r="58%">
          <stop offset="0" stopColor="#fffbe2" />
          <stop offset="0.35" stopColor="#ffe27e" stopOpacity="0.95" />
          <stop offset="0.75" stopColor="#ff9c3e" stopOpacity="0.35" />
          <stop offset="1" stopColor="#ff9c3e" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}fl`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fffbe6" />
          <stop offset="0.6" stopColor="#ffd65a" />
          <stop offset="1" stopColor="#ff8a2e" />
        </linearGradient>
        <linearGradient id={`${id}m`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffe4a8" />
          <stop offset="0.5" stopColor="#ffd688" />
          <stop offset="1" stopColor="#d06a44" />
        </linearGradient>
        <clipPath id={`${id}k`}>
          <path d={body} />
        </clipPath>
      </defs>

      {/* soft outer aura */}
      <circle cx="60" cy="92" r="66" fill={`url(#${id}c)`} opacity="0.5" />

      <path d={body} fill={`url(#${id}p)`} />
      <g clipPath={`url(#${id}k)`}>
        {/* hot glowing core near the opening */}
        <circle cx="60" cy="116" r="58" fill={`url(#${id}c)`} />
        {/* paper ribs */}
        <path d="M36 18 C 33 58 29 98 26 132" fill="none" stroke="#8a2a2c" strokeWidth="1.3" opacity="0.32" />
        <path d="M84 18 C 87 58 91 98 94 132" fill="none" stroke="#8a2a2c" strokeWidth="1.3" opacity="0.32" />
        <path d="M60 17 V 133" fill="none" stroke="#8a2a2c" strokeWidth="1" opacity="0.16" />
        {/* soft highlight */}
        <path d="M42 30 C 37 56 34 78 32 100" fill="none" stroke="#fff6d8" strokeWidth="3" strokeLinecap="round" opacity="0.38" />
        {/* flame */}
        <ellipse cx="60" cy="116" rx="17" ry="7" fill="#ffe27a" opacity="0.55" />
        <path
          d="M60 94 C 68 104 73 114 67 124 C 64.5 128 57 128.5 54 124.5 C 48 117 52 105 60 94 Z"
          fill={`url(#${id}fl)`}
        />
      </g>

      {/* top rim */}
      <ellipse cx="60" cy="17" rx="20" ry="4.6" fill={`url(#${id}m)`} />
      <ellipse cx="60" cy="17.6" rx="13" ry="2.6" fill="#fff3c9" opacity="0.45" />
      {/* bottom opening */}
      <ellipse cx="60" cy="132" rx="42.5" ry="7.4" fill="#7c1f2b" />
      <ellipse cx="60" cy="131.4" rx="34" ry="4.6" fill="#ffd469" opacity="0.9" />
      <ellipse cx="60" cy="131.4" rx="20" ry="2.6" fill="#fff8d6" />
    </svg>
  )
}

/** Tiny lantern used as an icon inside buttons & modals. */
export function LanternMini({ className = '' }: { className?: string }) {
  return <LanternSvg className={className} />
}
