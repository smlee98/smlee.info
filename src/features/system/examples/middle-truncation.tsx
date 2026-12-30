"use client"

import { TypeSample } from "@/components/sml/typography"

export default function Example({
  width,
  ellipsis,
}: { width?: string; ellipsis?: string } = {}) {
  return <TypeSample initial="filename" width={width} ellipsis={ellipsis} />
}
