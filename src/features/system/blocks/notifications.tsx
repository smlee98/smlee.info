"use client"

import { useId, useRef, useState, type FormEvent } from "react"
import {
  Bell,
  CalendarClock,
  Check,
  CircleAlert,
  Mail,
  MessageSquare,
  Users,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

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
  const busy = useRef(false)
  const [saved, setSaved] = useState(initialPreferences)
  const [draft, setDraft] = useState(initialPreferences)
  const [state, setState] = useState<
    "idle" | "saving" | "saved" | "discarded" | "error"
  >("idle")
  const dirty = channels.some(({ key }) =>
    topics.some(({ key: topic }) => draft[key][topic] !== saved[key][topic])
  )
  const pending = state === "saving"

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!dirty || busy.current) return
    busy.current = true
    setState("saving")
    try {
      if (onSave) {
        await onSave(draft)
      } else {
        // Simulate the response delay without sending or storing user data.
        await new Promise((resolve) => setTimeout(resolve, 420))
      }
      setSaved(draft)
      setState("saved")
    } catch {
      setState("error")
    } finally {
      busy.current = false
    }
  }

  return (
    <form
      aria-labelledby={id + "-title"}
      aria-busy={pending}
      onSubmit={save}
      data-block-preview="notifications"
      className="studio-block studio-block-padded max-w-[26rem]"
    >
      <div className="flex items-center gap-2.5">
        <div className="studio-block-icon grid">
          <Bell aria-hidden className="size-4.5" strokeWidth={2.1} />
        </div>
        <p className="text-sm font-semibold tracking-tight">Studio</p>
      </div>
      <div className="mt-5 space-y-1">
        <h3
          id={id + "-title"}
          className="text-base/6 font-semibold tracking-tight"
        >
          알림 설정
        </h3>
        <p className="text-sm/5 break-keep text-muted-foreground">
          받고 싶은 소식만 골라 보세요.
        </p>
      </div>
      <Tabs defaultValue="push" className="mt-4 gap-1.5">
        <TabsList
          aria-label="알림 채널"
          variant="line"
          className="w-full gap-1.5 border-b border-border/65 @min-[18rem]:gap-3"
        >
          {channels.map(({ key, label, icon: Icon }) => (
            <TabsTrigger
              key={key}
              value={key}
              className="h-9! px-2! text-xs @min-[18rem]:px-3! @min-[18rem]:text-sm"
            >
              <Icon aria-hidden className="size-3.5" />
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
        {channels.map(({ key }) => (
          <TabsContent
            key={key}
            value={key}
            className="divide-y divide-border/60"
          >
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
                      setState("idle")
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
          {state === "saved" && (
            <Check
              aria-hidden
              className="size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400"
            />
          )}
          {state === "error" && (
            <CircleAlert
              aria-hidden
              className="size-3.5 shrink-0 text-destructive"
            />
          )}
          {pending
            ? "저장하고 있어요."
            : state === "error"
              ? "저장하지 못했어요. 다시 시도해 주세요."
              : state === "saved"
                ? "변경사항을 저장했어요."
                : state === "discarded"
                  ? "변경사항을 되돌렸어요."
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
              setState("discarded")
            }}
          >
            취소
          </Button>
          <Button type="submit" size="sm" disabled={!dirty} loading={pending}>
            {state === "error" ? "다시 저장" : "저장하기"}
          </Button>
        </div>
      </footer>
    </form>
  )
}
