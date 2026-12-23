"use client"

import { useState } from "react"
import { ArrowUpRight, Bookmark } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Toggle } from "@/components/ui/toggle"

export default function Example({
  size = "sm",
}: { size?: "sm" | "default" } = {}) {
  const [open, setOpen] = useState(false)
  return (
    <Card size={size} className="w-full max-w-64">
      <CardHeader>
        <CardTitle>컴포넌트 가이드</CardTitle>
        <CardDescription>12월 23일 수정</CardDescription>
        <CardAction>
          <Toggle aria-label="저장" size="sm" className="rounded-full">
            <Bookmark />
          </Toggle>
        </CardAction>
      </CardHeader>
      <CardFooter>
        <Button
          type="button"
          size="sm"
          variant="secondary"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? "미리보기 닫기" : "문서 미리보기"}
          <ArrowUpRight aria-hidden />
        </Button>
      </CardFooter>
      {open && (
        <CardContent className="text-xs leading-5 text-muted-foreground">
          자주 쓰는 버튼과 입력 예제를 한곳에서 확인해요.
        </CardContent>
      )}
    </Card>
  )
}
