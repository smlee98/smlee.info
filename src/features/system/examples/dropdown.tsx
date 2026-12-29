"use client"

import { useRef, useState } from "react"
import { Archive, Copy, Ellipsis, Star, Trash2, Undo2 } from "lucide-react"
import { toast } from "sonner"

import { useToastOptions } from "@/hooks/use-toast-options"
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
import { Button } from "@/components/sml/button"

type DocumentRow = {
  id: number
  title: string
  pin: boolean
  favorite: boolean
  folder: "보관함" | "휴지통" | "공유 문서" | null
  previous?: "공유 문서" | null
}

export default function Example() {
  const toastOptions = useToastOptions()
  const nextId = useRef(3)
  const [documents, setDocuments] = useState<DocumentRow[]>([
    {
      id: 2,
      title: "프로젝트 회의록",
      pin: false,
      favorite: false,
      folder: null,
    },
    { id: 1, title: "다음 주 일정", pin: false, favorite: false, folder: null },
  ])
  const [active, setActive] = useState(2)
  const [order, setOrder] = useState("latest")
  const selected = documents.find((doc) => doc.id === active)!
  const { pin, favorite, folder } = selected
  const update = (changes: Partial<DocumentRow>) => {
    setDocuments((rows) =>
      rows.map((row) => (row.id === active ? { ...row, ...changes } : row))
    )
  }
  const restore = () => {
    update({ folder: selected.previous ?? null })
    toast.success("원래 위치로 돌려놨어요.", toastOptions("restore"))
  }
  return (
    <div className="grid w-full max-w-64 justify-items-start gap-3 rounded-2xl border border-border/70 bg-card p-4">
      <div
        className="grid max-h-36 w-full min-w-0 gap-1 overflow-auto"
        role="group"
        aria-label="정리할 문서"
      >
        {[...documents]
          .sort(
            (a, b) =>
              Number(b.pin) - Number(a.pin) ||
              (order === "latest" ? b.id - a.id : a.id - b.id)
          )
          .map((doc) => (
            <button
              key={doc.id}
              type="button"
              aria-pressed={doc.id === active}
              onClick={() => setActive(doc.id)}
              className="flex min-h-10 flex-wrap items-center gap-x-1.5 rounded-lg px-2 py-1.5 text-start text-sm aria-pressed:bg-muted aria-pressed:font-semibold"
            >
              {doc.favorite && (
                <Star
                  aria-label="즐겨찾기"
                  className="size-3.5 fill-current text-amber-500"
                />
              )}
              {doc.title}
              <span className="ms-auto text-xs font-normal text-muted-foreground">
                {[doc.pin && "고정", doc.folder].filter(Boolean).join(" · ")}
              </span>
            </button>
          ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm">
              항목 정리
              <Ellipsis />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="min-w-48">
            {folder === "보관함" || folder === "휴지통" ? (
              <DropdownMenuItem onSelect={restore}>
                <Undo2 />
                원래 위치로 복원
              </DropdownMenuItem>
            ) : (
              <>
                <DropdownMenuItem
                  onSelect={() => {
                    update({ favorite: !favorite })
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
                    const copy = {
                      ...selected,
                      id: nextId.current++,
                      title: selected.title + " 사본",
                      pin: false,
                    }
                    setDocuments((rows) => [copy, ...rows])
                    toast.success("사본을 만들었어요.", toastOptions("copy"))
                  }}
                >
                  <Copy />
                  복제
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuCheckboxItem
                  checked={pin}
                  onCheckedChange={(pin) => update({ pin })}
                >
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
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger>이동</DropdownMenuSubTrigger>
                  <DropdownMenuSubContent>
                    <DropdownMenuItem
                      onSelect={() =>
                        update({ folder: folder ? null : "공유 문서" })
                      }
                    >
                      {folder ? "내 문서" : "공유 문서"}
                    </DropdownMenuItem>
                  </DropdownMenuSubContent>
                </DropdownMenuSub>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onSelect={() => {
                    update({ previous: folder, folder: "보관함" })
                    toast.success(
                      "보관함으로 옮겼어요.",
                      toastOptions("archive")
                    )
                  }}
                >
                  <Archive />
                  보관
                </DropdownMenuItem>
                <DropdownMenuItem
                  variant="destructive"
                  onSelect={() => {
                    update({ previous: folder, folder: "휴지통" })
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
        {folder === "휴지통" && (
          <Button variant="ghost" size="sm" onClick={restore}>
            <Undo2 />
            삭제 취소
          </Button>
        )}
      </div>
    </div>
  )
}
