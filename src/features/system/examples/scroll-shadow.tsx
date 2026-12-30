"use client"

import { Article } from "@/components/sml/floating-toc"

export default function Example(
  props: Omit<NonNullable<React.ComponentProps<typeof Article>>, "initial"> = {}
) {
  return <Article {...props} initial="shadow" />
}
