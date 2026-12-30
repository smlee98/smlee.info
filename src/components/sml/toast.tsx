"use client"

import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"

import { useToastOptions } from "@/hooks/use-toast-options"
import { CheckResult } from "@/components/ui/lab-feedback"
import { Button } from "@/components/sml/button"

export function SaveNotice({
  position = "bottom-center",
  variant = "ring",
  initial = "save",
}: {
  position?: "bottom-center" | "top-center"
  variant?: "ring" | "pop"
  initial?: "save" | "check"
} = {}) {
  const [saved, setSaved] = useState(initial === "check")
  const [busy, setBusy] = useState(false)
  const [replay, setReplay] = useState(0)
  const options = useToastOptions()
  const notice = useRef<string | number>(undefined)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(
    () => () => {
      clearTimeout(timer.current)
      if (notice.current !== undefined) toast.dismiss(notice.current)
    },
    []
  )
  function restore() {
    setSaved(false)
    if (notice.current !== undefined) toast.dismiss(notice.current)
    toast.success("보관을 취소했어요.", { ...options("undo"), position })
  }
  function save() {
    if (busy) return
    setBusy(true)
    const config = { ...options("save"), position }
    notice.current = toast.loading("여행 계획을 저장하고 있어요.", config)
    timer.current = setTimeout(() => {
      setBusy(false)
      setSaved(true)
      toast.success("여행 계획을 보관했어요.", {
        ...config,
        icon: (
          <span className="grid size-5 place-items-center [&_svg]:size-5">
            <CheckResult variant={variant} />
          </span>
        ),
        duration: 6500,
        action: { label: "되돌리기", onClick: () => restore() },
      })
    }, 800)
  }
  return (
    <div className="grid w-full max-w-72 gap-4">
      <div className="flex items-center justify-between gap-2">
        <div className="grid gap-1">
          <strong className="text-lg">여행 계획</strong>
          <span className="text-[13px] text-muted-foreground">
            {saved ? "보관함" : "내 문서"}
          </span>
        </div>
        {initial === "check" && saved && (
          <div className={replay ? undefined : "[&_*]:animate-none!"}>
            <CheckResult key={replay} variant={variant} />
          </div>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button
          variant={saved ? "secondary" : "default"}
          loading={busy}
          onClick={saved ? restore : save}
        >
          {saved ? "되돌리기" : "저장하고 보관"}
        </Button>
        {initial === "check" && saved && (
          <Button
            variant="ghost"
            onClick={() => setReplay((n) => n + 1)}
            className="motion-reduce:hidden [[data-ui-motion=reduce]_&]:hidden"
          >
            모션 재생
          </Button>
        )}
      </div>
    </div>
  )
}
