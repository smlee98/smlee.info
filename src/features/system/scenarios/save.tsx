"use client"

import { useId, useLayoutEffect, useRef, useState } from "react"
import { toast } from "sonner"

import { usePendingFocus } from "@/hooks/use-pending-focus"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Switch } from "@/components/sml/switch"

const channels = [
  { value: "push", label: "앱 푸시" },
  { value: "email", label: "이메일" },
  { value: "sms", label: "문자 메시지" },
] as const
const rows = [
  { title: "새 댓글", description: "내 작업에 댓글이 달릴 때 알려드려요." },
  {
    title: "새로운 팔로워",
    description: "누군가 나를 팔로우할 때 알려드려요.",
  },
  { title: "주간 활동 요약", description: "한 주의 작업을 모아 보여 드려요." },
]
type Channel = (typeof channels)[number]["value"]
type Mode = "fast" | "slow" | "fail"
type Result = "idle" | "saving" | "dirty" | "error"

export default function Example() {
  const id = useId()
  const [channel, select] = useState<Channel>("push")
  const [preferences, setPreferences] = useState({
    push: [true, false, true],
    email: [false, false, true],
    sms: [false, false, false],
  })
  const [mode, setMode] = useState<Mode>("slow")
  const [result, setResult] = useState<Result>("idle")
  const [showLoader, setShowLoader] = useState(false)
  const request = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const reveal = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const pending = result === "saving"
  const rememberFocus = usePendingFocus(pending)
  const latest = useRef(preferences)

  useLayoutEffect(() => {
    latest.current = preferences
  }, [preferences])
  useLayoutEffect(
    () => () => {
      clearTimeout(request.current)
      clearTimeout(reveal.current)
    },
    []
  )

  function save(submitter: HTMLElement | null) {
    if (request.current !== undefined) return
    if (submitter instanceof HTMLButtonElement) rememberFocus(submitter)
    const snapshot = JSON.stringify(preferences)
    setResult("saving")
    reveal.current = setTimeout(() => setShowLoader(true), 150)
    request.current = setTimeout(
      () => {
        request.current = undefined
        clearTimeout(reveal.current)
        setShowLoader(false)
        try {
          if (mode === "fail") throw new Error("Demo rejection")
          sessionStorage.setItem("ui:example:notifications", snapshot)
        } catch {
          setResult("error")
          return
        }
        if (JSON.stringify(latest.current) !== snapshot) {
          setResult("dirty")
          return
        }
        setResult("idle")
        toast.success("알림 설정을 저장했어요.")
      },
      mode === "fast" ? 40 : 1000
    )
  }

  return (
    <form
      className="@container/save grid w-full max-w-md min-w-0 grid-cols-1 gap-4 text-sm"
      onSubmit={(event) => {
        event.preventDefault()
        save((event.nativeEvent as SubmitEvent).submitter)
      }}
    >
      <header className="flex items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-semibold tracking-tight">알림 설정</h3>
          <p className="mt-1 text-[13px] text-muted-foreground">
            {channels.find((c) => c.value === channel)?.label}로 받을 소식
          </p>
        </div>
        <output className="text-[30px] font-semibold tabular-nums">
          {preferences[channel].filter(Boolean).length}
          <span className="text-base font-normal text-muted-foreground">
            {" "}
            / {rows.length}
          </span>
        </output>
      </header>
      <Tabs value={channel} onValueChange={(value) => select(value as Channel)}>
        <TabsList
          variant="line"
          aria-label="알림 채널"
          className="@max-[16rem]/save:gap-1.5"
        >
          {channels.map(({ value, label }) => (
            <TabsTrigger
              className="@max-[16rem]/save:px-2!"
              key={value}
              value={value}
              id={id + "-channel-" + value}
              aria-controls={id + "-rows"}
            >
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      <div
        role="tabpanel"
        id={id + "-rows"}
        aria-labelledby={id + "-channel-" + channel}
        className="divide-y divide-border/70"
      >
        {rows.map(({ title, description }, index) => (
          <label
            key={title}
            className="flex min-h-13 cursor-pointer items-center justify-between gap-3 py-2"
          >
            <span className="min-w-0">
              <span className="block text-sm font-medium">{title}</span>
              <span className="block text-xs leading-4 text-muted-foreground">
                {description}
              </span>
            </span>
            <Switch
              aria-label={title}
              checked={preferences[channel][index]}
              onCheckedChange={(checked) => {
                setPreferences((before) => ({
                  ...before,
                  [channel]: before[channel].map((state, i) =>
                    i === index ? checked : state
                  ),
                }))
                setResult((before) => (before === "saving" ? before : "idle"))
              }}
            />
          </label>
        ))}
      </div>
      <Button
        type="submit"
        aria-busy={pending}
        disabled={pending}
        loading={showLoader}
        className="w-full"
      >
        저장하기
      </Button>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3">
        <span className="text-xs text-muted-foreground">
          시연 설정 · 응답 방식
        </span>
        <Select
          value={mode}
          onValueChange={(value) => setMode(value as Mode)}
          disabled={pending}
        >
          <SelectTrigger size="sm" className="w-28" aria-label="예제 응답">
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper" align="end">
            <SelectItem value="fast">즉시 응답</SelectItem>
            <SelectItem value="slow">1초 대기</SelectItem>
            <SelectItem value="fail">저장 실패</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <p
        role="status"
        className="min-h-5 text-xs leading-5 text-muted-foreground"
      >
        {result === "dirty" &&
          "저장 중에 바꾼 설정이 있어요. 한 번 더 저장해 주세요."}
        {result === "error" && (
          <span className="text-destructive">
            저장하지 못했어요. 다시 시도해 주세요.
          </span>
        )}
        {(result === "idle" || pending) &&
          "예제 설정은 이 브라우저 탭에만 저장돼요."}
      </p>
    </form>
  )
}
