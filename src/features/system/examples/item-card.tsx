"use client"

import { useState } from "react"
import { Bookmark, Ellipsis, FileText } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { ItemCard } from "@/components/ui/display"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export default function Example({
  title = "제주 여행 계획 및 일정표.pdf",
}: { title?: string } = {}) {
  const [saved, setSaved] = useState(false)
  const [offline, setOffline] = useState(false)
  return (
    <div className="w-full max-w-80">
      <ItemCard
        title={
          <Dialog>
            <DialogTrigger className="line-clamp-2 rounded text-left underline-offset-2 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring">
              {title}
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle className="[overflow-wrap:anywhere]">
                  {title}
                </DialogTitle>
                <DialogDescription>
                  PDF · 2.4MB · 12월 23일 수정
                </DialogDescription>
              </DialogHeader>
              <ol className="grid gap-2 text-sm">
                <li>첫째 날 · 제주 시내 산책</li>
                <li>둘째 날 · 동쪽 해안길 따라 걷기</li>
              </ol>
            </DialogContent>
          </Dialog>
        }
        description={offline ? "2.4MB · 오프라인" : "2.4MB · 12월 23일"}
        media={<FileText aria-hidden />}
        action={
          <div className="flex shrink-0 items-center gap-0.5">
            <Button
              size="icon-sm"
              variant={saved ? "secondary" : "ghost"}
              aria-label={saved ? "저장됨" : "저장"}
              aria-pressed={saved}
              onClick={() => setSaved(!saved)}
            >
              <Bookmark className={saved ? "fill-current" : undefined} />
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="icon-sm" variant="ghost" aria-label="파일 더보기">
                  <Ellipsis />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuCheckboxItem
                  checked={offline}
                  onCheckedChange={(next) => setOffline(next === true)}
                >
                  오프라인에서 보기
                </DropdownMenuCheckboxItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        }
      />
    </div>
  )
}
