export type MapProps = {
  places: { id: string; name: string; x: number; y: number }[]
  region: string
  selected?: string
  onSelect: (id: string) => void
  onRegion: (id: string) => void
  regions: string[]
}
