import { X } from "lucide-react"

import { Button } from "@/components/ui/button"

export function CloseButton(
  props: Omit<React.ComponentProps<typeof Button>, "asChild">
) {
  return (
    <Button
      type="button"
      aria-label="닫기"
      size="icon-sm"
      variant="ghost"
      {...props}
    >
      {props.children ?? <X />}
    </Button>
  )
}
