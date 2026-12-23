"use client"

import { Switch } from "@/components/ui/switch"

export default function Example({
  size = "default",
}: { size?: "default" | "sm" | "lg" } = {}) {
  return (
    <div className="grid w-full max-w-56 gap-1">
      <label className="flex cursor-pointer items-center justify-between gap-3 py-2 text-sm font-medium">
        새 댓글 알림
        <Switch size={size} defaultChecked />
      </label>
      <label className="flex cursor-pointer items-center justify-between gap-3 text-sm font-medium">
        이메일 요약
        <Switch size="sm" />
      </label>
    </div>
  )
}
