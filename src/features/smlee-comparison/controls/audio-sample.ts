const rate = 12000
export const sampleDuration = 24
export const samplePeaks = Array.from({ length: 64 }, (_, i) => {
  const ripple = Math.sin(i * 0.47 + 1.3) * Math.cos(i * 0.17)
  return 0.18 + Math.abs(ripple) * 0.7 + Math.sin(i * 2.1) ** 2 * 0.12
})

// Generate a short rain sound locally. The envelope also drives the waveform.
export function rainSample() {
  const length = rate * sampleDuration
  const buffer = new ArrayBuffer(44 + length * 2)
  const header = new DataView(buffer)
  function write(offset: number, text: string) {
    for (let i = 0; i < text.length; i++)
      header.setUint8(offset + i, text.charCodeAt(i))
  }
  write(0, "RIFF")
  header.setUint32(4, buffer.byteLength - 8, true)
  write(8, "WAVEfmt ")
  header.setUint32(16, 16, true)
  header.setUint16(20, 1, true)
  header.setUint16(22, 1, true)
  header.setUint32(24, rate, true)
  header.setUint32(28, rate * 2, true)
  header.setUint16(32, 2, true)
  header.setUint16(34, 16, true)
  write(36, "data")
  header.setUint32(40, length * 2, true)
  let filtered = 0
  for (let i = 0; i < length; i++) {
    const noise = Math.random() * 2 - 1
    filtered = filtered * 0.82 + noise * 0.18
    const amplitude = samplePeaks[Math.floor((i / length) * samplePeaks.length)]
    const fade = Math.min(1, i / 600, (length - i) / 600)
    header.setInt16(
      44 + i * 2,
      (filtered + noise * 0.22) * amplitude * fade * 13000,
      true
    )
  }
  return new Blob([buffer], { type: "audio/wav" })
}

export function formatTime(seconds: number, showTenths = false) {
  const value = Number.isFinite(seconds) ? Math.max(0, seconds) : 0
  const elapsed = showTenths ? Math.round(value * 10) / 10 : Math.floor(value)
  const minutes = Math.floor(elapsed / 60)
  const remainder = (elapsed % 60).toFixed(showTenths ? 1 : 0)
  return (
    String(minutes).padStart(2, "0") +
    ":" +
    remainder.padStart(showTenths ? 4 : 2, "0")
  )
}
