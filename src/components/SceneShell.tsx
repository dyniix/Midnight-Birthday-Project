import type { ReactNode } from 'react'
import { motion } from 'motion/react'

interface SceneShellProps {
  children: ReactNode
  /** allow the scene itself to receive pointer events (e.g. scrollable chapters) */
  interactive?: boolean
  scroll?: boolean
  className?: string
}

/** Shared enter/exit wrapper for every chapter. Sits above the 3D canvas (z-30). */
export function SceneShell({ children, interactive = false, scroll = false, className = '' }: SceneShellProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10, transition: { duration: 0.22, ease: 'easeIn' } }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={`absolute inset-0 z-30 ${interactive ? 'pointer-events-auto' : 'pointer-events-none'} ${
        scroll ? 'scene-scroll overflow-y-auto overflow-x-hidden no-scrollbar' : 'overflow-hidden'
      } ${className}`}
    >
      {children}
    </motion.section>
  )
}
