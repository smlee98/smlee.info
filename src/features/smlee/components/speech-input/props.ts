export type SpeechInputProps = {
  devices: { id: string; name: string }[]
  deviceId?: string
  onDevice: (id: string) => void
  onStart: () => void
  onCancel: () => void
  onAccept: (text: string) => void
  level: number
  transcript: string
  elapsed: number
  state: "idle" | "recording" | "denied" | "empty"
}
