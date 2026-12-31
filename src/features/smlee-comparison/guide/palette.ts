import { getPalette, type Theme } from "../color-tokens"

export { getGuideColors, getPalette, type Theme } from "../color-tokens"

function channels(hex: string) {
  return [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16))
}

function luminance(rgb: number[]) {
  const [r, g, b] = rgb.map((channel) => {
    const value = channel / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function buttonContrast(theme: Theme, contrast: boolean) {
  const palette = getPalette(theme, contrast)
  const text = channels(palette["on-primary"])
  const background = channels(palette.primary)
  const pressed = contrast
    ? background
    : background.map((value, index) =>
        Math.round(value * 0.85 + text[index] * 0.15)
      )
  const foreground = luminance(text)
  function ratio(rgb: number[]) {
    const surface = luminance(rgb)
    return (
      (Math.max(surface, foreground) + 0.05) /
      (Math.min(surface, foreground) + 0.05)
    )
  }
  return { rest: ratio(background), pressed: ratio(pressed) }
}
