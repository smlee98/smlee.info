"use client"

import { Track } from "@/components/sml/audio-player"

export default function Example(
  props: Omit<NonNullable<React.ComponentProps<typeof Track>>, "initial"> = {}
) {
  return <Track {...props} initial="wave" />
}
