"use client"

import { Share } from "@/components/sml/pie-chart"

export default function Example(
  props: Omit<NonNullable<React.ComponentProps<typeof Share>>, "initial"> = {}
) {
  return <Share {...props} initial="radial" />
}
