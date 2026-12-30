"use client"

import { useState } from "react"
import { BellRing, Mail } from "lucide-react"

import { PropertyTable } from "@/components/ui/table"
import { Switch } from "@/components/sml/switch"

export function SwitchExample({
  size = "default",
  comments = true,
  digest = false,
  disabled = false,
  onEdit,
}: {
  size?: "default" | "sm" | "lg"
  comments?: boolean
  digest?: boolean
  disabled?: boolean
  onEdit?: (next: { comments: boolean } | { digest: boolean }) => void
} = {}) {
  const [live, setLive] = useState(comments)
  const [daily, setDaily] = useState(digest)
  const alerts = onEdit ? comments : live
  const summary = onEdit ? digest : daily
  return (
    <div className="grid w-full max-w-72 gap-2.5">
      <label className="flex cursor-pointer items-center gap-3">
        <span
          aria-hidden
          className="grid size-10 shrink-0 place-items-center rounded-[14px] transition-colors motion-reduce:transition-none"
          style={{
            backgroundColor: alerts
              ? "color-mix(in oklch, var(--show-accent, #0073e6) 12%, transparent)"
              : "var(--muted)",
            color: alerts
              ? "var(--show-accent, #0073e6)"
              : "var(--muted-foreground)",
          }}
        >
          <BellRing
            key={String(alerts)}
            size={19}
            className={
              alerts
                ? "motion-safe:animate-in motion-safe:duration-200 motion-safe:zoom-in-50"
                : ""
            }
          />
        </span>
        <span className="grid min-w-0 grow gap-0.5 text-[15px] font-semibold">
          새 댓글 알림
          <span
            aria-hidden
            className="text-[13px] font-normal text-muted-foreground"
          >
            {alerts ? "바로 받아요" : "알림 꺼짐"}
          </span>
        </span>
        <Switch
          aria-label="새 댓글 알림"
          size={size}
          disabled={disabled}
          checked={alerts}
          onCheckedChange={(comments) => {
            setLive(comments)
            onEdit?.({ comments })
          }}
        />
      </label>
      <label className="flex cursor-pointer items-center gap-3">
        <span
          aria-hidden
          className="grid size-10 shrink-0 place-items-center rounded-[14px] bg-muted text-muted-foreground"
          style={
            summary
              ? {
                  color: "var(--show-accent, #0073e6)",
                  backgroundColor:
                    "color-mix(in oklch, currentColor 12%, transparent)",
                }
              : undefined
          }
        >
          <Mail size={19} />
        </span>
        <span className="grid min-w-0 grow gap-0.5 text-[15px] font-semibold">
          이메일 요약
          <span
            aria-hidden
            className="text-[13px] font-normal text-muted-foreground"
          >
            {summary ? "매일 오전 9시" : "받지 않아요"}
          </span>
        </span>
        <Switch
          aria-label="이메일 요약"
          size={size}
          disabled={disabled}
          checked={summary}
          onCheckedChange={(digest) => {
            setDaily(digest)
            onEdit?.({ digest })
          }}
        />
      </label>
    </div>
  )
}

export function CellSwitchExample() {
  return (
    <PropertyTable
      subject="문서"
      property="공개 상태"
      rows={["프로젝트 소개", "디자인 원칙"].map((label, i) => ({
        label,
        control: (
          <label className="flex min-h-11 w-fit cursor-pointer items-center pe-3">
            <Switch
              aria-label={label + " 공개 상태"}
              defaultChecked={i === 0}
            />
          </label>
        ),
      }))}
    />
  )
}
