"use client"

import { MovingText } from "@/components/sml/text-flip"

export default function Example({
  unit = "line",
  ...props
}: Omit<NonNullable<React.ComponentProps<typeof MovingText>>, "initial"> = {}) {
  return <MovingText {...props} unit={unit} initial="reveal" />
}
