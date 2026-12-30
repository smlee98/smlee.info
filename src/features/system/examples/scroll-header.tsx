"use client"

import { Article } from "@/components/sml/floating-toc"

export default function Example({
  progress = true,
  ...props
}: Omit<NonNullable<React.ComponentProps<typeof Article>>, "initial"> = {}) {
  return <Article {...props} progress={progress} initial="header" />
}
