const headerSize = 44
const rate = 16000

export function voiceSample(buffer: ArrayBuffer) {
  const view = new DataView(buffer)
  if (
    buffer.byteLength <= headerSize ||
    buffer.byteLength % 2 !== 0 ||
    view.getUint32(0) !== 0x52494646 ||
    view.getUint32(8) !== 0x57415645 ||
    view.getUint16(20, true) !== 1 ||
    view.getUint16(22, true) !== 1 ||
    view.getUint32(24, true) !== rate ||
    view.getUint16(34, true) !== 16 ||
    view.getUint32(36) !== 0x64617461 ||
    view.getUint32(40, true) !== buffer.byteLength - headerSize
  ) {
    throw new Error("음성 샘플 형식을 확인해 주세요.")
  }
  const frames = (buffer.byteLength - headerSize) / 2
  const duration = frames / rate

  function level(start: number, end: number) {
    let peak = 0
    for (
      let i = Math.floor(start * rate);
      i < Math.min(frames, end * rate);
      i++
    ) {
      peak = Math.max(peak, Math.abs(view.getInt16(headerSize + i * 2, true)))
    }
    return Math.min(1, peak / 23000)
  }

  function clip(seconds: number) {
    const count = Math.min(
      frames,
      Math.max(rate / 5, Math.round(seconds * rate))
    )
    const data = buffer.slice(0, headerSize + count * 2)
    const header = new DataView(data)
    header.setUint32(4, data.byteLength - 8, true)
    header.setUint32(40, data.byteLength - headerSize, true)
    // 짧게 끊은 음성의 마지막 10ms를 서서히 줄여요.
    if (count < frames) {
      const fade = rate / 100
      for (let i = 1; i <= fade; i++) {
        const offset = data.byteLength - i * 2
        header.setInt16(
          offset,
          header.getInt16(offset, true) * ((i - 1) / fade),
          true
        )
      }
    }
    const length = count / rate
    return {
      blob: new Blob([data], { type: "audio/wav" }),
      duration: length,
      peaks: Array.from({ length: 48 }, (_, i) =>
        level((length * i) / 48, (length * (i + 1)) / 48)
      ),
    }
  }

  return { duration, level, clip }
}
