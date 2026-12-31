"use client"

import { useRef, useState } from "react"

import { Button } from "../controls"
import { Rating } from "../controls/rating"
import styles from "./rating-examples.module.css"
import { Specimen } from "./specimen"

const labels = [
  "거의 안 들렸어요",
  "소리가 희미했어요",
  "대부분 끊겼어요",
  "자주 끊겼어요",
  "중간중간 끊겼어요",
  "가끔 끊겼어요",
  "대체로 잘 들렸어요",
  "잘 들렸어요",
  "또렷하게 들렸어요",
  "아주 선명했어요",
]

const base = "@/features/smlee-comparison"

export function RatingPreview() {
  const [score, setScore] = useState(3.5)
  return (
    <Rating label="소리 선명도" value={score} onChange={setScore} compact />
  )
}

function Evaluation({ reset = false }: { reset?: boolean }) {
  const [score, setScore] = useState(reset ? 0 : 3.5)
  const controls = useRef<HTMLDivElement>(null)
  const question = reset ? "수업은 어땠나요?" : "소리가 얼마나 선명했나요?"
  function clear() {
    setScore(0)
    controls.current
      ?.querySelector<HTMLButtonElement>('[role="radio"]')
      ?.focus()
  }
  const code = `"use client"

import { ${reset ? "useRef, " : ""}useState } from "react"
import { Rating } from "${base}/controls/rating"
import { PreviewSurface } from "${base}/components/specimen"
import styles from "${base}/components/rating-examples.module.css"${reset ? '\nimport { Button } from "' + base + '/controls"' : ""}

export function Evaluation() {
  const [score, setScore] = useState(${score})
  const question = "${question}"${
    reset
      ? `
  const controls = useRef<HTMLDivElement>(null)
  function clear() {
    setScore(0)
    controls.current?.querySelector<HTMLButtonElement>('[role="radio"]')?.focus()
  }`
      : "\n  const labels = " + JSON.stringify(labels)
  }
  return (
    <PreviewSurface>
      <div className={styles.evaluation}${reset ? " ref={controls}" : ""}>
        <strong>{question}</strong>
        <Rating label={question} value={score} onChange={setScore}${reset ? "" : " labels={labels}"} />${
          reset
            ? `
        <Button type="button" size="sm" variant="weak" color="dark"
          aria-disabled={score === 0} onClick={clear}>
          초기화
        </Button>`
            : ""
        }
      </div>
    </PreviewSurface>
  )
}`

  return (
    <Specimen source={code}>
      <div className={styles.evaluation} ref={controls}>
        <strong>{question}</strong>
        <Rating
          label={question}
          value={score}
          onChange={setScore}
          labels={reset ? undefined : labels}
        />
        {reset && (
          <Button
            type="button"
            size="sm"
            variant="weak"
            color="dark"
            aria-disabled={score === 0}
            onClick={clear}
          >
            초기화
          </Button>
        )}
      </div>
    </Specimen>
  )
}

const averageCode = `"use client"

import { Rating } from "${base}/controls/rating"
import { PreviewSurface } from "${base}/components/specimen"
import styles from "${base}/components/rating-examples.module.css"

export function Average() {
  return (
    <PreviewSurface>
      <div className={styles.evaluation}>
        <strong>온라인 피아노 수업</strong>
        <Rating label="수강생 평균" value={4.2} count={18} readOnly />
      </div>
    </PreviewSurface>
  )
}`

export function RatingExamples() {
  return (
    <>
      <section>
        <h2 id="example">별점 선택</h2>
        <p>
          네 번째 별의 왼쪽을 누르면 3.5점, 오른쪽을 누르면 4점이에요. 별을
          가리키기만 하면 윤곽만 바뀌고 선택한 점수는 그대로예요.
        </p>
        <Evaluation />
      </section>
      <section>
        <h2 id="usage">평균 별점</h2>
        <p>
          수강생 18명의 평균은 4.2점이에요. 마지막 별의 왼쪽 20%까지 채워져요.
        </p>
        <Specimen source={averageCode}>
          <div className={styles.evaluation}>
            <strong>온라인 피아노 수업</strong>
            <Rating label="수강생 평균" value={4.2} count={18} readOnly />
          </div>
        </Specimen>
      </section>
      <section>
        <h2 id="navigation">다시 평가하기</h2>
        <p>
          별점을 고른 뒤 ‘초기화’를 누르면 선택이 지워져요. 다른 점수를 다시
          고를 수 있어요.
        </p>
        <Evaluation reset />
      </section>
    </>
  )
}
