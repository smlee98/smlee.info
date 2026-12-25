"use client"

import { useId, useState } from "react"
import { Archive, FileText } from "lucide-react"
import { toast } from "sonner"

import { useToastOptions } from "@/hooks/use-toast-options"
import { Button } from "@/components/ui/button"
import { Toaster } from "@/components/ui/sonner"

export default function Example({
  position = "bottom-center",
}: { position?: "bottom-center" | "top-center" } = {}) {
  const toasterId = useId()
  const toastOptions = useToastOptions()
  const [archived, setArchived] = useState(false)
  function restore() {
    setArchived(false)
    toast.success("보관을 취소했어요", {
      ...toastOptions(),
      toasterId,
      position,
      description: undefined,
      action: undefined,
    })
  }

  return (
    <>
      <Toaster
        className="ui-toast-demo"
        id={toasterId}
        position={position}
        closeButton={position === "bottom-center"}
      />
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
            toast.success("보관했어요", {
              ...toastOptions(),
              toasterId,
              position,
              description: "보관함에서 다시 찾을 수 있어요.",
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
    </>
  )
}
