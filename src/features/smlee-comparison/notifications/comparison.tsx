"use client"

import { useId, useSyncExternalStore, type CSSProperties } from "react"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import theme from "../comparison.module.css"
import { Button, Switch, ToggleGroup, ToggleGroupItem } from "../controls"
import { cn } from "../controls/utils"
import { Segment } from "../segment/toggle-group"
import { curves, rhythms } from "../state"
import styles from "./comparison.module.css"
import { channels, topics, useNotifications } from "./use-notifications"

function preference(query: string) {
  function subscribe(onChange: () => void) {
    const media = window.matchMedia(query)
    media.addEventListener("change", onChange)
    return () => media.removeEventListener("change", onChange)
  }
  return () =>
    useSyncExternalStore(
      subscribe,
      () => window.matchMedia(query).matches,
      () => false
    )
}

const useReducedMotion = preference("(prefers-reduced-motion: reduce)")
const useHighContrast = preference("(prefers-contrast: more)")
// Firefox can restore a button's disabled state from the previous page load.
const freshButton = { autoComplete: "off" }
const feedback = {
  idle: "",
  saving: "저장하고 있어요.",
  success: "알림 설정을 저장했어요.",
  error: "저장하지 못했어요. 다시 저장해 주세요.",
}

export function NotificationComparison() {
  const {
    channel,
    setChannel,
    draft,
    saved,
    changed,
    status,
    busy,
    retryExample,
    setRetryExample,
    toggle,
    undo,
    save,
  } = useNotifications()
  const id = useId()
  const reduced = useReducedMotion()
  const contrast = useHighContrast()
  const edited = channels.filter((name) =>
    topics.some((topic) => draft[name][topic] !== saved[name][topic])
  )
  const scope = edited.length === 1 ? edited[0] : "전체"
  const rhythm = rhythms["1"]
  const timing = {
    "--press-ms": (reduced ? 0 : rhythm.press) + "ms",
    "--release-ms": (reduced ? 0 : rhythm.release) + "ms",
    "--curve": curves[rhythm.curve],
    "--switch-ms": reduced ? "0ms" : "400ms",
    "--switch-color-ms": reduced ? "0ms" : "300ms",
    "--switch-curve": curves["3"],
    "--scale": 0.96,
  } as CSSProperties

  return (
    <div
      data-slot="layout-wide"
      data-theme="site"
      data-active="1"
      data-contrast={contrast}
      data-motion-off={reduced}
      className={theme.root}
    >
      <div className={styles.layout}>
        <div className={cn(styles.back, theme.back)}>
          <Link href="/foundations/compare/segment" prefetch={false}>
            <ArrowLeft size={16} aria-hidden="true" />
            분할 선택
          </Link>
        </div>
        <header className={styles.heading}>
          <div>
            <h1>알림 설정</h1>
            <p>
              채널을 바꿔도 변경 내용이 남아요. 저장은 이 화면에서만 적용돼요.
            </p>
          </div>
          <ToggleGroup
            type="single"
            data-kind="view"
            aria-label="저장 예시"
            value={retryExample ? "fail" : "normal"}
            disabled={busy}
            onValueChange={(value) => {
              if (value) setRetryExample(value === "fail")
            }}
          >
            <ToggleGroupItem value="normal">정상 저장</ToggleGroupItem>
            <ToggleGroupItem value="fail">실패 후 재시도</ToggleGroupItem>
          </ToggleGroup>
        </header>
        <section
          className={styles.stage}
          aria-label="받을 알림"
          data-direction="1"
          data-reduced={reduced}
          style={timing}
        >
          <div className={styles.sample}>
            <Segment
              label="알림 채널"
              options={channels}
              value={channel}
              onChange={setChannel}
              disabled={busy}
            />
            <div className={styles.rows}>
              {topics.map((topic, index) => {
                const checked = draft[channel][topic]
                const previous = saved[channel][topic]
                const control = id + "-" + index
                return (
                  <div className={styles.row} key={channel + topic}>
                    <div className={styles.details}>
                      <label htmlFor={control}>{topic}</label>
                      <span
                        className={styles.previous}
                        aria-hidden={previous === checked}
                      >
                        저장 전 {previous ? "켜짐" : "꺼짐"}
                      </span>
                    </div>
                    <Switch
                      id={control}
                      aria-label={topic + " · " + channel}
                      sample
                      direction="1"
                      checked={checked}
                      disabled={busy}
                      onCheckedChange={(enabled) => toggle(topic, enabled)}
                    />
                  </div>
                )
              })}
            </div>
            <div className={styles.actions}>
              <output aria-atomic="true">
                <span>{scope}</span> {changed}개 변경
              </output>
              <Button
                {...freshButton}
                type="button"
                disabled={!changed || busy}
                onClick={undo}
              >
                되돌리기
              </Button>
              <Button
                {...freshButton}
                type="button"
                variant="long"
                direction="1"
                status={status}
                disabled={!changed && status === "idle"}
                aria-disabled={busy || !changed || undefined}
                onClick={save}
              >
                {status === "error" ? "다시 저장" : "저장"}
              </Button>
            </div>
            <p
              className={styles.feedback}
              role="status"
              aria-atomic="true"
              data-error={status === "error"}
            >
              {feedback[status]}
            </p>
          </div>
        </section>
      </div>
    </div>
  )
}
