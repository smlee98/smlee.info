"use client"

import { Search } from "lucide-react"

import { Kbd, KbdGroup } from "@/components/ui/kbd"

export default function Example() {
  return (
    <div className="flex items-center gap-2 text-sm">
      <Search className="size-4 text-muted-foreground" />
      검색
      <KbdGroup aria-label="Command K" className="ms-3">
        <Kbd>⌘</Kbd>
        <Kbd>K</Kbd>
      </KbdGroup>
      <span className="text-xs text-muted-foreground">또는</span>
      <KbdGroup>
        <Kbd>Ctrl</Kbd>
        <Kbd>K</Kbd>
      </KbdGroup>
    </div>
  )
}
