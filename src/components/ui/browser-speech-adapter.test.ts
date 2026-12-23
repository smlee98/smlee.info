import { afterEach, describe, expect, it, vi } from "vitest"

import { createBrowserSpeechAdapter } from "@/components/ui/browser-speech-adapter"

class Recorder extends EventTarget {
  state: RecordingState = "inactive"
  mimeType = "audio/webm"
  start() {
    this.state = "recording"
  }
  stop() {
    this.state = "inactive"
    queueMicrotask(() => {
      const event = new Event("dataavailable")
      Object.defineProperty(event, "data", {
        value: new Blob(["audio"], { type: this.mimeType }),
      })
      this.dispatchEvent(event)
      this.dispatchEvent(new Event("stop"))
    })
  }
}

function setup() {
  const stop = vi.fn()
  const getUserMedia = vi
    .fn()
    .mockResolvedValue({ getTracks: () => [{ stop }] })
  const transcribe = vi.fn().mockResolvedValue("로컬 텍스트")
  vi.stubGlobal("navigator", { mediaDevices: { getUserMedia } })
  vi.stubGlobal("MediaRecorder", Recorder)
  return { stop, getUserMedia, transcribe, controller: new AbortController() }
}
afterEach(() => vi.unstubAllGlobals())

describe("browser mic adapter", () => {
  it("requests only on start and releases tracks before app-owned transcription", async () => {
    const { stop, getUserMedia, transcribe, controller } = setup()
    transcribe.mockImplementation((clip: Blob) => {
      expect(stop).toHaveBeenCalledTimes(1)
      expect(clip.type).toBe("audio/webm")
      return Promise.resolve("로컬 텍스트")
    })
    const adapter = createBrowserSpeechAdapter({
      transcribe,
      deviceId: "headset",
    })
    expect(getUserMedia).not.toHaveBeenCalled()
    const session = await adapter.start(controller.signal)
    expect(getUserMedia).toHaveBeenCalledWith({
      audio: { deviceId: { exact: "headset" } },
    })
    await expect(session.finish()).resolves.toBe("로컬 텍스트")
    session.cancel()
    expect(stop).toHaveBeenCalledTimes(1)
  })

  it("releases permission granted after unmount or cancel", async () => {
    const { stop, getUserMedia, transcribe, controller } = setup()
    let grant: () => void = () => {}
    getUserMedia.mockReturnValue(
      new Promise((resolve) => {
        grant = () => resolve({ getTracks: () => [{ stop }] })
      })
    )
    const attempt = createBrowserSpeechAdapter({ transcribe }).start(
      controller.signal
    )
    controller.abort()
    grant()
    await expect(attempt).rejects.toMatchObject({ name: "AbortError" })
    expect(stop).toHaveBeenCalledTimes(1)
    expect(transcribe).not.toHaveBeenCalled()
  })

  it("cancels during recording without passing audio to host callbacks", async () => {
    const { stop, transcribe, controller } = setup()
    const session = await createBrowserSpeechAdapter({ transcribe }).start(
      controller.signal
    )
    controller.abort()
    expect(stop).toHaveBeenCalledTimes(1)
    await expect(session.finish()).rejects.toThrow()
    expect(transcribe).not.toHaveBeenCalled()
  })

  it("surfaces denied permission and does not retry implicitly", async () => {
    const { getUserMedia, transcribe, controller } = setup()
    getUserMedia.mockRejectedValue(
      new DOMException("Microphone disabled", "NotAllowedError")
    )
    await expect(
      createBrowserSpeechAdapter({ transcribe }).start(controller.signal)
    ).rejects.toMatchObject({ name: "NotAllowedError" })
    expect(getUserMedia).toHaveBeenCalledTimes(1)
    expect(transcribe).not.toHaveBeenCalled()
  })
})
