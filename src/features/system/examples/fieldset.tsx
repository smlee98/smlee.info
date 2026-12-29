"use client"

import { useState } from "react"

import { Checkbox } from "@/components/ui/checkbox"
import { FieldLegend, FieldSet } from "@/components/ui/field"
import { Switch } from "@/components/sml/switch"

export default function Example() {
  const [enabled, setEnabled] = useState(true)
  return (
    <div className="grid w-full max-w-56 gap-3">
      <label className="flex min-h-9 cursor-pointer items-center justify-between gap-2 text-sm font-medium pointer-coarse:min-h-11">
        알림 받기
        <Switch checked={enabled} onCheckedChange={setEnabled} />
      </label>
      <FieldSet
        disabled={!enabled}
        className="gap-0.5 rounded-2xl border border-border/70 px-3 pb-2 disabled:opacity-50"
      >
        <FieldLegend className="px-1 text-sm font-semibold">
          알림 채널
        </FieldLegend>
        {["앱 알림", "이메일"].map((channel) => (
          <label
            key={channel}
            className="flex min-h-9 cursor-pointer items-center gap-2.5 px-1 text-sm pointer-coarse:min-h-11"
          >
            <Checkbox disabled={!enabled} defaultChecked />
            {channel}
          </label>
        ))}
      </FieldSet>
    </div>
  )
}
