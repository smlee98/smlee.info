"use client"

import { useState } from "react"
import { ArrowUpRight, Layers3, Menu } from "lucide-react"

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

const descriptions = {
  홈: "새 문서와 최근 작업을 찾아요.",
  블로그: "만들면서 배운 내용을 기록해요.",
  컴포넌트: "화면을 만드는 재사용 UI를 살펴봐요.",
}
type Section = keyof typeof descriptions
const sections = Object.keys(descriptions) as Section[]

export default function Example() {
  const [section, select] = useState<Section>("컴포넌트")
  return (
    <div className="@container/nav w-full max-w-md rounded-2xl border border-border/70 bg-popover shadow-(--ui-shadow-card)">
      <nav
        aria-label="사이트 메뉴"
        className="flex min-h-12 flex-wrap items-center gap-x-1 border-b border-border/70 px-2"
      >
        <button
          type="button"
          onClick={() => select("홈")}
          aria-current={section === "홈" ? "page" : undefined}
          className="me-auto flex min-h-8 items-center gap-1.5 rounded-lg px-1.5 text-sm font-semibold hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring aria-[current=page]:text-[var(--ui-secondary-fg,var(--foreground))]"
        >
          <Layers3 className="size-4" aria-hidden />
          Studio
        </button>
        {sections
          .filter((label) => label !== "홈")
          .map((label) => (
            <button
              type="button"
              key={label}
              onClick={() => select(label)}
              aria-current={section === label ? "page" : undefined}
              className="hidden min-h-8 rounded-lg px-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring aria-[current=page]:bg-muted aria-[current=page]:text-foreground motion-reduce:transition-none @min-[22rem]/nav:inline-flex @min-[22rem]/nav:items-center"
            >
              {label}
            </button>
          ))}
        <Sheet>
          <SheetTrigger asChild>
            <Button
              className="@min-[22rem]/nav:hidden"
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
                예제에서 둘러볼 페이지를 골라요.
              </SheetDescription>
            </SheetHeader>
            <div className="grid gap-1 px-4">
              {sections.map((label) => (
                <SheetClose asChild key={label}>
                  <button
                    type="button"
                    onClick={() => select(label)}
                    className="flex min-h-11 items-center justify-between gap-2 rounded-xl px-3 text-start text-sm hover:bg-muted/60 focus-visible:outline-2 focus-visible:outline-ring aria-[current=page]:bg-muted"
                    aria-current={section === label ? "page" : undefined}
                  >
                    {label}
                    <ArrowUpRight className="size-3.5" aria-hidden />
                  </button>
                </SheetClose>
              ))}
            </div>
          </SheetContent>
        </Sheet>
      </nav>
      <div
        role="status"
        className="grid min-h-20 content-center gap-1 px-3 py-2.5"
      >
        <p className="text-sm font-semibold">{section} 미리보기</p>
        <p className="text-xs leading-5 text-muted-foreground">
          {descriptions[section]}
        </p>
      </div>
    </div>
  )
}
