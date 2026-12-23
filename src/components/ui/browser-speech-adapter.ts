type SpeechSession = {
  finish: () => Promise<string> | string
  cancel: () => void
  /** Resolves when the capture ends (such as a time limit), before any optional transcription. */
  captureEnded?: Promise<void>
}
type SpeechAdapter = {
  start: (signal: AbortSignal) => Promise<SpeechSession> | SpeechSession
}
type BrowserSpeechOptions = {
  deviceId?: string
  /** The host owns decoding, consent and any transfer. The recorder itself does not send audio. */
  transcribe: (audio: Blob, signal: AbortSignal) => Promise<string> | string
  limitMs?: number
}

/** No permission or device access until SpeechInput's explicit start gesture invokes start. */
function createBrowserSpeechAdapter({
  deviceId,
  transcribe,
  limitMs = 60_000,
}: BrowserSpeechOptions): SpeechAdapter {
  return {
    async start(signal) {
      signal.throwIfAborted()
      if (
        typeof navigator === "undefined" ||
        !navigator.mediaDevices?.getUserMedia ||
        typeof MediaRecorder === "undefined"
      )
        throw new Error("Microphone recording unavailable")
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: deviceId ? { deviceId: { exact: deviceId } } : true,
      })
      let released = false
      const stopTracks = () => {
        if (released) return
        released = true
        for (const track of stream.getTracks()) track.stop()
      }
      if (signal.aborted) {
        stopTracks()
        signal.throwIfAborted()
      }
      let recorder: MediaRecorder
      try {
        recorder = new MediaRecorder(stream)
      } catch (error) {
        stopTracks()
        throw error
      }
      let disposed = false
      let finished = false
      const chunks: Blob[] = []
      const lifecycle = new AbortController()
      let resolveAudio: (blob: Blob) => void = () => {}
      let rejectAudio: (error: unknown) => void = () => {}
      const audio = new Promise<Blob>((resolve, reject) => {
        resolveAudio = resolve
        rejectAudio = reject
      })
      // Recording can error before the consumer invokes finish.
      void audio.catch(() => {})
      const timeout = setTimeout(
        () => {
          if (recorder.state !== "inactive") recorder.stop()
        },
        Math.min(
          300_000,
          Math.max(1000, Number.isFinite(limitMs) ? limitMs : 60_000)
        )
      )
      const release = () => {
        clearTimeout(timeout)
        stopTracks()
      }
      const dispose = () => {
        if (disposed) return
        disposed = true
        lifecycle.abort()
        signal.removeEventListener("abort", dispose)
        if (recorder.state !== "inactive") recorder.stop()
        release()
        chunks.length = 0
        rejectAudio(new DOMException("Recording cancelled", "AbortError"))
      }
      recorder.addEventListener(
        "dataavailable",
        (event) => {
          if (!disposed && event.data.size) chunks.push(event.data)
        },
        { signal: lifecycle.signal }
      )
      recorder.addEventListener(
        "stop",
        () => {
          release()
          resolveAudio(new Blob(chunks, { type: recorder.mimeType }))
          chunks.length = 0
        },
        { once: true, signal: lifecycle.signal }
      )
      recorder.addEventListener(
        "error",
        () => {
          rejectAudio(new Error("Recording failed"))
          dispose()
        },
        { once: true, signal: lifecycle.signal }
      )
      signal.addEventListener("abort", dispose, { once: true })
      try {
        recorder.start(1000)
      } catch (error) {
        dispose()
        throw error
      }
      return {
        cancel: dispose,
        get captureEnded() {
          return audio.then(() => undefined)
        },
        async finish() {
          if (finished || disposed) throw new Error("Recording already closed")
          finished = true
          if (recorder.state !== "inactive") recorder.stop()
          try {
            const blob = await audio
            lifecycle.signal.throwIfAborted()
            if (!blob.size) throw new Error("No audio captured")
            return await transcribe(blob, lifecycle.signal)
          } finally {
            dispose()
          }
        },
      }
    },
  }
}
export { createBrowserSpeechAdapter }
export type { BrowserSpeechOptions, SpeechAdapter, SpeechSession }
