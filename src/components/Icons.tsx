import type { ReactNode, SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement>

function Stroke({ children, className = 'h-4 w-4', ...rest }: IconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...rest}
    >
      {children}
    </svg>
  )
}

function Fill({ children, className = 'h-4 w-4', ...rest }: IconProps & { children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className} {...rest}>
      {children}
    </svg>
  )
}

export const ArrowRight = (p: IconProps) => (
  <Stroke {...p}>
    <path d="M5 12h14" />
    <path d="m13 6 6 6-6 6" />
  </Stroke>
)

export const ArrowLeft = (p: IconProps) => (
  <Stroke {...p}>
    <path d="M19 12H5" />
    <path d="m11 6-6 6 6 6" />
  </Stroke>
)

export const Close = (p: IconProps) => (
  <Stroke {...p}>
    <path d="M6 6l12 12" />
    <path d="M18 6 6 18" />
  </Stroke>
)

export const Heart = (p: IconProps) => (
  <Fill {...p}>
    <path d="M12 20.6C8.9 18.3 3.6 14.5 3.6 9.8A4.9 4.9 0 0 1 12 6.5a4.9 4.9 0 0 1 8.4 3.3c0 4.7-5.3 8.5-8.4 10.8Z" />
  </Fill>
)

export const Sparkle = (p: IconProps) => (
  <Fill {...p}>
    <path d="M12 2.4c.65 5.1 3.2 7.7 8.1 8.4-4.9.7-7.45 3.3-8.1 8.4-.65-5.1-3.2-7.7-8.1-8.4 4.9-.7 7.45-3.3 8.1-8.4Zm6.6 14.2c.25 1.95 1.2 2.95 3.1 3.2-1.9.25-2.85 1.25-3.1 3.2-.25-1.95-1.2-2.95-3.1-3.2 1.9-.25 2.85-1.25 3.1-3.2Z" />
  </Fill>
)

export const VolumeOn = (p: IconProps) => (
  <Stroke {...p}>
    <path d="M4 9.5v5h3.3l4.7 4v-13l-4.7 4H4Z" />
    <path d="M15.4 9.2a4.1 4.1 0 0 1 0 5.6" />
    <path d="M18 6.6a7.8 7.8 0 0 1 0 10.8" />
  </Stroke>
)

export const VolumeOff = (p: IconProps) => (
  <Stroke {...p}>
    <path d="M4 9.5v5h3.3l4.7 4v-13l-4.7 4H4Z" />
    <path d="m16 9.5 4.5 5" />
    <path d="m20.5 9.5-4.5 5" />
  </Stroke>
)

export const Mic = (p: IconProps) => (
  <Stroke {...p}>
    <rect x="9" y="3" width="6" height="10.5" rx="3" />
    <path d="M5.2 11.2a6.8 6.8 0 0 0 13.6 0" />
    <path d="M12 18v3" />
    <path d="M8.6 21h6.8" />
  </Stroke>
)

export const Wind = (p: IconProps) => (
  <Stroke {...p}>
    <path d="M3 8.2h9.6a2.4 2.4 0 1 0-2.3-3.1" />
    <path d="M3 12.2h14a2.6 2.6 0 1 1-2.5 3.3" />
    <path d="M3 16.2h7a2.2 2.2 0 1 1-2.1 2.8" />
  </Stroke>
)

export const Replay = (p: IconProps) => (
  <Stroke {...p}>
    <path d="M4 4.5v5h5" />
    <path d="M4.7 9.4A8.6 8.6 0 1 1 3.8 13" />
  </Stroke>
)

export const Play = (p: IconProps) => (
  <Fill {...p}>
    <path d="M8 5.2v13.6a1 1 0 0 0 1.52.85l11-6.8a1 1 0 0 0 0-1.7l-11-6.8A1 1 0 0 0 8 5.2Z" />
  </Fill>
)

export const Pause = (p: IconProps) => (
  <Fill {...p}>
    <rect x="6" y="5" width="4.2" height="14" rx="1.4" />
    <rect x="13.8" y="5" width="4.2" height="14" rx="1.4" />
  </Fill>
)

export const Share = (p: IconProps) => (
  <Stroke {...p}>
    <path d="M12 15V4" />
    <path d="m8.2 7.8 3.8-3.8 3.8 3.8" />
    <path d="M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" />
  </Stroke>
)

export const Check = (p: IconProps) => (
  <Stroke {...p}>
    <path d="m5 12.5 4.5 4.5L19 7" />
  </Stroke>
)

export const Info = (p: IconProps) => (
  <Stroke {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5.2" />
    <path d="M12 7.6h.01" />
  </Stroke>
)
