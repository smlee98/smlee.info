"use client"

import { useEffect, useState } from "react"

import { Button } from "@/components/ui/button"
import { Widget } from "@/components/ui/display"

export default function Example() {
  const [status, setStatus] = useState<"ready" | "error" | "loading">("ready")
  useEffect(() => {
    if (status !== "loading") return
    const id = window.setTimeout(() => setStatus("ready"), 520)
    return () => window.clearTimeout(id)
  }, [status])
  return (
    <div className="w-full max-w-68 [&_[role=alert]]:min-h-14 [&_[role=status]]:min-h-14">
      <Widget
        title="오늘의 작업"
        status={status}
        action={
          <Button
            variant="secondary"
            size="xs"
            disabled={status === "loading"}
            onClick={() => setStatus(status === "error" ? "loading" : "error")}
          >
            {status === "error"
              ? "다시 시도"
              : status === "loading"
                ? "불러오는 중"
                : "오류 확인"}
          </Button>
        }
      >
        <div className="flex min-h-14 flex-col justify-center gap-2">
          <p className="text-xs leading-5 text-muted-foreground">
            할 일 5개 중 3개를 완료했어요.
          </p>
          <div className="flex gap-1" aria-hidden>
            {[0, 1, 2, 3, 4].map((i) => (
              <span
                key={i}
                className={
                  i < 3
                    ? "h-1.5 flex-1 rounded-full bg-[var(--ui-action,var(--primary))]"
                    : "h-1.5 flex-1 rounded-full bg-muted"
                }
              />
            ))}
          </div>
        </div>
      </Widget>
    </div>
  )
}
