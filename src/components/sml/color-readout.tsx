import { colorHex, ColorSwatch, type Color } from "@/components/ui/color-picker"

export function ColorReadout({ value }: { value: Color }) {
  const hex = colorHex(value)
  return (
    <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
      <ColorSwatch value={hex} label="선택한 색상" />
      <output aria-live="off" className="font-mono tabular-nums">
        {hex.toUpperCase()}
      </output>
    </div>
  )
}
