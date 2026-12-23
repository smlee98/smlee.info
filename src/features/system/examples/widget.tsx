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
    <div className="w-full max-w-64">
      <Widget
        title="오늘의 진행 상황"
        status={status}
        action={
          <Button
            variant="ghost"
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
        <p className="text-sm text-muted-foreground">
          할 일 5개 중 3개를 완료했어요.
        </p>
      </Widget>
    </div>
  )
}
