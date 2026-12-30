"use client"

import { useId, useLayoutEffect, useRef, useState, type FormEvent } from "react"
import { Mail, MapPin, Maximize, NotebookText } from "lucide-react"
import { toast } from "sonner"

import { useSingleRequest } from "@/hooks/use-single-request"
import { Button } from "@/components/ui/button"
import { DropZone } from "@/components/ui/drop-zone"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Slider } from "@/components/sml/slider"
import { Switch } from "@/components/sml/switch"

export type Profile = { name: string; bio: string }
const initial = {
  name: "김서아",
  bio: "Studio에서 팀의 작업을 정리하고 있어요.",
}
const limit = 120

const fields = [
  {
    key: "bio",
    label: "한 줄 소개",
    icon: NotebookText,
    value: "만드는 과정도 함께 나누고 싶어요.",
  },
  { key: "location", label: "활동 지역", icon: MapPin, value: "서울" },
  { key: "email", label: "이메일", icon: Mail, value: "seoa@example.com" },
] as const
export type ProfileVisibility = Record<(typeof fields)[number]["key"], boolean>
const visibility = { bio: true, location: true, email: false }

export type ProfilePhoto = { file: File; zoom: number }
const formats = ["image/jpeg", "image/png", "image/webp"]

export type PhotoProps = {
  onSave?: (photo: ProfilePhoto | null) => void | Promise<void>
}
export type VisibilityProps = {
  initialVisibility?: ProfileVisibility
  onChange?: (visibility: ProfileVisibility) => void
}
type Props = VisibilityProps & {
  initialProfile?: Profile
  onSave?: (profile: Profile) => void | Promise<void>
  onPhotoSave?: PhotoProps["onSave"]
  entry?: "profile-photo" | "public-profile" | "form"
}
export default function Example({
  initialProfile = initial,
  initialVisibility = visibility,
  onChange,
  onSave,
  onPhotoSave,
  entry,
}: Props = {}) {
  const [step, setStep] = useState(
    entry === "form" ? "edit-profile" : (entry ?? "edit-profile")
  )
  const [shown, setShown] = useState(initialVisibility)
  const [photo, setPhoto] = useState<ProfilePhoto | null>(null)
  const [photoDraft, setPhotoDraft] = useState<ProfilePhoto | null>(null)
  const visiting = photoDraft ?? photo
  const [privateProfile, setPrivate] = useState(false)
  const preview = useRef<HTMLImageElement>(null)
  useLayoutEffect(() => {
    if (!visiting || privateProfile || !preview.current) return
    const url = URL.createObjectURL(visiting.file)
    preview.current.src = url
    return () => URL.revokeObjectURL(url)
  }, [privateProfile, visiting])
  const id = useId()
  const name = useRef<HTMLInputElement>(null)
  const { run, pending } = useSingleRequest()
  const [saved, setSaved] = useState(initialProfile)
  const [draft, setDraft] = useState(initialProfile)
  const [saveError, setSaveError] = useState("")
  const [error, setError] = useState("")
  const changedName = draft.name !== saved.name
  const changedBio = draft.bio !== saved.bio
  const dirty = changedName || changedBio
  const fieldMark = (
    <span
      className="ms-1.5 text-xs font-medium text-(--ui-secondary-fg,var(--foreground))"
      aria-hidden
    >
      수정 중
    </span>
  )

  function edit(key: keyof Profile, value: string) {
    setDraft((previous) => ({ ...previous, [key]: value }))
    setSaveError("")
    if (key === "name") setError("")
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending || !dirty) return
    if (!draft.name.trim()) {
      setError("이름을 입력해 주세요.")
      name.current?.focus()
      return
    }
    const next = { name: draft.name.trim(), bio: draft.bio.trim() }
    setSaveError("")
    const result = await run(() => onSave?.(next))
    if (!result) return
    if (!result.ok) {
      setSaveError("입력한 내용은 그대로예요. 다시 저장해 주세요.")
      return
    }
    setSaved(next)
    setDraft(next)
    toast.success("프로필을 저장했어요.")
    requestAnimationFrame(() => {
      if (document.activeElement === document.body) name.current?.focus()
    })
  }

  return (
    <section
      className="mx-auto w-full max-w-[40rem] min-w-0 py-4 [&_button]:min-h-11 [&_input]:min-h-11"
      data-block-preview={step}
    >
      <div className="grid gap-5 @min-[32rem]:grid-cols-[1fr_1.15fr]">
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">방문자 화면</p>
          {privateProfile ? (
            <p className="mt-5 py-6 text-lg font-semibold">비공개 프로필</p>
          ) : (
            <div className="mt-4 space-y-3">
              <div className="relative grid size-24 place-items-center overflow-hidden rounded-full bg-muted">
                {visiting ? (
                  <img
                    alt="방문자에게 보이는 사진"
                    ref={preview}
                    className="absolute inset-0 size-full object-cover"
                    style={{ transform: "scale(" + visiting.zoom / 100 + ")" }}
                  />
                ) : (
                  <span className="text-2xl font-semibold">
                    {draft.name.slice(-2)}
                  </span>
                )}
              </div>
              <h2 className="text-[22px]/7 font-semibold break-all">
                {draft.name}
              </h2>
              {fields.map(
                ({ key, label, value, icon: Icon }) =>
                  shown[key] && (
                    <div key={key} className="flex items-start gap-2 text-sm/6">
                      <Icon className="mt-1 size-4 shrink-0" aria-hidden />
                      <span className="sr-only">{label}</span>
                      <span className="wrap-anywhere">
                        {key === "bio" ? draft.bio : value}
                      </span>
                    </div>
                  )
              )}
            </div>
          )}
        </div>
        <div className="min-w-0">
          <div className="mb-4 flex flex-wrap gap-1 border-b border-border pb-2">
            {(
              [
                ["edit-profile", "소개"],
                ["profile-photo", "사진"],
                ["public-profile", "공개 범위"],
              ] as const
            ).map(([key, label]) => (
              <Button
                key={key}
                aria-pressed={step === key}
                variant={step === key ? "secondary" : "ghost"}
                onClick={() => setStep(key)}
              >
                {label}
              </Button>
            ))}
          </div>
          {step === "public-profile" ? (
            <fieldset className="grid gap-2">
              <legend className="sr-only">공개할 항목</legend>
              <label className="flex min-h-12 items-center justify-between font-medium">
                비공개 프로필
                <Switch checked={privateProfile} onCheckedChange={setPrivate} />
              </label>
              {fields.map(({ key, label }) => (
                <label
                  className="flex min-h-12 items-center justify-between"
                  key={key}
                >
                  {label}
                  <Switch
                    disabled={privateProfile}
                    checked={shown[key]}
                    onCheckedChange={(checked) => {
                      const next = { ...shown, [key]: checked }
                      setShown(next)
                      onChange?.(next)
                    }}
                  />
                </label>
              ))}
            </fieldset>
          ) : step === "profile-photo" ? (
            <PhotoEditor
              onSave={onPhotoSave}
              saved={photo}
              draft={photoDraft}
              setDraft={setPhotoDraft}
              setSaved={setPhoto}
            />
          ) : (
            <>
              <form
                aria-busy={pending}
                className="mt-1 grid gap-4"
                onSubmit={save}
                noValidate
              >
                <div className="grid gap-1.5">
                  <label className="text-sm font-medium" htmlFor={id + "-name"}>
                    이름{changedName && fieldMark}
                  </label>
                  <Input
                    id={id + "-name"}
                    autoComplete="name"
                    ref={name}
                    value={draft.name}
                    maxLength={40}
                    required
                    disabled={pending}
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? id + "-error" : undefined}
                    onChange={(event) => edit("name", event.target.value)}
                  />
                  {error && (
                    <p
                      role="alert"
                      id={id + "-error"}
                      className="text-xs text-destructive"
                    >
                      {error}
                    </p>
                  )}
                </div>
                <div className="grid gap-1.5">
                  <label
                    className="flex items-end justify-between gap-2 text-sm font-medium"
                    htmlFor={id + "-bio"}
                  >
                    <span>한 줄 소개{changedBio && fieldMark}</span>
                    <span
                      aria-hidden
                      className="text-xs font-normal text-muted-foreground tabular-nums"
                    >
                      {draft.bio.length}/{limit}
                    </span>
                  </label>
                  <Textarea
                    id={id + "-bio"}
                    aria-describedby={id + "-bio-hint"}
                    className="max-h-32 min-h-20 resize-y overflow-y-auto"
                    maxLength={limit}
                    value={draft.bio}
                    disabled={pending}
                    onChange={(event) => edit("bio", event.target.value)}
                  />
                  <p id={id + "-bio-hint"} className="sr-only">
                    최대 {limit}자까지 적을 수 있어요.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-4">
                  {saveError ? (
                    <p
                      role="alert"
                      className="min-w-0 grow basis-40 text-xs/5 break-keep text-destructive"
                    >
                      {saveError}
                    </p>
                  ) : (
                    !pending && (
                      <p className="text-xs text-muted-foreground">
                        {!dirty ? (
                          "변경사항이 없어요."
                        ) : (
                          <span role="status">
                            {changedName && changedBio
                              ? "이름과 소개"
                              : changedName
                                ? "이름"
                                : "소개"}{" "}
                            · 저장 전
                          </span>
                        )}
                      </p>
                    )
                  )}
                  <div className="ms-auto flex flex-wrap gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={!dirty || pending}
                      onClick={() => {
                        setDraft(saved)
                        setError("")
                        setSaveError("")
                        name.current?.focus()
                      }}
                    >
                      취소
                    </Button>
                    <Button
                      type="submit"
                      size="sm"
                      disabled={!dirty || pending}
                    >
                      {pending ? "저장 중…" : "저장하기"}
                    </Button>
                  </div>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </section>
  )
}
function PhotoEditor({
  onSave,
  saved,
  setSaved,
  draft,
  setDraft,
}: PhotoProps & {
  draft: ProfilePhoto | null
  setDraft: (photo: ProfilePhoto | null) => void
  saved: ProfilePhoto | null
  setSaved: (photo: ProfilePhoto | null) => void
}) {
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
    <section>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <div className="grid justify-items-center gap-2">
          <div className="relative grid size-32 place-items-center overflow-hidden rounded-full bg-card shadow-sm ring-1 ring-foreground/8">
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
          <div className="grid min-w-0 grow basis-40 gap-1">
            <div className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
              <Maximize className="size-3.5 shrink-0" aria-hidden />
              <span className="truncate">{draft.file.name}</span>
              <span className="ms-auto shrink-0 tabular-nums">
                {draft.zoom}%
              </span>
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
          <div className="min-w-0 grow basis-40 [&_[data-slot]]:min-w-0 [&>div]:max-w-none">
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
      </div>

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
