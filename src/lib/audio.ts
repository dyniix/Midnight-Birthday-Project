/**
 * Original Web-Audio soundtrack + sound design for the birthday site.
 * No audio files needed: a gentle, music-box lullaby is synthesised live.
 * If `config.songUrl` is set, that song plays instead of the synth music.
 */

const midiToFreq = (m: number) => 440 * Math.pow(2, (m - 69) / 12)

const BPM = 72
const STEP_DUR = 60 / BPM / 2 // eighth note
const STEPS_PER_BAR = 8

interface Bar {
  arp: number[]
  pad: number[]
  bass: number
  melody: Array<[slot: number, midi: number, durSteps: number]>
}

/** An original 8-bar lullaby in A major (I – V – vi – IV …), written for this site. */
const BARS: Bar[] = [
  {
    arp: [57, 64, 69, 73, 76, 73, 69, 64],
    pad: [57, 61, 64, 69],
    bass: 45,
    melody: [
      [0, 76, 3],
      [2, 73, 2],
      [4, 69, 3],
      [6, 73, 2],
    ],
  },
  {
    arp: [56, 59, 64, 68, 71, 68, 64, 59],
    pad: [56, 59, 64],
    bass: 44,
    melody: [
      [0, 71, 3],
      [2, 68, 2],
      [4, 64, 2],
      [6, 68, 1],
      [7, 71, 1],
    ],
  },
  {
    arp: [54, 61, 66, 69, 73, 69, 66, 61],
    pad: [54, 57, 61, 64],
    bass: 42,
    melody: [
      [0, 69, 3],
      [2, 73, 2],
      [4, 78, 3],
      [6, 76, 1],
      [7, 73, 1],
    ],
  },
  {
    arp: [50, 57, 62, 66, 69, 74, 69, 66],
    pad: [50, 54, 57, 61],
    bass: 38,
    melody: [
      [0, 74, 3],
      [2, 69, 2],
      [4, 66, 2],
      [6, 69, 1],
      [7, 74, 1],
    ],
  },
  {
    arp: [47, 54, 59, 62, 66, 71, 66, 62],
    pad: [47, 50, 54, 57],
    bass: 47,
    melody: [
      [0, 71, 2],
      [2, 74, 2],
      [4, 78, 3],
      [6, 76, 2],
    ],
  },
  {
    arp: [52, 59, 62, 64, 68, 71, 68, 64],
    pad: [52, 56, 59, 62],
    bass: 40,
    melody: [
      [0, 76, 2],
      [2, 74, 2],
      [4, 71, 2],
      [6, 68, 2],
    ],
  },
  {
    arp: [50, 57, 62, 66, 69, 74, 78, 74],
    pad: [50, 54, 57, 61],
    bass: 38,
    melody: [
      [0, 74, 2],
      [2, 78, 2],
      [4, 81, 3],
      [6, 78, 2],
    ],
  },
  {
    arp: [52, 59, 64, 68, 71, 76, 71, 68],
    pad: [52, 56, 59, 64],
    bass: 40,
    melody: [
      [0, 76, 3],
      [2, 71, 2],
      [4, 68, 4],
    ],
  },
]

class BirthdayAudio {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private musicBus: GainNode | null = null
  private sfxBus: GainNode | null = null
  private noise: AudioBuffer | null = null
  private timer: number | null = null
  private nextTime = 0
  private step = 0
  private started = false
  private enabled = true
  private songUrl: string | null = null
  private song: HTMLAudioElement | null = null

  configure(songUrl: string | null) {
    this.songUrl = songUrl
  }

  start() {
    if (this.started) {
      this.ctx?.resume().catch(() => {})
      if (this.song && this.enabled) this.song.play().catch(() => {})
      return
    }
    this.started = true

    if (this.songUrl) {
      const el = new Audio(this.songUrl)
      el.loop = true
      el.preload = 'auto'
      el.volume = 0.6
      this.song = el
      if (this.enabled) el.play().catch(() => {})
    }

    const AC: typeof AudioContext | undefined =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AC) return

    try {
      this.ctx = new AC()
    } catch {
      return
    }
    const ctx = this.ctx

    this.master = ctx.createGain()
    this.master.gain.value = this.enabled ? 0.9 : 0
    this.master.connect(ctx.destination)

    this.musicBus = ctx.createGain()
    this.musicBus.gain.value = 0.85
    this.musicBus.connect(this.master)

    this.sfxBus = ctx.createGain()
    this.sfxBus.gain.value = 0.9
    this.sfxBus.connect(this.master)

    // dreamy dotted-eighth echo for the music box
    const delay = ctx.createDelay(1.5)
    delay.delayTime.value = STEP_DUR * 1.5
    const send = ctx.createGain()
    send.gain.value = 0.5
    const damp = ctx.createBiquadFilter()
    damp.type = 'lowpass'
    damp.frequency.value = 2600
    const feedback = ctx.createGain()
    feedback.gain.value = 0.28
    const wet = ctx.createGain()
    wet.gain.value = 0.34
    this.musicBus.connect(send)
    send.connect(delay)
    delay.connect(damp)
    damp.connect(feedback)
    feedback.connect(delay)
    delay.connect(wet)
    wet.connect(this.master)

    // reusable white-noise buffer for SFX
    const len = Math.floor(ctx.sampleRate * 1.2)
    const buf = ctx.createBuffer(1, len, ctx.sampleRate)
    const data = buf.getChannelData(0)
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1
    this.noise = buf

    ctx.resume().catch(() => {})
    document.addEventListener('visibilitychange', this.handleVisibility)

    if (!this.songUrl) {
      this.nextTime = ctx.currentTime + 0.25
      this.step = 0
      this.timer = window.setInterval(() => this.tick(), 80)
    }
  }

  setEnabled(on: boolean) {
    this.enabled = on
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(on ? 0.9 : 0, this.ctx.currentTime, 0.07)
    }
    if (this.song) {
      if (on) this.song.play().catch(() => {})
      else this.song.pause()
    }
  }

  /** Drop the background music while a voice note is playing (and bring it back after). */
  duck(on: boolean) {
    if (this.musicBus && this.ctx) {
      this.musicBus.gain.setTargetAtTime(on ? 0.14 : 0.85, this.ctx.currentTime, 0.09)
    }
    if (this.song) this.song.volume = on ? 0.16 : 0.6
  }

  private handleVisibility = () => {
    if (!this.started) return
    if (document.hidden) {
      this.ctx?.suspend().catch(() => {})
      this.song?.pause()
    } else {
      this.ctx
        ?.resume()
        .then(() => {
          if (this.ctx && this.nextTime < this.ctx.currentTime - 0.4) {
            this.nextTime = this.ctx.currentTime + 0.12
          }
        })
        .catch(() => {})
      if (this.song && this.enabled) this.song.play().catch(() => {})
    }
  }

  /* ───────────── music scheduler ───────────── */

  private tick() {
    const ctx = this.ctx
    if (!ctx || ctx.state !== 'running' || this.songUrl) return
    const horizon = ctx.currentTime + 0.32
    if (this.nextTime < ctx.currentTime - 0.45) this.nextTime = ctx.currentTime + 0.08

    while (this.nextTime < horizon) {
      const stepInBar = this.step % STEPS_PER_BAR
      const bar = BARS[Math.floor(this.step / STEPS_PER_BAR) % BARS.length]
      const t = this.nextTime

      if (stepInBar === 0) {
        bar.pad.forEach((m, i) => this.padNote(m, t, 0.032, STEP_DUR * 8, i))
        this.musicNote(bar.bass, t, 0.11, 3.2, 'bass')
        this.musicNote(bar.bass + 12, t + STEP_DUR * 4, 0.045, 1.8, 'bass')
      }

      const arpMidi = bar.arp[stepInBar]
      const accent = stepInBar === 0 || stepInBar === 4 ? 1 : 0.72
      this.musicNote(arpMidi, t, 0.05 * accent, 1.5)

      for (const [slot, midi, dur] of bar.melody) {
        if (slot === stepInBar) {
          this.musicNote(midi, t, 0.17, Math.max(1.25, dur * STEP_DUR * 1.75))
        }
      }

      this.nextTime += STEP_DUR
      this.step = (this.step + 1) % (STEPS_PER_BAR * BARS.length)
    }
  }

  private musicNote(midi: number, time: number, vel: number, durSec: number, kind: 'box' | 'bass' = 'box') {
    const ctx = this.ctx
    const bus = this.musicBus
    if (!ctx || !bus) return
    const f = midiToFreq(midi)
    const out = ctx.createGain()
    out.gain.value = vel
    out.connect(bus)

    const partials: Array<[ratio: number, amp: number, decayMul: number]> =
      kind === 'bass'
        ? [
            [1, 1, 1],
            [2, 0.22, 0.7],
            [3, 0.06, 0.45],
          ]
        : [
            [1, 1, 1],
            [2.01, 0.3, 0.72],
            [3.02, 0.1, 0.5],
            [4.12, 0.045, 0.32],
          ]

    for (const [ratio, amp, decayMul] of partials) {
      const osc = ctx.createOscillator()
      osc.type = 'sine'
      osc.frequency.value = f * ratio
      const g = ctx.createGain()
      const life = Math.max(0.3, durSec * decayMul)
      g.gain.setValueAtTime(0.0001, time)
      g.gain.exponentialRampToValueAtTime(Math.max(0.0003, amp), time + 0.008)
      g.gain.exponentialRampToValueAtTime(0.0001, time + life)
      osc.connect(g)
      g.connect(out)
      osc.start(time)
      osc.stop(time + life + 0.05)
    }
  }

  private padNote(midi: number, time: number, vel: number, durSec: number, index: number) {
    const ctx = this.ctx
    const bus = this.musicBus
    if (!ctx || !bus) return
    const f = midiToFreq(midi)
    const out = ctx.createGain()
    out.gain.value = vel
    out.connect(bus)

    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 760 + index * 120
    filter.Q.value = 0.4
    filter.connect(out)

    const g = ctx.createGain()
    const attack = 1.1
    const release = 1.4
    g.gain.setValueAtTime(0.0001, time)
    g.gain.linearRampToValueAtTime(1, time + attack)
    g.gain.setValueAtTime(1, Math.max(time + attack, time + durSec - release))
    g.gain.linearRampToValueAtTime(0.0001, time + durSec + 0.15)
    g.connect(filter)

    for (const detune of [-4, 5]) {
      const osc = ctx.createOscillator()
      osc.type = 'triangle'
      osc.frequency.value = f
      osc.detune.value = detune
      osc.connect(g)
      osc.start(time)
      osc.stop(time + durSec + 0.25)
    }
  }

  /* ───────────── SFX ───────────── */

  private noiseBurst(o: {
    dur: number
    gain: number
    type: BiquadFilterType
    freq: number
    freqEnd?: number
    q?: number
    attack?: number
    delay?: number
  }) {
    const ctx = this.ctx
    const bus = this.sfxBus
    if (!ctx || !bus || !this.noise) return
    const t = ctx.currentTime + (o.delay ?? 0)
    const src = ctx.createBufferSource()
    src.buffer = this.noise
    src.loop = true

    const flt = ctx.createBiquadFilter()
    flt.type = o.type
    flt.Q.value = o.q ?? 0.8
    flt.frequency.setValueAtTime(Math.max(20, o.freq), t)
    if (o.freqEnd) flt.frequency.exponentialRampToValueAtTime(Math.max(20, o.freqEnd), t + o.dur)

    const g = ctx.createGain()
    const attack = Math.min(o.attack ?? 0.01, o.dur * 0.6)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, o.gain), t + Math.max(0.005, attack))
    g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur)

    src.connect(flt)
    flt.connect(g)
    g.connect(bus)
    src.start(t, Math.random() * 0.4)
    src.stop(t + o.dur + 0.08)
  }

  private tone(o: {
    freq: number
    freqEnd?: number
    type?: OscillatorType
    dur: number
    gain: number
    delay?: number
    attack?: number
  }) {
    const ctx = this.ctx
    const bus = this.sfxBus
    if (!ctx || !bus) return
    const t = ctx.currentTime + (o.delay ?? 0)
    const osc = ctx.createOscillator()
    osc.type = o.type ?? 'sine'
    osc.frequency.setValueAtTime(Math.max(20, o.freq), t)
    if (o.freqEnd) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.freqEnd), t + o.dur)
    const g = ctx.createGain()
    const a = Math.max(0.005, o.attack ?? 0.008)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, o.gain), t + a)
    g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur)
    osc.connect(g)
    g.connect(bus)
    osc.start(t)
    osc.stop(t + o.dur + 0.06)
  }

  /** soft UI tick */
  tap() {
    this.tone({ freq: 1040, freqEnd: 780, dur: 0.09, gain: 0.07 })
  }

  /** balloon pop */
  pop() {
    this.tone({ freq: 660, freqEnd: 150, dur: 0.16, gain: 0.42, type: 'sine' })
    this.tone({ freq: 1900, freqEnd: 700, dur: 0.05, gain: 0.14, type: 'triangle' })
    this.noiseBurst({ dur: 0.06, gain: 0.26, type: 'bandpass', freq: 1900, q: 0.9 })
  }

  /** bright little arpeggio */
  chime() {
    const notes = [76, 81, 85, 88]
    notes.forEach((m, i) => {
      this.tone({ freq: midiToFreq(m), dur: 1.1, gain: 0.12, delay: i * 0.065 })
      this.tone({ freq: midiToFreq(m) * 2, dur: 0.5, gain: 0.03, delay: i * 0.065 })
    })
  }

  /** tiny sparkle cluster */
  sparkle() {
    const notes = [88, 93, 98, 95]
    notes.forEach((m, i) => {
      this.tone({ freq: midiToFreq(m), dur: 0.42, gain: 0.05, delay: 0.06 + i * 0.045 })
    })
  }

  /** paper slide / page turn */
  paper() {
    this.noiseBurst({ dur: 0.36, gain: 0.2, type: 'bandpass', freq: 850, freqEnd: 2800, q: 0.9, attack: 0.06 })
    this.noiseBurst({ dur: 0.24, gain: 0.1, type: 'highpass', freq: 3200, attack: 0.03, delay: 0.05 })
  }

  /** airy transition whoosh */
  whoosh() {
    this.noiseBurst({ dur: 0.75, gain: 0.17, type: 'bandpass', freq: 260, freqEnd: 1300, q: 0.7, attack: 0.3 })
  }

  /** firework burst */
  firework() {
    this.noiseBurst({ dur: 0.65, gain: 0.24, type: 'lowpass', freq: 1500, freqEnd: 320, q: 0.5, attack: 0.015 })
    this.tone({ freq: 95, freqEnd: 46, dur: 0.35, gain: 0.24 })
    this.noiseBurst({ dur: 0.35, gain: 0.09, type: 'highpass', freq: 3800, attack: 0.02, delay: 0.12 })
  }

  /** wax seal cracking open */
  seal() {
    this.noiseBurst({ dur: 0.07, gain: 0.3, type: 'bandpass', freq: 2700, q: 1.4 })
    this.noiseBurst({ dur: 0.05, gain: 0.2, type: 'bandpass', freq: 1500, q: 1.2, delay: 0.06 })
    this.tone({ freq: 170, freqEnd: 72, dur: 0.2, gain: 0.28 })
    this.noiseBurst({ dur: 0.3, gain: 0.12, type: 'bandpass', freq: 700, freqEnd: 1700, attack: 0.06, delay: 0.12 })
  }

  /** blowing out the candles */
  blow() {
    this.noiseBurst({ dur: 0.7, gain: 0.2, type: 'lowpass', freq: 700, freqEnd: 260, q: 0.6, attack: 0.18 })
  }

  /** launching a wish lantern */
  launch() {
    this.noiseBurst({ dur: 0.9, gain: 0.14, type: 'bandpass', freq: 380, freqEnd: 1100, q: 0.7, attack: 0.35 })
    this.tone({ freq: midiToFreq(81), dur: 1.1, gain: 0.07, delay: 0.1 })
    this.tone({ freq: midiToFreq(88), dur: 1.2, gain: 0.055, delay: 0.22 })
  }
}

export const audio = new BirthdayAudio()
