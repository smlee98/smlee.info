"use client"

import { MovingText } from "@/components/sml/text-flip"

export default function Example({
  message = "한 줄 알림",
  ...props
}: Omit<NonNullable<React.ComponentProps<typeof MovingText>>, "initial"> = {}) {
  return <MovingText {...props} message={message} initial="typing" />
}
