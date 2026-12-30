"use client"

import { MovingText } from "@/components/sml/text-flip"

export default function Example({
  words,
  interval,
}: { words?: string; interval?: string } = {}) {
  return <MovingText words={words} interval={interval} />
}
