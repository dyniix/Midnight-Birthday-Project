let cached: boolean | null = null

/**
 * True on phones / coarse-pointer devices (and narrow phone-sized viewports).
 * Used to trade invisible GPU work (real-time backdrop blur, full-res WebGL,
 * always-on canvases) for cheaper equivalents without changing the art direction.
 */
export function isPhoneDevice(): boolean {
  if (cached !== null) return cached
  if (typeof window === 'undefined') return false
  cached =
    window.matchMedia('(pointer: coarse)').matches || window.matchMedia('(max-width: 767px)').matches
  return cached
}
