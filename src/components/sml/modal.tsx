"use client"

import { useRef, useState } from "react"
import { Pencil } from "lucide-react"
import { toast } from "sonner"

import { useToastOptions } from "@/hooks/use-toast-options"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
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
import { Button } from "@/components/sml/button"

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

export function EditDialog({
  initial = "profile",
  backdrop = "opaque",
  width = 360,
  placement = "center",
}: {
  initial?: "profile" | "draft"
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
  const [deleted, setDeleted] = useState(false)
  const [title, setTitle] = useState("주간 회고")

  const [body, setBody] = useState("")

  const isProfile = initial === "profile"
  const current = isProfile ? name : title
  const summary = isProfile ? intro : body
  return (
    <div className="grid w-full max-w-80 gap-4">
      <div className="grid gap-1">
        <span className="text-[13px] text-muted-foreground">
          {isProfile ? "내 프로필" : "저장된 초안"}
        </span>
        <strong className="text-xl break-all">
          {deleted ? "삭제했어요" : current}
        </strong>
        {!deleted && summary && (
          <p className="text-sm break-words">{summary}</p>
        )}
      </div>
      {deleted ? (
        <Button
          variant="secondary"
          onClick={() => {
            setTitle("새 회고")
            setBody("")
            setDeleted(false)
          }}
        >
          {isProfile ? "새 프로필 만들기" : "새 초안 만들기"}
        </Button>
      ) : (
        <div className="flex flex-wrap gap-2">
          <Dialog
            open={open}
            onOpenChange={(next) => {
              if (next) {
                saved.current = false
                edit(current)
                setDescription(summary)
              }
              setOpen(next)
            }}
          >
            <DialogTrigger asChild>
              <Button
                variant="secondary"
                aria-label={isProfile ? "프로필 보기" : "초안 편집"}
              >
                <Pencil />
                {isProfile ? "프로필 편집" : "초안 편집"}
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
                <DialogTitle>
                  {isProfile ? "내 프로필" : "주간 회고"}
                </DialogTitle>
                <DialogDescription>
                  {isProfile
                    ? "팀원에게 보이는 이름과 소개를 바꿔요."
                    : "회고의 제목과 본문을 수정해요."}
                </DialogDescription>
              </DialogHeader>
              <form
                className="flex min-h-0 flex-col gap-3"
                onSubmit={(event) => {
                  event.preventDefault()
                  if (draft.trim() && !saved.current) {
                    saved.current = true
                    if (isProfile) {
                      saveIntro(description.trim())
                      setName(draft.trim())
                    } else {
                      setTitle(draft.trim())
                      setBody(description.trim())
                    }
                    toast.success(
                      isProfile ? "프로필을 저장했어요." : "초안을 저장했어요.",
                      options("profile")
                    )

                    setOpen(false)
                  }
                }}
              >
                <div className="-mx-1 grid min-h-16 gap-4 overflow-y-auto overscroll-contain p-1">
                  <label className="grid gap-2 text-sm font-medium">
                    {isProfile ? "이름" : "제목"}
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
                      {isProfile
                        ? "표시할 이름을 입력해 주세요."
                        : "제목을 입력해 주세요."}
                    </p>
                  )}
                  <label className="grid gap-2 text-sm font-medium">
                    {isProfile ? "한 줄 소개" : "회고 내용"}
                    <Textarea
                      rows={2}
                      maxLength={100}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder={
                        isProfile
                          ? "어떤 일을 하는지 알려 주세요."
                          : "이번 주에 했던 일을 적어 주세요."
                      }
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
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive-soft">
                {isProfile ? "프로필 삭제" : "초안 삭제"}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="gap-3 rounded-[22px] p-5 sm:max-w-80">
              <AlertDialogTitle className="break-all">
                {current} {isProfile ? "프로필을" : "초안을"} 삭제할까요?
              </AlertDialogTitle>
              <AlertDialogDescription>
                삭제하면 {isProfile ? "이름과 소개를" : "제목과 회고 내용을"}{" "}
                복구할 수 없어요.
              </AlertDialogDescription>
              <AlertDialogFooter className="grid grid-cols-2 gap-2">
                <AlertDialogCancel className="h-11">취소</AlertDialogCancel>
                <AlertDialogAction
                  className="h-11"
                  variant="destructive"
                  onClick={() => {
                    setDeleted(true)
                    if (isProfile) {
                      setName("새 프로필")
                      saveIntro("")
                    } else {
                      setTitle("새 회고")
                      setBody("")
                    }
                  }}
                >
                  삭제
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      )}
    </div>
  )
}
