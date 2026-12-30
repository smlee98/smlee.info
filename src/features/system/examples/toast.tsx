"use client"

import { SaveNotice } from "@/components/sml/toast"

export default function Example({
  position = "bottom-center",
  ...props
}: Omit<NonNullable<React.ComponentProps<typeof SaveNotice>>, "initial"> = {}) {
  return <SaveNotice {...props} position={position} />
}
