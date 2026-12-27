"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { haptic } from "@/registry/lib/haptic"

export default function HapticDemo() {
  const [supported, setSupported] = useState<boolean>()
  return (
    <div className="flex flex-col items-center gap-6 py-16 pointer-coarse:py-0">
      <Button onClick={() => setSupported(haptic())}>진동 체험하기</Button>
      <p role="status" className="text-center text-sm text-muted-foreground">
        {supported === undefined
          ? "지원되는 모바일 기기에서 느낄 수 있어요"
          : supported
            ? "기기 설정에 따라 진동이 다를 수 있어요"
            : "이 기기에서는 진동을 지원하지 않아요"}
      </p>
    </div>
  )
}
