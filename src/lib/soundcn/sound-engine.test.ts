import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

const dataUri = "data:audio/mpeg;base64,AQID"
const buffer = {} as AudioBuffer
const decode = vi.fn<(bytes: ArrayBuffer) => Promise<AudioBuffer>>()

beforeEach(() => {
  vi.resetModules()
  decode.mockReset()
  vi.stubGlobal(
    "AudioContext",
    class {
      decodeAudioData = decode
    }
  )
})

afterEach(() => vi.unstubAllGlobals())

describe("decodeAudioData", () => {
  it("shares the pending decode and reuses the decoded audio", async () => {
    const pending = Promise.withResolvers<AudioBuffer>()
    decode.mockReturnValue(pending.promise)
    const { decodeAudioData } = await import("./sound-engine")

    const first = decodeAudioData(dataUri)
    const second = decodeAudioData(dataUri)
    expect(decode).toHaveBeenCalledTimes(1)
    expect(new Uint8Array(decode.mock.calls[0][0])).toEqual(
      new Uint8Array([1, 2, 3])
    )

    pending.resolve(buffer)
    await expect(first).resolves.toBe(buffer)
    await expect(second).resolves.toBe(buffer)
    await expect(decodeAudioData(dataUri)).resolves.toBe(buffer)
    expect(decode).toHaveBeenCalledTimes(1)
  })

  it("retries after a shared decode rejects", async () => {
    decode.mockRejectedValueOnce(new Error("decode failed"))
    decode.mockResolvedValue(buffer)
    const { decodeAudioData } = await import("./sound-engine")

    const results = await Promise.allSettled([
      decodeAudioData(dataUri),
      decodeAudioData(dataUri),
    ])
    expect(results.map((result) => result.status)).toEqual([
      "rejected",
      "rejected",
    ])
    expect(decode).toHaveBeenCalledTimes(1)

    await expect(decodeAudioData(dataUri)).resolves.toBe(buffer)
    expect(decode).toHaveBeenCalledTimes(2)
  })
})
