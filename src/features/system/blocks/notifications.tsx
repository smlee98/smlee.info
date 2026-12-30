"use client"

import { useId, useRef, useState, type FormEvent } from "react"
import {
  Bell,
  CalendarClock,
  CircleAlert,
  Mail,
  MessageSquare,
  Users,
} from "lucide-react"
import { toast } from "sonner"

import { useSingleRequest } from "@/hooks/use-single-request"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Switch } from "@/components/sml/switch"

const channels = [
  { key: "push", label: "앱 알림", icon: Bell },
  { key: "email", label: "이메일", icon: Mail },
] as const

const topics = [
  {
    key: "replies",
    title: "댓글과 멘션",
    description: "내 문서에 댓글이 달리거나 팀원이 나를 부를 때",
    icon: MessageSquare,
  },
  {
    key: "team",
    title: "팀 소식",
    description: "팀에 새 멤버가 들어오거나 권한이 바뀔 때",
    icon: Users,
  },
  {
    key: "digest",
    title: "주간 요약",
    description: "한 주 동안 바뀐 내용을 모아서 받아요.",
    icon: CalendarClock,
  },
] as const

type Channel = (typeof channels)[number]["key"]
type Topic = (typeof topics)[number]["key"]
export type NotificationPreferences = Record<Channel, Record<Topic, boolean>>
type NotificationProps = {
  initialPreferences?: NotificationPreferences
  onSave?: (preferences: NotificationPreferences) => void | Promise<void>
}
const defaults: NotificationPreferences = {
  push: { replies: true, team: false, digest: false },
  email: { replies: false, team: false, digest: true },
}

export default function Example({
  initialPreferences = defaults,
  onSave,
}: NotificationProps = {}) {
  const id = useId()
  const form = useRef<HTMLFormElement>(null)
  const { pending, run } = useSingleRequest()
  const [saved, setSaved] = useState(initialPreferences)
  const [draft, setDraft] = useState(initialPreferences)
  const [channel, setChannel] = useState<Channel>("push")
  const [failed, setFailed] = useState(false)
  const changed = channels.filter(({ key }) =>
    topics.some(({ key: topic }) => draft[key][topic] !== saved[key][topic])
  )
  const dirty = changed.length > 0
  const muted = channels.filter(
    ({ key }) => !Object.values(draft[key]).some(Boolean)
  )
  function returnToSettings() {
    const tab = form.current?.querySelector<HTMLElement>(
      '[role="tab"][aria-selected="true"]'
    )
    if (
      document.activeElement === document.body ||
      document.activeElement?.closest("footer")?.closest("form") ===
        form.current
    )
      tab?.focus({ preventScroll: true })
  }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!dirty || pending) return
    setFailed(false)
    const result = await run(() => onSave?.(draft))
    if (!result) return
    if (!result.ok) {
      setFailed(true)
      return
    }
    setSaved(draft)
    returnToSettings()
    toast.success("변경사항을 저장했어요.")
  }
  return (
    <form
      ref={form}
      aria-labelledby={id + "-title"}
      aria-busy={pending}
      onSubmit={save}
      data-block-preview="notifications"
      className="mx-auto w-full max-w-[32rem] min-w-0 py-4 [&_button]:min-h-11 [&_button]:motion-safe:transition-transform [&_button]:motion-safe:active:scale-[.98] [&_input:not([type=checkbox])]:min-h-11"
    >
      <div>
        <h3
          id={id + "-title"}
          className="text-base/6 font-semibold tracking-tight"
        >
          알림 설정
        </h3>
        <p className="text-sm/5 break-keep text-muted-foreground">
          {muted.length === channels.length
            ? "앱과 이메일로 어떤 소식도 받지 않아요."
            : muted.length === 1
              ? muted[0].key === "push"
                ? "앱 알림을 받지 않아요."
                : "이메일로 소식을 받지 않아요."
              : "받고 싶은 소식만 골라 보세요."}
        </p>
      </div>
      <Tabs
        value={channel}
        onValueChange={(value) => setChannel(value as Channel)}
        className="mt-4 gap-1.5"
      >
        <div
          className="order-2 my-2 border-l-2 border-primary py-2 ps-3"
          role="status"
        >
          <p className="text-xs text-muted-foreground">
            {channel === "push" ? "앱 알림" : "이메일 제목"}
          </p>
          <p className="text-[15px] font-medium">
            {draft[channel].replies
              ? "유진님이 배포 노트에 댓글을 남겼어요."
              : draft[channel].team
                ? "하린님이 작업실에 합류했어요."
                : draft[channel].digest
                  ? "이번 주에 문서 8개가 바뀌었어요."
                  : "이 채널로는 알림을 받지 않아요."}
          </p>
        </div>
        <TabsList
          aria-label="알림 채널"
          variant="line"
          className="w-full gap-1.5 border-b border-border/65 @min-[18rem]:gap-3"
        >
          {channels.map(({ key, label, icon: Icon }) => {
            const modified = changed.some((c) => c.key === key)
            return (
              <TabsTrigger
                key={key}
                value={key}
                aria-description={
                  modified ? "저장하지 않은 변경사항" : undefined
                }
                className="relative h-9! ps-2! pe-4! text-xs @min-[18rem]:ps-3! @min-[18rem]:text-sm"
              >
                <Icon aria-hidden className="size-3.5" />
                {label}
                <span
                  data-changed={modified || undefined}
                  aria-hidden
                  className="absolute end-1.5 top-2 size-1.5 rounded-full data-[changed]:bg-(--ui-secondary-fg,var(--foreground))"
                />
              </TabsTrigger>
            )
          })}
        </TabsList>
        {channels.map(({ key }) => (
          <TabsContent
            key={key}
            value={key}
            className="divide-y divide-border/60"
          >
            <div className="mb-2 flex min-h-12 items-center justify-between gap-3 border-b border-border">
              <span className="font-semibold">모든 소식</span>
              <Switch
                aria-label="모든 소식"
                checked={topics.every((t) => draft[key][t.key])}
                disabled={pending}
                onCheckedChange={(checked) => {
                  setDraft({
                    ...draft,
                    [key]: { replies: checked, team: checked, digest: checked },
                  })
                  setFailed(false)
                }}
              />
            </div>
            {topics.map(({ key: topic, title, description, icon: Icon }) => {
              const prefix = id + "-" + key + "-" + topic
              return (
                <div
                  key={topic}
                  className="flex items-center justify-between gap-2.5 py-2.5 @min-[18rem]:gap-3"
                >
                  <Icon
                    aria-hidden
                    className="hidden size-4 shrink-0 text-muted-foreground @min-[18rem]:block"
                  />
                  <div className="min-w-0 flex-1">
                    <label
                      id={prefix + "-label"}
                      htmlFor={prefix}
                      className="block cursor-pointer text-[13px]/5 font-semibold"
                    >
                      {title}
                    </label>
                    <p
                      id={prefix + "-description"}
                      className="text-xs/5 break-keep text-muted-foreground"
                    >
                      {description}
                    </p>
                  </div>
                  <Switch
                    id={prefix}
                    aria-labelledby={prefix + "-label"}
                    aria-describedby={prefix + "-description"}
                    checked={draft[key][topic]}
                    disabled={pending}
                    onCheckedChange={(value) => {
                      setDraft((previous) => ({
                        ...previous,
                        [key]: { ...previous[key], [topic]: value },
                      }))
                      setFailed(false)
                    }}
                  />
                </div>
              )
            })}
          </TabsContent>
        ))}
      </Tabs>
      <footer className="mt-2 flex flex-wrap items-center justify-between gap-2.5 border-t border-border/65 pt-3">
        <p
          role="status"
          className="flex min-w-0 items-center gap-1.5 text-xs/4 text-muted-foreground @max-[18rem]:w-full"
        >
          {failed && (
            <CircleAlert
              aria-hidden
              className="size-3.5 shrink-0 text-destructive"
            />
          )}
          {pending
            ? "저장하고 있어요."
            : failed
              ? "저장하지 못했어요. 다시 시도해 주세요."
              : dirty
                ? "저장하지 않은 변경사항이 있어요."
                : "변경사항이 없어요."}
        </p>
        <div className="ms-auto flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="ghost"
            disabled={!dirty || pending}
            onClick={() => {
              setDraft(saved)
              setFailed(false)
              returnToSettings()
            }}
          >
            취소
          </Button>
          <Button type="submit" size="sm" disabled={!dirty} loading={pending}>
            {failed ? "다시 저장" : "저장하기"}
          </Button>
        </div>
      </footer>
    </form>
  )
}
