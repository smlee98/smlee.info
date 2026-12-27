"use client"

import { useState } from "react"
import { Archive, Copy, Ellipsis, Star, Trash2, Undo2 } from "lucide-react"
import { toast } from "sonner"

import { useToastOptions } from "@/hooks/use-toast-options"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export default function Example() {
  const toastOptions = useToastOptions()
  const [pin, setPin] = useState(false)
  const [order, setOrder] = useState("latest")
  const [favorite, setFavorite] = useState(false)
  const [copies, setCopies] = useState(0)
  const [folder, setFolder] = useState<"보관함" | "휴지통" | null>(null)
  const restore = () => {
    setFolder(null)
    toast.success("원래 위치로 돌려놨어요.", toastOptions("restore"))
  }
  return (
    <div className="grid w-full max-w-64 justify-items-start gap-3 rounded-2xl border border-border/70 bg-card p-4">
      <div className="grid min-w-0 gap-1.5">
        <p className="flex items-center gap-1.5 text-sm font-medium">
          {favorite && (
            <Star
              aria-label="즐겨찾기"
              className="size-3.5 fill-current text-amber-500"
            />
          )}
          프로젝트 회의록
        </p>
        {(folder || pin || copies > 0) && (
          <p className="text-xs text-muted-foreground tabular-nums">
            {[folder, pin && "상단 고정", copies > 0 && "사본 " + copies + "개"]
              .filter(Boolean)
              .join(" · ")}
          </p>
        )}
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm">
            항목 정리
            <Ellipsis />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="min-w-48">
          {folder ? (
            <DropdownMenuItem onSelect={restore}>
              <Undo2 />
              원래 위치로 복원
            </DropdownMenuItem>
          ) : (
            <>
              <DropdownMenuItem
                onSelect={() => {
                  setFavorite(!favorite)
                  toast.success(
                    favorite
                      ? "즐겨찾기에서 뺐어요."
                      : "즐겨찾기에 추가했어요.",
                    toastOptions("favorite")
                  )
                }}
              >
                <Star />
                {favorite ? "즐겨찾기에서 빼기" : "즐겨찾기에 추가"}
              </DropdownMenuItem>
              <DropdownMenuItem
                onSelect={() => {
                  setCopies((count) => count + 1)
                  toast.success("사본을 만들었어요.", toastOptions("copy"))
                }}
              >
                <Copy />
                복제
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuCheckboxItem checked={pin} onCheckedChange={setPin}>
                상단에 고정
              </DropdownMenuCheckboxItem>
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>정렬</DropdownMenuSubTrigger>
                <DropdownMenuSubContent>
                  <DropdownMenuRadioGroup
                    value={order}
                    onValueChange={setOrder}
                  >
                    <DropdownMenuRadioItem value="latest">
                      최신순
                    </DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="oldest">
                      오래된순
                    </DropdownMenuRadioItem>
                  </DropdownMenuRadioGroup>
                </DropdownMenuSubContent>
              </DropdownMenuSub>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onSelect={() => {
                  setFolder("보관함")
                  toast.success("보관함으로 옮겼어요.", toastOptions("archive"))
                }}
              >
                <Archive />
                보관
              </DropdownMenuItem>
              <DropdownMenuItem
                variant="destructive"
                onSelect={() => {
                  setFolder("휴지통")
                  toast.success("휴지통으로 옮겼어요.", toastOptions("trash"))
                }}
              >
                <Trash2 />
                휴지통으로 이동
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
