"use client"

import { useState } from "react"
import { Pencil } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"

export default function Example({
  backdrop = "opaque",
  width = 360,
  placement = "center",
}: {
  backdrop?: "opaque" | "blur" | "transparent"
  width?: 360 | 420 | 512
  placement?: "center" | "top" | "bottom"
} = {}) {
  const [name, setName] = useState("이승민")
  const [open, setOpen] = useState(false)
  const [draft, edit] = useState(name)
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next) edit(name)
        setOpen(next)
      }}
    >
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          aria-label="프로필 보기"
          className="h-auto gap-3 rounded-2xl px-3 py-2"
        >
          <span
            aria-hidden
            className="grid size-10 place-items-center rounded-full bg-sky-100 text-base font-semibold text-sky-900"
          >
            {name.slice(0, 1)}
          </span>
          <span className="grid min-w-0 gap-0.5 text-start">
            <strong className="max-w-32 truncate">{name}</strong>
            <span className="text-xs text-muted-foreground">프로필 편집</span>
          </span>
          <Pencil className="ms-2 text-muted-foreground" />
        </Button>
      </DialogTrigger>
      <DialogContent
        overlayVariant={backdrop}
        className={
          placement === "center"
            ? undefined
            : placement === "top"
              ? "top-4 translate-y-0"
              : "top-auto bottom-4 translate-y-0"
        }
        style={{ maxWidth: "min(calc(100% - 2rem), " + width + "px)" }}
      >
        <DialogHeader>
          <DialogTitle>내 프로필</DialogTitle>
          <DialogDescription>팀원에게 보이는 이름을 바꿔요.</DialogDescription>
        </DialogHeader>
        <form
          className="grid gap-5"
          onSubmit={(event) => {
            event.preventDefault()
            if (draft.trim()) {
              setName(draft.trim())
              setOpen(false)
            }
          }}
        >
          <label className="grid gap-2 text-sm font-medium">
            이름
            <Input
              required
              maxLength={24}
              value={draft}
              onChange={(event) => edit(event.target.value)}
            />
          </label>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="secondary">
                취소
              </Button>
            </DialogClose>
            <Button type="submit" disabled={!draft.trim()}>
              저장
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
