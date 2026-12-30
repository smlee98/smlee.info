"use client"

import { useState } from "react"

import { usePendingFocus } from "@/hooks/use-pending-focus"
import { useSingleRequest } from "@/hooks/use-single-request"
import { Widget } from "@/components/ui/display"
import { Button } from "@/components/sml/button"

export type Snapshot = { time: string; done: number; total: number }

export function DailyWork({ load }: { load?: () => Promise<Snapshot> } = {}) {
  const [data, setData] = useState<Snapshot>({
    time: "09:40",
    done: 3,
    total: 5,
  })
  const [failed, setFailed] = useState(false)
  const { pending, run } = useSingleRequest()
  const rememberFocus = usePendingFocus(pending)
  async function refresh() {
    const result = await run(async () => {
      if (load) return load()
      await new Promise((resolve) => setTimeout(resolve, 520))
      if (!failed && data.done === 3) throw new Error("연결이 끊겼어요.")
      const [h, m] = data.time.split(":").map(Number)
      const time = new Date(2000, 0, 1, h, m + 5)
      return {
        time:
          String(time.getHours()).padStart(2, "0") +
          ":" +
          String(time.getMinutes()).padStart(2, "0"),
        done: Math.min(data.done + 1, data.total),
        total: data.total,
      }
    })
    if (!result) return
    setFailed(!result.ok)
    if (result.ok) setData(result.value)
  }
  return (
    <div className="w-full max-w-80">
      <Widget
        title="오늘의 작업"
        keepContent
        status={pending ? "loading" : failed ? "error" : "ready"}
        action={
          <Button
            variant="secondary"
            size="default"
            disabled={pending}
            onClick={(e) => {
              rememberFocus(e.currentTarget)
              void refresh()
            }}
          >
            {failed ? "다시 시도" : "새로고침"}
          </Button>
        }
      >
        <div className="grid gap-2 pb-2">
          <span className="text-xs text-muted-foreground tabular-nums">
            {data.time} 기준
          </span>
          <p className="text-sm">
            {data.total
              ? "할 일 " +
                data.total +
                "개 중 " +
                data.done +
                "개를 완료했어요."
              : "오늘은 할 일이 없어요."}
          </p>
          {data.total > 0 && (
            <div className="flex gap-1" aria-hidden>
              {Array.from({ length: data.total }, (_, i) => (
                <span
                  key={i}
                  className={
                    i < data.done
                      ? "h-1.5 flex-1 rounded-full bg-[var(--ui-action,var(--primary))]"
                      : "h-1.5 flex-1 rounded-full bg-muted"
                  }
                />
              ))}
            </div>
          )}
        </div>
      </Widget>
    </div>
  )
}
