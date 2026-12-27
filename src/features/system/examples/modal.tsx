"use client"

import { useRef, useState } from "react"
import { Pencil } from "lucide-react"
import { toast } from "sonner"

import { useToastOptions } from "@/hooks/use-toast-options"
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
import { Textarea } from "@/components/ui/textarea"

function trackViewport(panel: HTMLDivElement | null) {
  const viewport = window.visualViewport
  if (!panel || !viewport) return
  function update() {
    panel?.style.setProperty("--view-top", (viewport?.offsetTop ?? 0) + "px")
    panel?.style.setProperty(
      "--view-height",
      (viewport?.height ?? window.innerHeight) + "px"
    )
  }
  update()
  viewport.addEventListener("resize", update)
  viewport.addEventListener("scroll", update)
  return () => {
    viewport.removeEventListener("resize", update)
    viewport.removeEventListener("scroll", update)
  }
}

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
  const [intro, saveIntro] = useState("")
  const [description, setDescription] = useState("")
  const saved = useRef(false)
  const options = useToastOptions()
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next) {
          saved.current = false
          edit(name)
          setDescription(intro)
        }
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
            {Array.from(name)[0]}
          </span>
          <span className="grid min-w-0 gap-0.5 text-start">
            <strong className="max-w-32 truncate">{name}</strong>
            <span className="max-w-40 truncate text-xs text-muted-foreground">
              {intro || "프로필 편집"}
            </span>
          </span>
          <Pencil className="ms-2 text-muted-foreground" />
        </Button>
      </DialogTrigger>
      <DialogContent
        overlayVariant={backdrop}
        ref={trackViewport}
        className="flex max-h-[calc(var(--view-height,100dvh)-2rem)] flex-col gap-4 p-5"
        style={{
          maxWidth: "min(calc(100% - 2rem), " + width + "px)",
          top:
            placement === "center"
              ? "calc(var(--view-top,0px) + var(--view-height,100dvh) / 2)"
              : placement === "top"
                ? "calc(var(--view-top,0px) + 1rem)"
                : "calc(var(--view-top,0px) + var(--view-height,100dvh) - 1rem)",
          translate:
            placement === "center"
              ? undefined
              : placement === "top"
                ? "-50% 0"
                : "-50% -100%",
        }}
      >
        <DialogHeader>
          <DialogTitle>내 프로필</DialogTitle>
          <DialogDescription>
            팀원에게 보이는 이름과 소개를 바꿔요.
          </DialogDescription>
        </DialogHeader>
        <form
          className="flex min-h-0 flex-col gap-3"
          onSubmit={(event) => {
            event.preventDefault()
            if (draft.trim() && !saved.current) {
              saved.current = true
              saveIntro(description.trim())
              toast.success("프로필을 저장했어요.", options("profile"))
              setName(draft.trim())
              setOpen(false)
            }
          }}
        >
          <div className="-mx-1 grid min-h-16 gap-4 overflow-y-auto overscroll-contain p-1">
            <label className="grid gap-2 text-sm font-medium">
              이름
              <Input
                required
                aria-invalid={!draft.trim() || undefined}
                maxLength={24}
                value={draft}
                onChange={(event) => edit(event.target.value)}
              />
            </label>
            {!draft.trim() && (
              <p
                role="alert"
                className="text-xs text-(--ui-error-text,var(--destructive))"
              >
                표시할 이름을 입력해 주세요.
              </p>
            )}
            <label className="grid gap-2 text-sm font-medium">
              한 줄 소개
              <Textarea
                rows={2}
                maxLength={100}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="어떤 일을 하는지 알려 주세요."
                className="max-h-40 min-h-20 resize-none"
              />
            </label>
          </div>
          <DialogFooter className="shrink-0 flex-row justify-end pt-1">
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
