"use client"

import { AccordionExample } from "@/components/sml/accordion-examples"

export default function Example({
  appearance = "box",
  ...props
}: NonNullable<React.ComponentProps<typeof AccordionExample>> = {}) {
  return <AccordionExample {...props} appearance={appearance} />
}
