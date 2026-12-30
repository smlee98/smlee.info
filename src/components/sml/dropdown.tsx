"use client"

import { useRef, useState } from "react"
import { Archive, Copy, Ellipsis, Star, Trash2, Undo2 } from "lucide-react"
import { toast } from "sonner"

import { useToastOptions } from "@/hooks/use-toast-options"
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"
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

export function DocumentMenu({
  initial = "button",
}: { initial?: "button" | "pointer" } = {}) {
  const invoker = useRef<HTMLButtonElement | null>(null)
  const [pointer, setPointer] = useState(initial === "pointer")
  const [buttonOpen, setButtonOpen] = useState(false)
  const [pointerOpen, setPointerOpen] = useState(false)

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
  const [folderCount, setFolderCount] = useState(0)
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
  const MenuItem = pointer ? ContextMenuItem : DropdownMenuItem
  const MenuSub = pointer ? ContextMenuSub : DropdownMenuSub
  const MenuSubTrigger = pointer
    ? ContextMenuSubTrigger
    : DropdownMenuSubTrigger
  const MenuSubContent = pointer
    ? ContextMenuSubContent
    : DropdownMenuSubContent
  const MenuRadioGroup = pointer
    ? ContextMenuRadioGroup
    : DropdownMenuRadioGroup
  const MenuRadioItem = pointer ? ContextMenuRadioItem : DropdownMenuRadioItem
  const MenuCheckboxItem = pointer
    ? ContextMenuCheckboxItem
    : DropdownMenuCheckboxItem
  const MenuSeparator = pointer ? ContextMenuSeparator : DropdownMenuSeparator
  const actions = (
    <>
      {" "}
      {folder === "보관함" || folder === "휴지통" ? (
        <MenuItem onSelect={restore}>
          <Undo2 />
          원래 위치로 복원
        </MenuItem>
      ) : (
        <>
          <MenuItem
            onSelect={() => {
              setFolderCount((n) => n + 1)
              toast.success("새 폴더를 만들었어요.", toastOptions("folder"))
            }}
          >
            새 폴더
          </MenuItem>
          <MenuItem
            onSelect={() => {
              update({ favorite: !favorite })
              toast.success(
                favorite ? "즐겨찾기에서 뺐어요." : "즐겨찾기에 추가했어요.",
                toastOptions("favorite")
              )
            }}
          >
            <Star />
            {favorite ? "즐겨찾기에서 빼기" : "즐겨찾기에 추가"}
          </MenuItem>
          <MenuItem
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
          </MenuItem>
          <MenuSeparator />
          <MenuCheckboxItem
            checked={pin}
            onCheckedChange={(pin) => update({ pin })}
          >
            상단에 고정
          </MenuCheckboxItem>
          <MenuSub>
            <MenuSubTrigger>정렬</MenuSubTrigger>
            <MenuSubContent>
              <MenuRadioGroup value={order} onValueChange={setOrder}>
                <MenuRadioItem value="latest">최신순</MenuRadioItem>
                <MenuRadioItem value="oldest">오래된순</MenuRadioItem>
              </MenuRadioGroup>
            </MenuSubContent>
          </MenuSub>
          <MenuSub>
            <MenuSubTrigger>이동</MenuSubTrigger>
            <MenuSubContent>
              <MenuItem
                onSelect={() => update({ folder: folder ? null : "공유 문서" })}
              >
                {folder ? "내 문서" : "공유 문서"}
              </MenuItem>
            </MenuSubContent>
          </MenuSub>
          <MenuSeparator />
          <MenuItem
            onSelect={() => {
              update({ previous: folder, folder: "보관함" })
              toast.success("보관함으로 옮겼어요.", toastOptions("archive"))
            }}
          >
            <Archive />
            보관
          </MenuItem>
          <MenuItem
            variant="destructive"
            onSelect={() => {
              update({ previous: folder, folder: "휴지통" })
              toast.success("휴지통으로 옮겼어요.", toastOptions("trash"))
            }}
          >
            <Trash2 />
            휴지통으로 이동
          </MenuItem>
        </>
      )}
    </>
  )
  return (
    <div className="grid w-full max-w-80 gap-3">
      <div className="flex items-center justify-between gap-2">
        <strong className="text-lg">
          내 문서{folderCount > 0 && " · 폴더 " + folderCount + "개"}
        </strong>
        <DropdownMenu
          open={buttonOpen}
          onOpenChange={(open) => {
            if (open) setPointer(false)
            setButtonOpen(open)
          }}
        >
          <DropdownMenuTrigger asChild>
            <Button variant="secondary" aria-label="항목 정리">
              <Ellipsis /> 항목 정리
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            collisionPadding={12}
            className="min-w-48 rounded-2xl p-1.5"
          >
            {actions}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <ContextMenu
        onOpenChange={(open) => {
          if (open) setPointer(true)
          setPointerOpen(open)
        }}
      >
        <ContextMenuTrigger
          className="grid max-h-40 gap-1 overflow-y-auto"
          aria-label="정리할 문서"
          onContextMenuCapture={(e) => {
            const target = (e.target as Element).closest("button")
            if (target) {
              invoker.current = target
              setActive(Number(target.dataset.id))
            }
          }}
          onKeyDown={(e) => {
            if (e.key === "ContextMenu" || (e.shiftKey && e.key === "F10")) {
              e.preventDefault()
              const rect =
                e.target instanceof HTMLElement
                  ? e.target.getBoundingClientRect()
                  : e.currentTarget.getBoundingClientRect()
              e.target.dispatchEvent(
                new MouseEvent("contextmenu", {
                  bubbles: true,
                  cancelable: true,
                  clientX: rect.right - 20,
                  clientY: rect.bottom - 8,
                })
              )
            }
          }}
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
                data-id={doc.id}
                aria-haspopup="menu"
                type="button"
                aria-pressed={doc.id === active}
                onClick={() => setActive(doc.id)}
                className="flex min-h-11 flex-wrap items-center gap-x-1.5 rounded-xl px-3 py-1.5 text-start text-sm aria-pressed:bg-muted aria-pressed:font-semibold aria-pressed:text-(--ui-secondary-fg,var(--foreground))"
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
        </ContextMenuTrigger>
        <ContextMenuContent
          collisionPadding={12}
          className="min-w-48 rounded-2xl p-1.5"
          onCloseAutoFocus={(e) => {
            if (invoker.current?.isConnected) {
              e.preventDefault()
              invoker.current.focus({ preventScroll: true })
            }
            invoker.current = null
          }}
        >
          {pointerOpen && actions}
        </ContextMenuContent>
      </ContextMenu>
      <div className="flex items-center justify-between gap-2 text-[13px] text-muted-foreground">
        <span>
          {pointer
            ? "문서를 길게 누르거나 우클릭해 보세요."
            : "문서를 골라 정리해 보세요."}
        </span>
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
