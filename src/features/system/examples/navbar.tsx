"use client"

import { useState } from "react"
import { Menu } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

export default function Example() {
  const [section, select] = useState("컴포넌트")
  return (
    <nav
      aria-label="사이트 메뉴"
      className="grid w-full max-w-md gap-1 rounded-2xl bg-popover p-2 ring-1 ring-border"
    >
      <div className="flex w-full items-center justify-between px-1 py-1">
        <button
          type="button"
          onClick={() => select("홈")}
          aria-current={section === "홈" ? "page" : undefined}
          className="rounded-sm px-1 text-sm font-semibold"
        >
          Studio
        </button>
        <button
          type="button"
          onClick={() => select("블로그")}
          aria-current={section === "블로그" ? "page" : undefined}
          className="rounded-sm px-1 text-sm text-muted-foreground aria-current:font-semibold aria-current:text-foreground"
        >
          블로그
        </button>
        <button
          type="button"
          onClick={() => select("컴포넌트")}
          aria-current={section === "컴포넌트" ? "page" : undefined}
          className="hidden rounded-sm px-1 text-sm text-muted-foreground aria-current:font-semibold aria-current:text-foreground sm:block"
        >
          컴포넌트
        </button>
        <Sheet>
          <SheetTrigger asChild>
            <Button
              className="sm:hidden"
              size="icon-sm"
              variant="ghost"
              aria-label="메뉴 열기"
            >
              <Menu />
            </Button>
          </SheetTrigger>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>Studio</SheetTitle>
              <SheetDescription>
                예제 안에서 메뉴를 바꿔 보세요.
              </SheetDescription>
            </SheetHeader>
            <div className="grid gap-2 px-4">
              {["홈", "블로그", "컴포넌트"].map((label) => (
                <SheetClose asChild key={label}>
                  <button
                    type="button"
                    onClick={() => select(label)}
                    className="rounded-xl p-2 hover:bg-muted"
                    aria-current={section === label ? "page" : undefined}
                  >
                    {label}
                  </button>
                </SheetClose>
              ))}
            </div>
          </SheetContent>
        </Sheet>
      </div>
      <p
        role="status"
        className="border-t px-2 pt-2 pb-1 text-xs text-muted-foreground"
      >
        {section} 미리보기
      </p>
    </nav>
  )
}
