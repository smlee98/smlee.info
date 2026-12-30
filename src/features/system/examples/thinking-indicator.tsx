"use client"

import { Response } from "@/components/sml/streaming-text"

export default function Example({
  label,
  speed = "1",
}: { label?: string; speed?: string } = {}) {
  return <Response initial="thinking" label={label} speed={Number(speed)} />
}
