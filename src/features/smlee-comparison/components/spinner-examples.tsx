"use client"

import { useEffect, useState } from "react"
import { Check } from "lucide-react"

import { Button } from "../controls/button"
import { Input } from "../controls/input"
import { Spinner } from "../controls/spinner"
import { ToggleGroup, ToggleGroupItem } from "../controls/toggle-group"
import { Specimen } from "./specimen"
import styles from "./spinner-examples.module.css"

const setup = `"use client"

import { PreviewSurface } from "@/features/smlee-comparison/components/specimen"
import { Spinner } from "@/features/smlee-comparison/controls/spinner"`
const layout =
  'import styles from "@/features/smlee-comparison/components/spinner-examples.module.css"'

export function SpinnerPreview() {
  return <Spinner size="lg" />
}

function Sizes() {
  const [variant, setVariant] = useState<"ring" | "dots">("ring")
  return (
    <Specimen
      source={`${setup}
${layout}

export function Example() {
  return (
    <PreviewSurface>
      <div className={styles.sizes}>
        <Spinner variant="${variant}" size="sm" aria-label="작은 대기 표시" />
        <Spinner variant="${variant}" size="md" aria-label="중간 대기 표시" />
        <Spinner variant="${variant}" size="lg" aria-label="큰 대기 표시" />
      </div>
    </PreviewSurface>
  )
}`}
      tools={
        <ToggleGroup
          type="single"
          value={variant}
          aria-label="대기 표시 모양"
          onValueChange={(next) => {
            if (next === "ring" || next === "dots") setVariant(next)
          }}
        >
          <ToggleGroupItem value="ring">원형</ToggleGroupItem>
          <ToggleGroupItem value="dots">점 세 개</ToggleGroupItem>
        </ToggleGroup>
      }
    >
      <div className={styles.sizes}>
        <Spinner variant={variant} size="sm" aria-label="작은 대기 표시" />
        <Spinner variant={variant} size="md" aria-label="중간 대기 표시" />
        <Spinner variant={variant} size="lg" aria-label="큰 대기 표시" />
      </div>
    </Specimen>
  )
}

const fieldSource = `${setup}
import { useEffect, useState } from "react"
import { Check } from "lucide-react"
import { Input } from "@/features/smlee-comparison/controls/input"
${layout}

export function Example() {
  const [name, setName] = useState("여름 여행")
  const [saved, setSaved] = useState(name)
  useEffect(() => {
    if (!name.trim() || name === saved) return
    const timer = setTimeout(() => setSaved(name), 1100)
    return () => clearTimeout(timer)
  }, [name, saved])
  return (
    <PreviewSurface>
      <div className={styles.field}>
        <Input aria-label="문서 제목" placeholder="문서 제목" value={name}
          onChange={(event) => setName(event.target.value)} />
        {name.trim() && (
          <span className={styles.indicator} aria-live="polite">
            {saved === name ? <Check size={18} aria-label="저장됨" /> :
              <Spinner size="sm" delay={180} aria-label="제목 저장 중" />}
          </span>
        )}
      </div>
    </PreviewSurface>
  )
}`

function AutoSave() {
  const [name, setName] = useState("여름 여행")
  const [saved, setSaved] = useState(name)
  useEffect(() => {
    if (!name.trim() || name === saved) return
    const timer = window.setTimeout(() => setSaved(name), 1100)
    return () => window.clearTimeout(timer)
  }, [name, saved])
  return (
    <Specimen source={fieldSource}>
      <div className={styles.field}>
        <Input
          aria-label="문서 제목"
          placeholder="문서 제목"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        {name.trim() && (
          <span className={styles.indicator} aria-live="polite">
            {saved === name ? (
              <Check size={18} aria-label="저장됨" />
            ) : (
              <Spinner size="sm" delay={180} aria-label="제목 저장 중" />
            )}
          </span>
        )}
      </div>
    </Specimen>
  )
}

const refreshSource = `${setup}
import { useEffect, useState } from "react"
import { Button } from "@/features/smlee-comparison/controls/button"
${layout}

export function Example() {
  const [loading, setLoading] = useState(false)
  const [time, setTime] = useState("14:30")
  useEffect(() => {
    if (!loading) return
    const timer = setTimeout(() => {
      setTime(t => t === "14:30" ? "16:00" : "14:30")
      setLoading(false)
    }, 1400)
    return () => clearTimeout(timer)
  }, [loading])
  return (
    <PreviewSurface>
      <div className={styles.panel}>
        <div className={styles.row}>
          <strong>다음 예약 시간</strong>
          <Button size="sm" variant="weak" aria-disabled={loading}
            onClick={() => setLoading(true)}>새로고침</Button>
        </div>
        <div className={styles.result} aria-live="polite">
          {loading ? <Spinner variant="dots" aria-label="예약 시간 조회 중" /> :
            <time>{time}</time>}
        </div>
      </div>
    </PreviewSurface>
  )
}`

function Availability() {
  const [loading, setLoading] = useState(false)
  const [time, setTime] = useState("14:30")
  useEffect(() => {
    if (!loading) return
    const timer = window.setTimeout(() => {
      setTime((t) => (t === "14:30" ? "16:00" : "14:30"))
      setLoading(false)
    }, 1400)
    return () => window.clearTimeout(timer)
  }, [loading])
  return (
    <Specimen source={refreshSource}>
      <div className={styles.panel}>
        <div className={styles.row}>
          <strong>다음 예약 시간</strong>
          <Button
            size="sm"
            variant="weak"
            aria-disabled={loading}
            onClick={() => setLoading(true)}
          >
            새로고침
          </Button>
        </div>
        <div className={styles.result} aria-live="polite">
          {loading ? (
            <Spinner variant="dots" aria-label="예약 시간 조회 중" />
          ) : (
            <time>{time}</time>
          )}
        </div>
      </div>
    </Specimen>
  )
}
export function SpinnerExamples() {
  return (
    <>
      <section>
        <h2 id="example">모양과 크기</h2>
        <Sizes />
      </section>
      <section>
        <h2 id="usage">입력 중 자동 저장</h2>
        <p>제목을 바꿔 보세요. 저장이 금방 끝나면 대기 표시를 건너뛰어요.</p>
        <AutoSave />
      </section>
      <section>
        <h2 id="navigation">결과만 새로고침</h2>
        <p>새로고침을 누르면 예약 시간이 들어갈 자리에서만 점이 움직여요.</p>
        <Availability />
      </section>
    </>
  )
}
