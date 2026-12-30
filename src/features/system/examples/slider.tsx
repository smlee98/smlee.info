"use client"

import { SliderExample } from "@/components/sml/slider-examples"

export default function Example({
  step = 1,
  disabled = false,
  ...props
}: NonNullable<React.ComponentProps<typeof SliderExample>> = {}) {
  return <SliderExample {...props} step={step} disabled={disabled} />
}
