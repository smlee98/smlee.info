import { mkdirSync, writeFileSync } from "node:fs"
import { fileURLToPath } from "node:url"

const SAMPLE_RATE = 48000
const DURATION = 40
const FRAMES = SAMPLE_RATE * DURATION
const TAU = 2 * Math.PI
const left = new Float64Array(FRAMES)
const right = new Float64Array(FRAMES)
const reflectionsL = new Float64Array(FRAMES)
const reflectionsR = new Float64Array(FRAMES)

function note(midi) {
  return 440 * 2 ** ((midi - 69) / 12)
}

function bend(from, to, x) {
  return from + (to - from) * x
}

function swell(t, duration, attack, release) {
  return (
    Math.sin((Math.PI / 2) * Math.min(1, t / attack)) ** 2 *
    Math.sin((Math.PI / 2) * Math.min(1, (duration - t) / release)) ** 2
  )
}

function noise(seed) {
  let state = seed
  return () => {
    state ^= state << 13
    state ^= state >>> 17
    state ^= state << 5
    return (state >>> 0) / 2147483648 - 1
  }
}

function add(start, duration, volume, pan, send, source) {
  const startSample = Math.round(start * SAMPLE_RATE)
  const length = Math.round(duration * SAMPLE_RATE)
  const gainL = Math.sqrt((1 - pan) / 2) * volume
  const gainR = Math.sqrt((1 + pan) / 2) * volume
  for (let i = Math.max(0, -startSample); i < length; i++) {
    const n = i + startSample
    if (n >= FRAMES) break
    const sample = source(i / SAMPLE_RATE)
    left[n] += sample * gainL
    right[n] += sample * gainR
    reflectionsL[n] += sample * gainL * send
    reflectionsR[n] += sample * gainR * send
  }
}

function pad(start, duration, notes, amount, dark = false) {
  for (const [i, midi] of notes.entries()) {
    const frequency = note(midi)
    const voice = i / Math.max(1, notes.length - 1)
    add(
      start + i * 0.039,
      duration,
      amount / Math.sqrt(notes.length),
      bend(-0.58, 0.58, voice),
      0.37,
      (t) => {
        const w = TAU * frequency * t
        const drift = 0.083 * Math.sin(TAU * 0.24 * t + i)
        const upper = Math.sin(w * 2.003 + drift + 0.81 * i)
        const fundamental = Math.sin(w + drift) + 0.36 * Math.sin(w * 0.998 + i)
        const sheen = Math.sin(w * 3.004 + i + upper * 0.25)
        const movement =
          0.88 + 0.12 * Math.sin(TAU * (0.19 + i * 0.07) * t + i * 0.33)
        return (
          (fundamental * 0.54 +
            upper * (dark ? 0.07 : 0.18) +
            sheen * (dark ? 0.01 : 0.042)) *
          movement *
          swell(t, duration, i === 0 ? 1.25 : 1.55, 1.55)
        )
      }
    )
  }
}

function keys(start, midi, volume, pan, resonance = 1) {
  const frequency = note(midi)
  const duration = bend(1.1, 2.9, resonance)
  add(start, duration, volume, pan, 0.65, (t) => {
    const w = TAU * frequency * t
    const body = Math.sin(
      w + Math.sin(w * 2.002) * (0.22 * Math.exp(-t * 6) + 0.06)
    )
    const tine = Math.sin(w * 3.011) * 0.1 * Math.exp(-8.5 * t)
    const hammer = Math.sin(w * 6.64) * 0.018 * Math.exp(-44 * t)
    return (
      (0.8 * body + tine + hammer) *
      Math.exp(-t * bend(3.1, 1.4, resonance)) *
      swell(t, duration, 0.013, 0.22)
    )
  })
}

function bass(start, midi, duration, volume) {
  const frequency = note(midi)
  add(start, duration, volume, 0, 0.07, (t) => {
    const w = TAU * frequency * t
    return (
      (0.83 * Math.sin(w) + 0.17 * Math.sin(2 * w + 0.4)) *
      swell(t, duration, 0.11, Math.min(0.64, duration * 0.5))
    )
  })
}

function pulse(start, volume) {
  const duration = 0.43
  add(start, duration, volume, 0, 0.14, (t) => {
    const w = TAU * (50 * t + 4.2 * (1 - Math.exp(-t * 19)))
    return (
      (0.92 * Math.sin(w) + 0.08 * Math.sin(2 * w)) *
      Math.exp(-10.5 * t) *
      swell(t, duration, 0.009, 0.1)
    )
  })
}

function ceramic(start, midi, volume, pan) {
  const duration = 0.38
  const frequency = note(midi)
  const sample = noise(Math.round(start * 1000) + midi * 103 + 37)
  let smooth = 0
  add(start, duration, volume, pan, 0.47, (t) => {
    const raw = sample()
    smooth += (raw - smooth) * 0.21
    const w = TAU * frequency * t
    return (
      ((raw - smooth) * 0.22 * Math.exp(-t * 74) +
        Math.sin(w) * 0.45 * Math.exp(-t * 30) +
        Math.sin(w * 2.713) * 0.17 * Math.exp(-t * 55) +
        Math.sin(w * 4.08) * 0.08 * Math.exp(-t * 63)) *
      swell(t, duration, 0.0012, 0.05)
    )
  })
}

function air(start, duration, volume, pan, center = 0.62) {
  const sample = noise(Math.round((start + 2) * 6417))
  let warm = 0
  let deep = 0
  add(start, duration, volume, pan, 0.38, (t) => {
    const raw = sample()
    warm +=
      (raw - warm) * bend(0.022, 0.145, Math.sin((t / duration) * Math.PI))
    deep += (warm - deep) * 0.018
    const envelope = swell(
      t,
      duration,
      duration * center,
      duration * (1 - center)
    )
    return (warm - deep * 0.78 + raw * 0.047) * envelope
  })
}

// Slow harmonic bed: bright overtones gradually surface, narrow during the AI
// passage, then clear to a final tonic without a hard loop point.
pad(0, 5.62, [42, 54, 57, 61, 64], 0.15, true)
pad(3.73, 5.2, [38, 54, 57, 61, 64], 0.215)
pad(7.66, 4.64, [45, 52, 59, 61, 66], 0.2)
pad(11.31, 3.73, [40, 52, 56, 61, 66], 0.15)
pad(13.78, 4.47, [47, 54, 57, 61, 64], 0.195)
pad(17.39, 3.74, [38, 54, 57, 61, 64], 0.17)
pad(19.6, 5.29, [42, 49, 54, 56, 57], 0.205, true)
pad(23.52, 3.7, [38, 54, 57, 61, 66], 0.202)
pad(25.68, 4.51, [45, 52, 57, 61, 66], 0.2)
pad(29.32, 3.64, [40, 52, 56, 59, 66], 0.18)
pad(31.48, 5.41, [38, 54, 57, 61, 64], 0.177)
pad(35.61, 4.23, [45, 52, 57, 61, 64, 71], 0.218)

// The three-note question is introduced in fragments, then reprised at 24s and
// resolved by the signature. Decimal positions are editorial seconds.
const phrases = [
  [
    [0.57, 61],
    [1.48, 64],
    [2.73, 69],
  ],
  [
    [4.1, 66],
    [4.6, 69],
    [5.1, 73],
    [6.1, 76],
    [6.6, 73],
    [7.1, 69],
  ],
  [
    [8, 61],
    [9, 64],
    [10, 69],
    [11, 71],
    [11.5, 78],
    [12.5, 76],
  ],
  [
    [14.05, 66],
    [14.55, 69],
    [15.3, 73],
    [16, 71],
    [17.25, 69],
    [18, 76],
    [18.5, 73],
    [19.25, 69],
  ],
  [
    [20.47, 56],
    [21.27, 61],
    [22.5, 64],
    [23.25, 66],
    [24, 69],
    [24.42, 73],
  ],
  [
    [26, 69],
    [26.5, 73],
    [27, 76],
    [28, 73],
    [29, 78],
    [30, 81],
    [30.5, 76],
  ],
  [
    [32, 69],
    [33.4, 66],
    [34.6, 64],
  ],
  [
    [36, 69],
    [36.25, 73],
    [36.5, 76],
    [37.25, 81],
  ],
]

for (const [p, phrase] of phrases.entries()) {
  for (const [i, [time, midi]] of phrase.entries()) {
    const pan = [-0.23, 0.29, -0.12, 0.13][i % 4]
    const volume = p === 0 || p === 6 ? 0.08 : p === 4 ? 0.116 : 0.142
    keys(
      time,
      midi,
      volume * (1 - (i % 2) * 0.17),
      pan,
      p === 6 || p === 7 ? 1 : 0.72
    )
  }
}

for (const [time, midi, duration, amount] of [
  [2.84, 30, 1.13, 0.12],
  [4.1, 38, 2.72, 0.14],
  [8, 33, 1.57, 0.14],
  [10, 33, 1.32, 0.11],
  [11.5, 40, 1.91, 0.14],
  [14, 35, 1.84, 0.135],
  [16, 35, 1.43, 0.12],
  [18, 38, 1.75, 0.14],
  [20, 30, 2.31, 0.21],
  [22.5, 30, 1.57, 0.2],
  [24, 38, 1.57, 0.13],
  [26, 33, 1.73, 0.14],
  [28, 33, 1.59, 0.11],
  [30, 40, 1.48, 0.125],
  [32, 38, 2.33, 0.08],
  [36, 33, 2.98, 0.16],
])
  bass(time, midi, duration, amount)

for (const [time, amount] of [
  [3.6, 0.21],
  [4.1, 0.14],
  [8, 0.13],
  [10, 0.11],
  [11.5, 0.13],
  [14, 0.12],
  [15.5, 0.071],
  [16, 0.14],
  [18, 0.12],
  [20, 0.28],
  [22.5, 0.15],
  [24, 0.15],
  [26, 0.18],
  [28, 0.13],
  [30, 0.11],
  [36, 0.18],
])
  pulse(time, amount)

for (const [time, midi, amount, pan] of [
  [0.95, 78, 0.075, -0.74],
  [1.7, 73, 0.08, 0.56],
  [2.52, 76, 0.095, -0.37],
  [3.6, 81, 0.21, 0.08],
  [6.1, 88, 0.075, -0.21],
  [8, 69, 0.17, -0.34],
  [9, 73, 0.145, 0.18],
  [10, 76, 0.16, -0.07],
  [11, 78, 0.18, 0.34],
  [14.68, 73, 0.093, -0.49],
  [16, 78, 0.178, 0.37],
  [18, 81, 0.182, -0.29],
  [20.93, 64, 0.09, -0.65],
  [21.68, 68, 0.087, 0.57],
  [22.5, 73, 0.16, -0.14],
  [24, 85, 0.13, 0.14],
  [27, 81, 0.14, -0.58],
  [28, 76, 0.16, 0.41],
  [29, 78, 0.14, -0.17],
  [30, 81, 0.18, 0.05],
  [36, 88, 0.14, 0.03],
])
  ceramic(time, midi, amount, pan)

// Air bridges texture shifts; the two channel takes are decorrelated.
for (const [time, duration, amount] of [
  [0, 2.56, 0.17],
  [2.38, 1.17, 0.29],
  [5.46, 0.71, 0.119],
  [12.89, 1.18, 0.17],
  [15.55, 0.43, 0.09],
  [17.55, 0.43, 0.11],
  [19.02, 1.17, 0.26],
  [21.2, 1.42, 0.17],
  [23.23, 0.76, 0.24],
  [25.01, 1.19, 0.24],
  [29.53, 0.49, 0.11],
  [30.71, 1.24, 0.13],
  [35.16, 0.93, 0.15],
]) {
  air(time, duration, amount, -0.58)
  air(time + 0.041, duration * 0.947, amount * 0.86, 0.63, 0.51)
}

// Four independent damped delay lines, with crossfeed for stereo reflections.
for (const [ms, feedback, width] of [
  [53, 0.42, -0.8],
  [79, 0.46, 0.78],
  [113, 0.36, -0.51],
  [151, 0.3, 0.62],
]) {
  const size = Math.round((ms / 1000) * SAMPLE_RATE)
  const delay = new Float64Array(size)
  let damped = 0
  let cursor = 0
  for (let i = 0; i < FRAMES; i++) {
    const reflected = delay[cursor]
    damped += (reflected - damped) * 0.19
    delay[cursor] =
      (width < 0 ? reflectionsR[i] : reflectionsL[i]) + damped * feedback
    cursor = (cursor + 1) % size
    left[i] += damped * (1 - width) * 0.12
    right[i] += damped * (1 + width) * 0.12
  }
}

const fadeIn = 0.11
const fadeOut = 2
let peak = 0
for (let i = 0; i < FRAMES; i++) {
  const gain = swell(i / SAMPLE_RATE, DURATION, fadeIn, fadeOut)
  left[i] *= gain
  right[i] *= gain
  peak = Math.max(Math.abs(left[i]), Math.abs(right[i]), peak)
}
const gain = 10 ** (-3 / 20) / peak
const bits = 24
const channels = 2
const frameBytes = channels * (bits / 8)
const pcmBytes = FRAMES * frameBytes
const wav = Buffer.alloc(44 + pcmBytes)
wav.write("RIFF", 0)
wav.writeUInt32LE(wav.length - 8, 4)
wav.write("WAVEfmt ", 8)
wav.writeUInt32LE(16, 16)
wav.writeUInt16LE(1, 20) // Signed little-endian PCM
wav.writeUInt16LE(channels, 22)
wav.writeUInt32LE(SAMPLE_RATE, 24)
wav.writeUInt32LE(SAMPLE_RATE * frameBytes, 28)
wav.writeUInt16LE(frameBytes, 32)
wav.writeUInt16LE(bits, 34)
wav.write("data", 36)
wav.writeUInt32LE(pcmBytes, 40)

for (let i = 0; i < FRAMES; i++) {
  wav.writeIntLE(Math.round(left[i] * gain * 0x7fffff), 44 + i * frameBytes, 3)
  wav.writeIntLE(Math.round(right[i] * gain * 0x7fffff), 47 + i * frameBytes, 3)
}

const output = new URL("../public/score.wav", import.meta.url)
mkdirSync(fileURLToPath(new URL(".", output)), { recursive: true })
writeFileSync(fileURLToPath(output), wav)
console.log(
  `Score: ${DURATION}s · ${SAMPLE_RATE}Hz · ${bits}-bit stereo PCM · ${wav.length} bytes`
)
