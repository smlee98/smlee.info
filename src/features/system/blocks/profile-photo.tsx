"use client"

import { useEffect, useId, useRef, useState } from "react"
import { ImageIcon, Maximize, Minus, Plus } from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { DropZone } from "@/components/ui/drop-zone"
import { Slider } from "@/components/ui/slider"

export type ProfilePhoto = { file: File; zoom: number }
const formats = ["image/jpeg", "image/png", "image/webp"]

export default function Example({
  onSave,
}: {
  onSave?: (photo: ProfilePhoto | null) => void | Promise<void>
} = {}) {
  const id = useId()
  const [saved, setSaved] = useState<ProfilePhoto | null>(null)
  const [draft, setDraft] = useState<ProfilePhoto | null>(null)
  const photoRef = useRef<HTMLImageElement>(null)
  const [ready, setReady] = useState(false)
  const [notice, setNotice] = useState("")
  const [isPending, setPending] = useState(false)
  const busy = useRef(false)
  const editing = draft ?? saved
  const file = editing?.file ?? null

  useEffect(() => {
    const img = photoRef.current
    if (!file || !img) return
    const url = URL.createObjectURL(file)
    img.src = url
    return () => URL.revokeObjectURL(url)
  }, [file])

  async function save(photo: ProfilePhoto | null) {
    if (busy.current) return
    busy.current = true
    setPending(true)
    try {
      await onSave?.(photo)
      setSaved(photo)
      setDraft(null)
      setNotice(photo ? "프로필 사진을 적용했어요." : "기본 프로필로 바꿨어요.")
    } catch {
      setNotice("변경하지 못했어요. 다시 시도해 주세요.")
    } finally {
      setPending(false)
      busy.current = false
    }
  }

  return (
    <section
      aria-labelledby={id + "-title"}
      data-block-preview="profile-photo"
      className="studio-block studio-block-padded max-w-[26rem]"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h2
            id={id + "-title"}
            className="text-xl/7 font-semibold tracking-tight"
          >
            프로필 사진
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            팀원에게 보이는 사진을 바꿔요.
          </p>
        </div>
        <span className="studio-block-icon hidden @min-[14rem]:grid">
          <ImageIcon className="size-4" aria-hidden />
        </span>
      </div>

      <div className="mt-5 grid justify-items-center gap-2 rounded-2xl bg-muted/50 px-2 py-5 dark:bg-muted/35">
        <div className="relative grid size-28 place-items-center overflow-hidden rounded-full bg-card shadow-sm ring-1 ring-foreground/8">
          <Avatar className="size-full">
            <AvatarFallback className="bg-(--ui-action,var(--primary))/10 text-2xl font-semibold text-(--ui-secondary-fg,var(--foreground))">
              서아
            </AvatarFallback>
          </Avatar>
          {editing && (
            <img
              ref={photoRef}
              alt="프로필 사진 미리보기"
              className="absolute inset-0 size-full object-cover"
              style={{
                transform: `scale(${editing.zoom / 100})`,
                visibility: ready ? "visible" : "hidden",
              }}
              onLoad={() => setReady(true)}
              onError={() => {
                setDraft(null)
                setReady(Boolean(saved))
                setNotice("열 수 없는 이미지예요. 다른 사진을 골라 주세요.")
              }}
            />
          )}
        </div>
        <p className="text-xs text-muted-foreground">
          {draft ? "적용 전 미리보기" : "현재 프로필"}
        </p>
      </div>

      {draft ? (
        <div className="mt-4 grid gap-1">
          <div className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
            <Maximize className="size-3.5 shrink-0" aria-hidden />
            <span className="truncate">{draft.file.name}</span>
            <span className="ms-auto shrink-0 tabular-nums">{draft.zoom}%</span>
          </div>
          <div className="flex items-center gap-2">
            <Minus
              className="size-3.5 shrink-0 text-muted-foreground"
              aria-hidden
            />
            <Slider
              min={100}
              max={200}
              value={[draft.zoom]}
              step={5}
              labels={["사진 확대"]}
              disabled={!ready || isPending}
              onValueChange={([zoom]) => setDraft({ ...draft, zoom })}
            />
            <Plus
              className="size-3.5 shrink-0 text-muted-foreground"
              aria-hidden
            />
          </div>
        </div>
      ) : (
        <div className="mt-4 [&_[data-slot]]:min-w-0 [&>div]:max-w-none">
          <DropZone
            accept={formats}
            maxSize={5_000_000}
            disabled={isPending}
            description="JPG·PNG·WEBP · 최대 5MB"
            onFiles={([selected]) => {
              setReady(false)
              setDraft({ file: selected, zoom: 100 })
              setNotice("")
            }}
          />
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <p
          role="status"
          className="grow basis-32 text-xs leading-5 text-muted-foreground"
        >
          {notice || "사진은 이 화면에서만 사용해요."}
        </p>
        {draft ? (
          <div className="ms-auto flex flex-wrap gap-1">
            <Button
              type="button"
              size="sm"
              variant="ghost"
              disabled={isPending}
              onClick={() => {
                setDraft(null)
                setNotice("변경을 취소했어요.")
              }}
            >
              취소
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={!ready || isPending}
              onClick={() => save(draft)}
            >
              {isPending ? "적용 중…" : "사진 적용하기"}
            </Button>
          </div>
        ) : (
          saved && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={isPending}
              onClick={() => save(null)}
            >
              사진 제거
            </Button>
          )
        )}
      </div>
    </section>
  )
}
