"use client"

import { MovingText } from "@/components/sml/text-flip"

export default function Example({
  direction = "forward",
  ...props
}: Omit<NonNullable<React.ComponentProps<typeof MovingText>>, "initial"> = {}) {
  return <MovingText {...props} direction={direction} initial="marquee" />
}
