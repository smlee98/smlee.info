export type AudioPlayerProps = {
  src: string
  duration: number
  position: number
  peaks: number[]
  playing: boolean
  onToggle: () => void
  onSeek: (seconds: number) => void
}
