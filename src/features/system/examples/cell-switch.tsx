"use client"

import { Switch } from "@/components/ui/switch"

export default function Example() {
  return (
    <label className="flex w-full max-w-56 items-center justify-between rounded-xl border border-border/70 bg-card px-3 py-2 text-sm">
      공개 상태
      <Switch size="sm" defaultChecked />
    </label>
  )
}
