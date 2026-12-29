"use client"

import { useId, useLayoutEffect, useRef, useState } from "react"
import { ImageIcon, Maximize } from "lucide-react"
import { toast } from "sonner"

import { useSingleRequest } from "@/hooks/use-single-request"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { DropZone } from "@/components/ui/drop-zone"
import { Slider } from "@/components/sml/slider"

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
  const chooser = useRef<HTMLInputElement>(null)
  const zoomTrack = useRef<HTMLSpanElement>(null)
  const moveFromPicker = useRef(false)
  function focusZoom() {
    zoomTrack.current?.querySelector<HTMLElement>('[role="slider"]')?.focus()
  }
  const [loaded, setLoaded] = useState<File | null>(null)
  const [error, setError] = useState("")
  const { pending: isPending, run } = useSingleRequest()
  const editing = draft ?? saved
  const file = editing?.file ?? null

  const ready = !!file && loaded === file
  useLayoutEffect(() => {
    const img = photoRef.current
    if (!file || !img) return
    const url = URL.createObjectURL(file)
    img.src = url
    return () => URL.revokeObjectURL(url)
  }, [file])

  useLayoutEffect(() => {
    if (!moveFromPicker.current || isPending || (draft && !ready)) return
    moveFromPicker.current = false
    if (document.activeElement !== document.body) return
    if (draft) focusZoom()
    else chooser.current?.focus()
  }, [draft, ready, isPending])
  async function save(photo: ProfilePhoto | null) {
    setError("")
    const result = await run(() => onSave?.(photo))
    if (!result) return
    if (!result.ok) {
      setError("사진을 변경하지 못했어요. 다시 시도해 주세요.")
      return
    }
    moveFromPicker.current = true
    setSaved(photo)
    setDraft(null)
    if (!photo) setLoaded(null)
    toast.success(
      photo ? "프로필 사진을 적용했어요." : "기본 프로필로 바꿨어요."
    )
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
              onLoad={() => {
                setLoaded(file)
              }}
              onError={() => {
                setDraft(null)
                setLoaded(null)
                setError("열 수 없는 이미지예요. 다른 사진을 골라 주세요.")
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
            <span className="text-xs text-muted-foreground tabular-nums">
              100%
            </span>
            <Slider
              ref={zoomTrack}
              min={100}
              max={200}
              value={[draft.zoom]}
              step={5}
              labels={["사진 확대"]}
              formatValueText={(value) => value + "%"}
              disabled={!ready || isPending}
              onValueChange={([zoom]) => {
                setDraft({ ...draft, zoom })
                setError("")
              }}
            />
            <span className="text-xs text-muted-foreground tabular-nums">
              200%
            </span>
          </div>
        </div>
      ) : (
        <div className="mt-4 [&_[data-slot]]:min-w-0 [&>div]:max-w-none">
          <DropZone
            inputRef={chooser}
            accept={formats}
            maxSize={5_000_000}
            disabled={isPending}
            description="JPG·PNG·WEBP · 최대 5MB"
            onFiles={([selected]) => {
              moveFromPicker.current =
                chooser.current === document.activeElement ||
                document.activeElement === document.body
              setLoaded(null)
              setDraft({ file: selected, zoom: 100 })
              setError("")
            }}
          />
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        {error && (
          <p
            role="alert"
            className="w-full text-xs/5 break-keep text-destructive"
          >
            {error}
          </p>
        )}
        {draft ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={isPending || draft.zoom === 100}
            onClick={() => {
              focusZoom()
              setDraft({ ...draft, zoom: 100 })
              setError("")
            }}
          >
            원래 크기
          </Button>
        ) : (
          !onSave && (
            <p className="grow basis-32 text-xs/5 text-muted-foreground">
              이 화면에서만 사진을 바꿔 봐요.
            </p>
          )
        )}
        {draft ? (
          <div className="ms-auto flex flex-wrap gap-1">
            <Button
              type="button"
              size="sm"
              variant="ghost"
              disabled={isPending}
              onClick={() => {
                moveFromPicker.current = true
                setDraft(null)
                setError("")
                setLoaded(null)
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
