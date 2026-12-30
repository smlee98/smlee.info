"use client"

import { EditDialog } from "@/components/sml/modal"

export default function Example(
  props: Omit<
    NonNullable<React.ComponentProps<typeof EditDialog>>,
    "initial"
  > = {}
) {
  return <EditDialog {...props} initial="draft" />
}
