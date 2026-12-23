"use client"

import { useState } from "react"

import { Checkbox } from "@/components/ui/checkbox"
import { FieldLegend, FieldSet } from "@/components/ui/field"
import { Switch } from "@/components/ui/switch"

export default function Example() {
  const [enabled, setEnabled] = useState(true)
  return (
    <div className="grid w-full max-w-56 gap-3">
      <label className="flex items-center justify-between gap-2 text-sm">
        알림 받기
        <Switch size="sm" checked={enabled} onCheckedChange={setEnabled} />
      </label>
      <FieldSet
        disabled={!enabled}
        className="gap-2 rounded-xl border border-border/70 px-3 pb-3 disabled:opacity-50"
      >
        <FieldLegend className="px-1">알림 채널</FieldLegend>
        {["앱 알림", "이메일"].map((channel) => (
          <label key={channel} className="flex items-center gap-2 text-sm">
            <Checkbox disabled={!enabled} defaultChecked />
            {channel}
          </label>
        ))}
      </FieldSet>
    </div>
  )
}
