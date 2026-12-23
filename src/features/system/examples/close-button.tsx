"use client"

import { useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { CloseButton } from "@/components/ui/close-button"

export default function Example() {
  const [open, setOpen] = useState(true)
  const trigger = useRef<HTMLButtonElement>(null)
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-card px-3 py-2 text-sm shadow-xs">
      {open && <span className="ps-1">변경 사항을 저장했어요.</span>}
      <Button
        className={open ? "hidden" : undefined}
        ref={trigger}
        variant="outline"
        onClick={() => setOpen(true)}
      >
        안내 다시 보기
      </Button>
      {open && (
        <CloseButton
          className="bg-foreground/5"
          onClick={() => {
            setOpen(false)
            requestAnimationFrame(() => trigger.current?.focus())
          }}
        />
      )}
    </div>
  )
}
