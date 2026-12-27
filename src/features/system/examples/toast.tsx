"use client"

import { useEffect, useRef, useState } from "react"
import { Archive, FileText } from "lucide-react"
import { toast } from "sonner"

import { useToastOptions } from "@/hooks/use-toast-options"
import { Button } from "@/components/ui/button"

export default function Example({
  position = "bottom-center",
}: { position?: "bottom-center" | "top-center" } = {}) {
  const toastOptions = useToastOptions()
  const [archived, setArchived] = useState(false)
  const notice = useRef<string | number>(undefined)
  useEffect(
    () => () => {
      if (notice.current !== undefined) toast.dismiss(notice.current)
    },
    []
  )

  function restore() {
    setArchived(false)
    notice.current = toast.success("보관을 취소했어요", {
      ...toastOptions(),
      position,
      closeButton: false,
      description: undefined,
      action: undefined,
    })
  }

  return (
    <div className="flex w-full max-w-64 items-center gap-2">
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-muted text-muted-foreground">
        <FileText aria-hidden className="size-4" />
      </span>
      <span className="min-w-0 flex-1 truncate text-sm font-medium">
        {archived ? "여행 계획 · 보관함" : "여행 계획"}
      </span>
      <Button
        size="sm"
        variant="secondary"
        onClick={() => {
          if (archived) return restore()
          setArchived(true)
          notice.current = toast.success("보관했어요", {
            ...toastOptions(),
            position,
            closeButton: position === "bottom-center",
            description: "여행 계획을 보관함으로 옮겼어요.",
            action: {
              label: "되돌리기",
              onClick: (event) => {
                event.preventDefault()
                restore()
              },
            },
          })
        }}
      >
        {!archived && <Archive aria-hidden />}
        {archived ? "되돌리기" : "보관"}
      </Button>
    </div>
  )
}
