import { readFileSync } from "node:fs"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { AudioPlayer } from "./audio-player"
import { formatTime, rainSample, sampleDuration } from "./audio-sample"
import { SpeechInput } from "./speech-input"
import { voiceSample } from "./voice-sample"

describe("오디오 재생과 음성 입력", () => {
  it("1초보다 짧은 녹음은 재생 위치와 길이를 0.1초 단위로 구분해요", () => {
    const html = renderToStaticMarkup(
      createElement(AudioPlayer, { duration: 0.37 })
    )
    expect(html).toContain("00:00.0")
    expect(html).toContain("00:00.4")
    expect(formatTime(0.37)).toBe("00:00")
  })

  it("음성 샘플은 녹음한 분량까지만 재생할 수 있어요", async () => {
    const file = readFileSync("public/smlee/samples/voice-memo.wav")
    const data = await new Blob([file]).arrayBuffer()
    const sample = voiceSample(data)
    expect(sample.duration).toBeGreaterThan(1)
    expect(sample.level(0, 1)).toBeGreaterThan(0)
    const part = sample.clip(1.25)
    const wav = new DataView(await part.blob.arrayBuffer())
    expect(wav.getUint32(4, true)).toBe(wav.byteLength - 8)
    expect(wav.getUint32(40, true)).toBe(40000)
    expect(part.duration).toBe(1.25)
    expect(part.peaks.some((peak) => peak > 0)).toBe(true)
    expect(sample.clip(0).duration).toBeGreaterThan(0)
    expect(sample.clip(60).blob.size).toBe(file.length)
    expect(() => voiceSample(data.slice(0, 100))).toThrow()
  })

  it("샘플 녹음은 사용자가 시작하기 전까지 오디오를 열지 않아요", () => {
    const html = renderToStaticMarkup(
      createElement(SpeechInput, { mode: "demo" })
    )
    expect(html).toContain("샘플로 녹음")
    expect(html).not.toContain("<audio")
  })

  it("빗소리의 길이와 WAV 헤더가 일치해요", async () => {
    const data = new DataView(await rainSample().arrayBuffer())
    const rate = data.getUint32(24, true)
    const bytes = data.getUint32(40, true)
    expect(data.getUint16(22, true)).toBe(1)
    expect(data.getUint16(34, true)).toBe(16)
    expect(bytes).toBe(data.byteLength - 44)
    expect(bytes / (rate * 2)).toBe(sampleDuration)
    expect(formatTime(sampleDuration)).toBe("00:24")
    expect(formatTime(61.8)).toBe("01:01")
  })

  it("목록의 재생과 녹음 미리보기에서 오디오를 열지 않고 파형을 표시해요", () => {
    const views = [
      createElement(AudioPlayer, { compact: true }),
      createElement(SpeechInput, { compact: true }),
    ]
    for (const view of views) {
      const html = renderToStaticMarkup(view)
      expect(html).not.toContain("<audio")
      expect(html).toContain("00:08")
      expect(html).toMatch(/height:\d+%/)
      expect(html).not.toMatch(/height:\d+\.\d+%/)
    }
    expect(renderToStaticMarkup(views[1])).toContain(
      'role="status" class="sr-only">녹음 중'
    )
  })
})
