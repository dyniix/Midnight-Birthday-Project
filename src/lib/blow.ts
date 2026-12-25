/** Shared, render-free blow power (0..1) read by the 3D candles every frame. */
export const blowState = { power: 0 }

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))

/** after the mic opens/resumes we only listen and learn the room for this long */
const SETTLE_MS = 800
/** continuous time clearly above the threshold before a blow counts */
const ONSET_MS = 300
/** continuous calm time before a detected blow is released */
const RELEASE_MS = 280

/**
 * Breath detector for real microphones.
 *
 * A blow into a mic is a sustained burst of broadband noise. Phones are messy:
 * right after the mic opens (or the audio context resumes) they often pop, ramp
 * their gain or hand us a stale buffer, and raw ambient noise varies wildly.
 * So we:
 *  1. Wait a short settle window (800ms) where nothing can trigger, and learn the
 *     room tone from the quietest 40% of that window (ignores startup pops).
 *  2. Only mark "blowing" once the signal stays clearly above the learned floor for
 *     300ms straight — taps, clicks, mic pops and speech syllables never get there.
 *  3. Once blowing, a lower hysteresis limit plus a 280ms release keeps short
 *     breath gaps from dropping it, while still ending quickly when the blow stops.
 */
export class BlowDetector {
  /** smoothed RMS level of the mic signal (for the on-screen meter) */
  level = 0
  /** slowly adapting ambient noise floor */
  floor = 0.006
  /** 0..1 value for the on-screen blow meter */
  meter = 0
  /** true while a sustained blow is detected */
  blowing = false

  private hotMs = 0
  private calmMs = 0
  private settleMs = SETTLE_MS
  private calib: number[] = []
  private hotPrev = false

  reset() {
    this.level = 0
    this.meter = 0
    this.settle()
  }

  /**
   * Ignore the signal for a short grace window and re-learn the ambient floor.
   * Called when the mic starts and every frame the audio context isn't running
   * (which also covers a later resume, where phones can pop again).
   */
  settle(ms = SETTLE_MS) {
    this.floor = 0.006
    this.blowing = false
    this.hotMs = 0
    this.calmMs = 0
    this.settleMs = ms
    this.calib = []
    this.hotPrev = false
  }

  /** Feed one time-domain frame (`AnalyserNode.getByteTimeDomainData`) and elapsed ms. */
  push(buf: ArrayLike<number>, dtMs: number) {
    const dt = clamp(dtMs, 4, 80)
    const len = Math.max(1, buf.length)
    let sum = 0
    for (let i = 0; i < len; i++) {
      const v = (buf[i] - 128) / 128
      sum += v * v
    }
    const rms = Math.sqrt(sum / len)

    // UI level: fast attack, smooth release (time-based so low FPS behaves the same)
    const levelA = rms > this.level ? 1 - Math.exp(-30 * dt * 0.001) : 1 - Math.exp(-8 * dt * 0.001)
    this.level += (rms - this.level) * levelA

    // Settle / calibration window: listen only, never trigger a blow here.
    if (this.settleMs > 0) {
      this.settleMs -= dt
      this.calib.push(rms)
      if (this.calib.length > 80) this.calib.shift()
      if (this.settleMs <= 0) {
        const sorted = this.calib.slice().sort((a, b) => a - b)
        // quietest 40% approximates true room tone even if a startup pop or an
        // eager early blow landed inside the window
        const keep = Math.max(1, Math.floor(sorted.length * 0.4))
        let quiet = 0
        for (let i = 0; i < keep; i++) quiet += sorted[i]
        this.floor = clamp(quiet / keep, 0.002, 0.03)
        this.calib = []
      }
      this.meter *= Math.exp(-5 * dt * 0.001)
      return
    }

    const threshold = this.threshold()
    // hysteresis relaxes towards the learned floor, never below a loud room's own level
    const hotLimit = this.blowing
      ? Math.max(threshold * 0.62, this.floor * 1.4 + 0.003)
      : threshold
    const hot = rms > hotLimit

    // Learn the room's ambient floor only on clearly non-blow frames: slow upward,
    // very slow downward so brief quiet gaps don't collapse it.
    if (rms < threshold * 0.9) {
      const a = rms > this.floor ? 0.05 : 0.002
      this.floor = clamp(this.floor + (rms - this.floor) * a, 0.002, 0.03)
    }

    if (hot) {
      // Count only time between consecutive hot frames: the first hot frame's dt
      // mostly happened before the sound started (matters at low FPS / big frame gaps,
      // where adding it let a short 150ms pop look like a 240ms blow).
      if (this.hotPrev) this.hotMs += dt
      this.hotPrev = true
      this.calmMs = 0
    } else {
      this.hotPrev = false
      // fast decay so chopped speech/taps can't accumulate toward a sustained blow
      this.hotMs = Math.max(0, this.hotMs - dt * 2)
      this.calmMs += dt
    }

    if (!this.blowing) {
      if (this.hotMs >= ONSET_MS) {
        this.blowing = true
        this.calmMs = 0
      }
    } else if (this.calmMs >= RELEASE_MS) {
      this.blowing = false
      this.hotMs = 0
    }

    this.updateMeter(threshold, dt)
  }

  private threshold() {
    // Clearly above the room's own floor, with sane absolute bounds so a quiet raw
    // stream still registers a soft blow while normal ambience can't false-trigger.
    return clamp(Math.max(0.018, this.floor * 2.2 + 0.006), 0.018, 0.075)
  }

  private updateMeter(threshold: number, dt: number) {
    const target = clamp((this.level - threshold * 0.55) / (threshold * 1.9), 0, 1)
    const a = 1 - Math.exp((target > this.meter ? -40 : -8.5) * dt * 0.001)
    this.meter += (target - this.meter) * a
  }
}
