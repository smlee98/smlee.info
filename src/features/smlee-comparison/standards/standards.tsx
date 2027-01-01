"use client"

import {
  useId,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from "react"
import Link from "next/link"
import { ArrowLeft, ArrowUpRight } from "lucide-react"
import { useTheme } from "next-themes"

import theme from "../comparison.module.css"
import { Switch, ToggleGroup, ToggleGroupItem } from "../controls"
import { cn } from "../controls/utils"
import { curves, rhythms } from "../state"
import { Colors } from "./colors"
import { Motion } from "./motion"
import styles from "./standards.module.css"

const sections = [
  ["colors", "색과 대비"],
  ["type", "글자"],
  ["space", "간격과 형태"],
  ["motion", "움직임과 표면"],
] as const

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

function Typography() {
  return (
    <>
      <p>
        모든 글자에 Wanted Sans를 써요. 자간은 제목이 −0.4px, 나머지는
        −0.3px이에요. 수치는 글자 크기/줄 높이 · 굵기 순서예요.
      </p>
      <dl className={styles.type}>
        <div>
          <dt>제목</dt>
          <dd className={styles.title}>알림 설정</dd>
          <dd>18/26px · 650</dd>
        </div>
        <div>
          <dt>버튼</dt>
          <dd className={styles.action}>알림 설정 저장하기</dd>
          <dd>16/24px · 600</dd>
        </div>
        <div>
          <dt>항목 이름</dt>
          <dd className={styles.label}>마감 알림</dd>
          <dd>16/24px · 500</dd>
        </div>
        <div>
          <dt>분할 선택</dt>
          <dd className={styles.segment}>
            <span>최근 7일</span>
            <strong>최근 30일</strong>
          </dd>
          <dd>15/20px · 500 → 650</dd>
        </div>
        <div>
          <dt>본문</dt>
          <dd className={styles.body}>채널을 바꿔도 변경 내용이 남아요.</dd>
          <dd>14/20px · 450</dd>
        </div>
        <div>
          <dt>숫자</dt>
          <dd>음량 40%</dd>
          <dd>14/20px · 500</dd>
        </div>
        <div>
          <dt>보조 설명</dt>
          <dd className={styles.caption}>저장 전 꺼짐</dd>
          <dd>13/20px · 500</dd>
        </div>
      </dl>
      <p>
        분할 선택에서는 고른 항목만 굵게 보여요. 음량은 최소 40px 너비를
        확보하고 오른쪽에 맞춰요.
      </p>
    </>
  )
}

function Spacing() {
  const [enabled, setEnabled] = useState(true)
  return (
    <div className={styles.shapes}>
      <figure>
        <div className={styles.buttons} aria-hidden="true">
          <span />
          <span />
        </div>
        <figcaption>
          <h3>버튼 사이 12px</h3>
          <p>짧은 버튼은 112×56px이고 모서리 반경은 14px이에요.</p>
        </figcaption>
      </figure>
      <figure>
        <div className={styles.touch}>
          <Switch
            sample
            direction="1"
            aria-label="스위치 조작 영역"
            checked={enabled}
            onCheckedChange={setEnabled}
          />
        </div>
        <figcaption>
          <h3>스위치 조작 영역 63×44px</h3>
          <p>높이 28px인 몸통 위아래로 8px씩 더 눌러도 반응해요.</p>
        </figcaption>
      </figure>
    </div>
  )
}

export function Standards() {
  const [appearance, setAppearance] = useState("site")
  const [lessMotion, setLessMotion] = useState(false)
  const { resolvedTheme } = useTheme()
  const contrast = useHighContrast()
  const deviceReduced = useReducedMotion()
  const reduced = deviceReduced || lessMotion
  const dark = (appearance === "site" ? resolvedTheme : appearance) === "dark"
  const id = useId()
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
      data-theme={appearance}
      data-active="1"
      data-contrast={contrast}
      data-motion-off={reduced}
      className={theme.root}
    >
      <div
        className={styles.layout}
        data-direction="1"
        data-reduced={reduced}
        style={timing}
      >
        <div className={cn(styles.back, theme.back)}>
          <Link href="/foundations/compare" prefetch={false}>
            <ArrowLeft size={16} aria-hidden="true" />
            인터랙션 비교
          </Link>
        </div>
        <header className={styles.heading}>
          <h1>공통 디자인 기준</h1>
          <nav aria-label="기준별 바로가기" className={styles.nav}>
            {sections.map(([key, name]) => (
              <a key={key} href={"#" + key}>
                {name}
              </a>
            ))}
          </nav>
        </header>
        <div className={styles.settings}>
          <ToggleGroup
            type="single"
            data-kind="view"
            value={appearance}
            aria-label="화면 밝기"
            onValueChange={(value) => {
              if (value) setAppearance(value)
            }}
          >
            <ToggleGroupItem value="site">사이트</ToggleGroupItem>
            <ToggleGroupItem value="light">밝은 화면</ToggleGroupItem>
            <ToggleGroupItem value="dark">어두운 화면</ToggleGroupItem>
          </ToggleGroup>
          <div className={styles.preferences}>
            <label htmlFor={id + "motion"}>동작 줄이기</label>
            <Switch
              sample
              direction="1"
              id={id + "motion"}
              checked={reduced}
              disabled={deviceReduced}
              onCheckedChange={setLessMotion}
            />
          </div>
        </div>
        {deviceReduced && <p>기기에서 동작 줄이기를 사용하고 있어요.</p>}
        <section
          id="colors"
          aria-labelledby="colors-heading"
          className={styles.section}
        >
          <div className={styles.sectionHead}>
            <h2 id="colors-heading">색과 대비</h2>
            <Link href="/foundations/compare/button-contrast" prefetch={false}>
              버튼 대비 비교 <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </div>
          <Colors contrast={contrast} dark={dark} />
        </section>
        <section
          id="type"
          aria-labelledby="type-heading"
          className={styles.section}
        >
          <div className={styles.sectionHead}>
            <h2 id="type-heading">글자</h2>
            <Link href="/foundations/compare/notifications" prefetch={false}>
              알림 설정 보기 <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </div>
          <Typography />
        </section>
        <section
          id="space"
          aria-labelledby="space-heading"
          className={styles.section}
        >
          <div className={styles.sectionHead}>
            <h2 id="space-heading">간격과 형태</h2>
            <Link href="/foundations/compare" prefetch={false}>
              기본형 보기 <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </div>
          <Spacing />
        </section>
        <section
          id="motion"
          aria-labelledby="motion-heading"
          className={styles.section}
        >
          <h2 id="motion-heading">움직임과 표면</h2>
          <Motion reduced={reduced} />
          <div className={styles.links}>
            <Link href="/foundations/compare/segment" prefetch={false}>
              분할 선택 보기 <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
            <Link href="/foundations/compare/bottom-tab" prefetch={false}>
              하단 탭 보기 <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  )
}
