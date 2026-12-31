type RGB = readonly [number, number, number]

function linear(channel: number) {
  const value = channel / 255
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
}

export function whiteContrast([r, g, b]: RGB) {
  const brightness =
    0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b)
  return 1.05 / (brightness + 0.05)
}

export function pressedColor([r, g, b]: RGB): RGB {
  const mix = (channel: number) => channel * 0.85 + 255 * 0.15
  return [mix(r), mix(g), mix(b)]
}

function hex(rgb: RGB) {
  return (
    "#" +
    rgb
      .map((channel) => channel.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  )
}

function sample(id: "A" | "B", name: string, rest: RGB) {
  const [r, g, b] = pressedColor(rest)
  const pressed = [Math.round(r), Math.round(g), Math.round(b)] as const
  return {
    id,
    name,
    rest: hex(rest),
    pressed: hex(pressed),
    restRatio: whiteContrast(rest),
    pressedRatio: whiteContrast(pressed),
  }
}

export const buttonSamples = [
  sample("A", "기존", [0, 132, 255]),
  sample("B", "대비 보완", [0, 97, 188]),
] as const
