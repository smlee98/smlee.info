"use client"

import { Users } from "lucide-react"

import { Surface } from "@/components/ui/surface"

export default function Example() {
  return (
    <Surface className="w-full max-w-68 space-y-3 border border-border/70">
      <div className="space-y-1">
        <h3 className="font-semibold">공유 범위</h3>
        <p className="text-xs leading-5 text-muted-foreground">
          이 문서에 접근할 수 있는 사람
        </p>
      </div>
      <Surface
        level="secondary"
        className="flex flex-wrap items-center justify-between gap-2 rounded-xl p-2.5"
      >
        <span className="flex items-center gap-2 text-xs font-medium">
          <Users className="size-4 text-muted-foreground" aria-hidden />
          우리 팀 전체
        </span>
        <Surface level="tertiary" className="rounded-lg px-2 py-1 text-xs">
          편집 가능
        </Surface>
      </Surface>
    </Surface>
  )
}
