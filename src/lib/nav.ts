import { PHASES, type Phase } from '../config'
import { useBirthday } from '../store'
import { audio } from './audio'

export function goToPhase(phase: Phase) {
  const s = useBirthday.getState()
  if (!s.started || s.phase === phase) return
  audio.whoosh()
  s.setPhase(phase)
}

export function nextPhase() {
  const s = useBirthday.getState()
  const i = PHASES.indexOf(s.phase)
  if (i < PHASES.length - 1) goToPhase(PHASES[i + 1])
}

export function prevPhase() {
  const s = useBirthday.getState()
  const i = PHASES.indexOf(s.phase)
  if (i > 0) goToPhase(PHASES[i - 1])
}
