"use client"

import {
  useEffect,
  useId,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from "react"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import theme from "../comparison.module.css"
import { Button, Slider, Switch } from "../controls"
import { cn } from "../controls/utils"
import { curves, rhythms, saveDelay } from "../state"
import styles from "./comparison.module.css"
import { buttonSamples } from "./palette"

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
const useForcedColors = preference("(forced-colors: active)")

function ButtonSample({ sample }: { sample: (typeof buttonSamples)[number] }) {
  const [status, setStatus] = useState<"idle" | "saving" | "success">("idle")
  useEffect(() => {
    if (status !== "saving") return
    const timer = window.setTimeout(() => setStatus("success"), saveDelay)
    return () => window.clearTimeout(timer)
  }, [status])

  const title = sample.id + " · " + sample.name
  const colors = [
    ["평소", sample.rest, sample.restRatio],
    ["가리킬 때와 누를 때", sample.pressed, sample.pressedRatio],
  ] as const
  return (
    <section
      className={styles.sample}
      aria-label={title}
      data-sample-id={sample.id}
      style={
        sample.id === "B"
          ? ({ "--sample-ink": sample.rest } as CSSProperties)
          : undefined
      }
    >
      <h2>{title}</h2>
      <Button
        type="button"
        variant="short"
        direction="1"
        status={status}
        aria-label={title + " 저장"}
        onClick={() => setStatus("saving")}
      >
        저장
      </Button>
      <p className={styles.result} role="status" aria-atomic="true">
        {status === "saving"
          ? "저장 중이에요."
          : status === "success"
            ? "저장했어요."
            : ""}
      </p>
      <dl className={styles.ratios}>
        {colors.map(([label, color, ratio]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>
              <strong>{ratio.toFixed(2)}:1</strong>
              <span className={styles.color}>
                <span aria-hidden="true" style={{ backgroundColor: color }} />
                {color}
              </span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

function Baseline() {
  const id = useId()
  const [enabled, setEnabled] = useState(true)
  const [volume, setVolume] = useState(40)
  return (
    <section className={styles.baseline} aria-label="기존 스위치와 음량">
      <div className={styles.setting}>
        <label htmlFor={id}>알림음</label>
        <span aria-hidden="true">{enabled ? "켜짐" : "꺼짐"}</span>
        <Switch
          id={id}
          sample
          direction="1"
          checked={enabled}
          onCheckedChange={setEnabled}
        />
      </div>
      <div className={styles.volume}>
        <span aria-hidden="true">음량</span>
        <Slider
          sample
          direction="1"
          aria-label="음량"
          aria-valuetext={volume + "%"}
          value={[volume]}
          step={5}
          onValueChange={([value]) => setVolume(value)}
        />
        <span>{volume}%</span>
      </div>
      <p>스위치와 음량 막대는 기존 파란색을 유지해요.</p>
    </section>
  )
}

export function ButtonContrastComparison() {
  const reduced = useReducedMotion()
  const forced = useForcedColors()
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
    <div className={theme.root} data-theme="site" data-slot="layout-wide">
      <div className={styles.layout}>
        <div className={cn(styles.back, theme.back)}>
          <Link href="/foundations/compare/standards#colors" prefetch={false}>
            <ArrowLeft size={16} aria-hidden="true" />
            공통 디자인 기준
          </Link>
        </div>
        <header className={styles.heading}>
          <h1>버튼 대비 비교</h1>
          <p>
            밝은 화면에서 두 버튼을 눌러 보세요. 저장은 이 화면에서만 적용돼요.
          </p>
        </header>
        <div
          className={cn(theme.root, styles.surface)}
          data-theme="light"
          data-active="1"
          data-motion-off={reduced}
          data-contrast="false"
        >
          <div data-direction="1" data-reduced={reduced} style={timing}>
            <p className={styles.rule}>
              일반 글자 대비 기준 <strong>4.5:1</strong>
            </p>
            <div className={styles.pair}>
              {buttonSamples.map((sample) => (
                <ButtonSample key={sample.id} sample={sample} />
              ))}
            </div>
            <Baseline />
            {forced && (
              <p>
                기기에서 지정한 색이 표시돼요. 수치는 밝은 화면의 원래 색을
                기준으로 계산했어요.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
