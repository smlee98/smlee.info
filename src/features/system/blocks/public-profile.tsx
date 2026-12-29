"use client"

import { useId, useState } from "react"
import { Eye, EyeOff, Mail, MapPin, NotebookText } from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/sml/switch"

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
const initial = { bio: true, location: true, email: false }

export default function Example({
  initialVisibility = initial,
  onChange,
}: {
  initialVisibility?: ProfileVisibility
  onChange?: (visibility: ProfileVisibility) => void
} = {}) {
  const id = useId()
  const [shown, setShown] = useState(initialVisibility)
  const visible = fields.filter(({ key }) => shown[key])

  return (
    <section
      aria-labelledby={id + "-title"}
      data-block-preview="public-profile"
      className="studio-block studio-block-padded max-w-[50rem]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-4">
        <div>
          <h2
            id={id + "-title"}
            className="text-base/5 font-semibold tracking-tight break-keep"
          >
            공개 프로필
          </h2>
          <p className="mt-1 text-[13px]/5 break-keep text-muted-foreground">
            다른 사람에게 보여줄 정보를 골라요.
          </p>
        </div>
        <Badge
          variant="secondary"
          aria-hidden
          className="shrink-0 tabular-nums"
        >
          {visible.length}/{fields.length} 공개
        </Badge>
      </div>
      <div className="mt-5 grid min-w-0 gap-5 @min-[34rem]:grid-cols-[1fr_1.08fr] @min-[34rem]:items-start">
        <fieldset className="min-w-0">
          <legend className="mb-1 text-xs font-semibold text-muted-foreground">
            공개할 항목
          </legend>
          {fields.map(({ key, label, icon: Icon }) => (
            <label
              key={key}
              className="flex min-w-0 items-center justify-between gap-2 border-b border-border/65 py-3 last:border-b-0"
            >
              <span className="flex min-w-0 items-center gap-2 text-sm wrap-anywhere">
                <Icon
                  className="size-4 shrink-0 text-muted-foreground"
                  aria-hidden
                />
                {label}
              </span>
              <Switch
                aria-controls={id + "-visitor"}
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
        <div
          role="region"
          id={id + "-visitor"}
          aria-labelledby={id + "-visitor-title"}
          className="min-w-0 rounded-2xl border border-border/70 bg-muted/35 p-4"
        >
          <div
            id={id + "-visitor-title"}
            className="flex items-center gap-2 text-xs font-medium text-muted-foreground"
          >
            <Eye className="size-4 shrink-0" aria-hidden />
            방문자 화면
          </div>
          <div className="mt-4 flex min-w-0 items-center gap-3">
            <Avatar className="size-10 shrink-0">
              <AvatarFallback className="bg-(--ui-action,var(--primary))/12 font-semibold text-(--ui-secondary-fg,var(--foreground))">
                서아
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="text-[15px] font-semibold">김서아</p>
              <p className="text-xs text-muted-foreground">Studio</p>
            </div>
          </div>
          <dl className="mt-4 grid gap-2 text-sm wrap-anywhere">
            {visible.map(({ key, label, value, icon: Icon }) => (
              <div key={key} className="flex items-start gap-2">
                <dt className="flex shrink-0 items-center pt-0.5 text-muted-foreground">
                  <Icon className="size-4" aria-hidden />
                  <span className="sr-only">{label}</span>
                </dt>
                <dd className="min-w-0">{value}</dd>
              </div>
            ))}
          </dl>
          <p
            role="status"
            className={
              visible.length
                ? "sr-only"
                : "mt-3 flex items-center gap-2 text-xs text-muted-foreground"
            }
          >
            {visible.length ? (
              `${visible.length}개 항목을 공개해요.`
            ) : (
              <>
                <EyeOff className="size-4 shrink-0" aria-hidden />
                이름과 작업실만 보여요.
              </>
            )}
          </p>
        </div>
      </div>
    </section>
  )
}
