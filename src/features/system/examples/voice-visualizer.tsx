"use client"

import { Dictation } from "@/components/sml/speech-input"

export default function Example(
  props: Omit<
    NonNullable<React.ComponentProps<typeof Dictation>>,
    "initial"
  > = {}
) {
  return <Dictation {...props} initial="wave" />
}
