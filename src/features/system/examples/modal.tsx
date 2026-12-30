"use client"

import { EditDialog } from "@/components/sml/modal"

export default function Example({
  backdrop = "opaque",
  width = 360,
  placement = "center",
  ...props
}: Omit<NonNullable<React.ComponentProps<typeof EditDialog>>, "initial"> = {}) {
  return (
    <EditDialog
      {...props}
      backdrop={backdrop}
      width={width}
      placement={placement}
    />
  )
}
