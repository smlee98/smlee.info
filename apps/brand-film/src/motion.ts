import { Easing, interpolate, spring } from "remotion"

export const step = (t: number, a: number, b: number) =>
  interpolate(t, [a, b], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.65, 0, 0.35, 1),
  })
export const land = (t: number, start: number) =>
  spring({
    frame: (t - start) * 60,
    fps: 60,
    config: { mass: 1, damping: 21, stiffness: 178 },
    durationInFrames: 47,
  })
export const pulse = (t: number, a: number, b: number, c: number) =>
  step(t, a, b) - step(t, b, c)
