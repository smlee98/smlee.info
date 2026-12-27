"use client"

import { useId, useState } from "react"
import { Bookmark, ChevronDown, Ellipsis } from "lucide-react"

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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Toggle } from "@/components/ui/toggle"

export default function Example({
  size = "sm",
}: { size?: "sm" | "default" } = {}) {
  const [open, setOpen] = useState(false)
  const [large, setLarge] = useState(false)
  const preview = useId()
  const textSize = large ? "text-base leading-7" : "text-sm leading-6"
  return (
    <Card size={size} className="w-full max-w-72">
      <CardHeader>
        <CardTitle>
          <Dialog>
            <DialogTrigger
              type="button"
              className="rounded-md py-0.5 text-left font-semibold underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
            >
              컴포넌트 가이드
            </DialogTrigger>
            <DialogContent className="max-w-sm">
              <DialogHeader>
                <DialogTitle>컴포넌트 가이드</DialogTitle>
                <DialogDescription>12월 23일 수정</DialogDescription>
              </DialogHeader>
              <div className={textSize}>
                <h3 className="font-semibold">버튼</h3>
                <p>
                  ‘확인’보다 ‘초안 저장’처럼 누른 뒤 달라지는 점을 알려 주세요.
                </p>
                <h3 className="mt-4 font-semibold">입력</h3>
                <p>
                  입력한 내용에 가려지지 않도록 항목 이름은 입력란 위에 적어
                  주세요.
                </p>
              </div>
            </DialogContent>
          </Dialog>
        </CardTitle>
        <CardDescription className="text-xs">12월 23일 수정</CardDescription>
        <CardAction className="flex gap-1">
          <Toggle aria-label="저장" size="sm" className="rounded-full">
            <Bookmark />
          </Toggle>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                aria-label="문서 메뉴"
                size="icon-sm"
                variant="ghost"
              >
                <Ellipsis />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuCheckboxItem
                checked={large}
                onCheckedChange={(value) => setLarge(value === true)}
              >
                큰 글자로 보기
              </DropdownMenuCheckboxItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </CardAction>
      </CardHeader>
      <CardFooter>
        <Button
          type="button"
          size="sm"
          variant="secondary"
          aria-expanded={open}
          aria-controls={open ? preview : undefined}
          onClick={() => setOpen(!open)}
        >
          {open ? "미리보기 닫기" : "문서 미리보기"}
          <ChevronDown
            aria-hidden
            className={open ? "rotate-180" : undefined}
          />
        </Button>
      </CardFooter>
      {open && (
        <CardContent
          id={preview}
          className={textSize + " text-muted-foreground"}
        >
          자주 쓰는 버튼과 입력 예제를 한곳에서 확인해요.
        </CardContent>
      )}
    </Card>
  )
}
