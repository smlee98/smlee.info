"use client"

import Link from "next/link"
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
  return (
    <nav
      aria-label="사이트 메뉴"
      className="flex w-full max-w-md items-center justify-between rounded-2xl bg-popover px-3 py-2 ring-1 ring-border"
    >
      <Link href="/" className="text-sm font-semibold">
        Studio
      </Link>
      <Link href="/blog" className="text-sm text-muted-foreground">
        블로그
      </Link>
      <Link
        href="/components"
        aria-current="page"
        className="hidden text-sm font-semibold sm:block"
      >
        컴포넌트
      </Link>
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
            <SheetDescription>다른 페이지로 이동해요.</SheetDescription>
          </SheetHeader>
          <div className="grid gap-2 px-4">
            {[
              ["홈", "/"],
              ["블로그", "/blog"],
              ["컴포넌트", "/components"],
            ].map(([label, url]) => (
              <SheetClose asChild key={url}>
                <Link
                  href={url as "/" | "/blog" | "/components"}
                  className="rounded-xl p-2 hover:bg-muted"
                  aria-current={url === "/components" ? "page" : undefined}
                >
                  {label}
                </Link>
              </SheetClose>
            ))}
          </div>
        </SheetContent>
      </Sheet>
    </nav>
  )
}
