import type { ReactNode } from 'react'

interface ChapterHeadProps {
  index: string
  title: string
  sub?: string
  /** compact = smaller title, tighter gap (chapters with 3D action in the middle) */
  compact?: boolean
  className?: string
}

/** Top-centred chapter title block that sits below the fixed TopBar. */
export function ChapterHead({ index, title, sub, compact = false, className = '' }: ChapterHeadProps) {
  return (
    <header className={`chapter-head flex w-full max-w-2xl flex-col items-center px-6 text-center ${className}`}>
      <span className="chip chip-plain">
        <span>Chapter</span>
        <span className="font-bold text-gold">{index}</span>
      </span>
      <h2
        className={`mt-2 text-balance font-display italic leading-tight text-gradient title-glow ${
          compact ? 'text-[1.7rem] sm:text-[2.35rem]' : 'text-[1.95rem] sm:text-[2.85rem]'
        }`}
      >
        {title}
      </h2>
      {sub && (
        <p
          className={`mt-1.5 max-w-md text-balance leading-relaxed text-cream/70 ${
            compact ? 'hidden text-[0.82rem] sm:block' : 'text-[0.86rem] sm:text-[0.94rem]'
          }`}
        >
          {sub}
        </p>
      )}
    </header>
  )
}

/** Decorative script word with a soft gradient. */
export function Script({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <span className={`font-script text-gradient title-glow ${className}`}>{children}</span>
}
