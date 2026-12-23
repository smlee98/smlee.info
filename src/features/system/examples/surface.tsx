"use client"

import { Surface } from "@/components/ui/surface"

export default function Example() {
  return (
    <Surface className="w-full max-w-64 space-y-3 font-medium">
      공유 범위
      <Surface
        level="secondary"
        className="flex items-center justify-between rounded-xl p-3"
      >
        내 팀
        <Surface level="tertiary" className="rounded-lg px-2 py-1 text-xs">
          편집 가능
        </Surface>
      </Surface>
    </Surface>
  )
}
