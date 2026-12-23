"use client"

import { ArrowUpRight, Bookmark } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Toggle } from "@/components/ui/toggle"

export default function Example({
  size = "sm",
}: { size?: "sm" | "default" } = {}) {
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
        <Button asChild size="sm" variant="secondary">
          <a href="?component=button">
            문서 열기
            <ArrowUpRight />
          </a>
        </Button>
      </CardFooter>
    </Card>
  )
}
