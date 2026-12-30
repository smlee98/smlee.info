"use client"

import { Response } from "@/components/sml/streaming-text"

export default function Example({
  pace = "차분하게",
  ...props
}: Omit<NonNullable<React.ComponentProps<typeof Response>>, "initial"> = {}) {
  return <Response {...props} pace={pace} />
}
