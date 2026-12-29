"use client"

import { useEffect, useState } from "react"

import { usePendingFocus } from "@/hooks/use-pending-focus"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/sml/skeleton"

export default function Example({ delay = 1250 }: { delay?: number } = {}) {
  const [busy, setBusy] = useState(false)
  const [show, setShow] = useState(false)
  const rememberFocus = usePendingFocus(busy)
  useEffect(() => {
    if (!busy) return
    const reveal = setTimeout(() => setShow(true), 160)
    const done = setTimeout(() => {
      setShow(false)
      setBusy(false)
    }, delay)
    return () => {
      clearTimeout(reveal)
      clearTimeout(done)
    }
  }, [busy, delay])
  return (
    <div className="grid w-52 gap-4 [--lab-skeleton-repetitions:1]">
      <div className="flex h-10 items-center gap-3" aria-busy={busy}>
        {show ? (
          <>
            <Skeleton className="size-10 rounded-full" />
            <div className="grid gap-2">
              <Skeleton className="h-3 w-28" />
              <Skeleton className="h-3 w-20" />
            </div>
          </>
        ) : (
          <>
            <span className="grid size-10 place-items-center rounded-full bg-muted text-foreground">
              민
            </span>
            <div className="text-sm">
              이승민
              <p className="text-xs text-muted-foreground">프론트엔드 개발자</p>
            </div>
          </>
        )}
      </div>
      <Button
        variant="outline"
        size="sm"
        disabled={busy}
        onClick={(event) => {
          rememberFocus(event.currentTarget)
          setBusy(true)
        }}
      >
        {show ? "불러오는 중…" : "다시 불러오기"}
      </Button>
    </div>
  )
}
