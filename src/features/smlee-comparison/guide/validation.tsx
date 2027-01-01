"use client"

import { useId, useLayoutEffect, useRef, useState } from "react"

import { Button } from "../controls/button"
import { Input } from "../controls/input"
import { useAppearance } from "./article-tools"
import common from "./article.module.css"
import styles from "./validation.module.css"

function Reservation() {
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const change = useRef<HTMLButtonElement>(null)
  const [value, setValue] = useState("5")
  const [error, setError] = useState("")
  const [confirmed, setConfirmed] = useState(false)
  const restoreFocus = useRef(false)

  useLayoutEffect(() => {
    if (!restoreFocus.current) return
    restoreFocus.current = false
    if (confirmed) change.current?.focus()
    else input.current?.focus()
  }, [confirmed, error])

  function submit() {
    const count = value.trim()
    const message = !count
      ? "예약 인원을 입력해 주세요."
      : !/^\d+$/.test(count) || Number(count) < 1
        ? "1명 이상을 숫자로 입력해 주세요."
        : Number(count) > 4
          ? "인원을 4명 이하로 줄여 주세요."
          : ""
    if (message && message === error) {
      input.current?.focus()
      return
    }
    restoreFocus.current = true
    setError(message)
    if (!message) {
      setValue(String(Number(count)))
      setConfirmed(true)
    }
  }

  if (confirmed) {
    return (
      <div className={styles.summary}>
        <span>
          예약 인원 <strong>{value}명</strong>
        </span>
        <Button
          ref={change}
          type="button"
          size="md"
          variant="weak"
          color="dark"
          onClick={() => {
            restoreFocus.current = true
            setConfirmed(false)
          }}
        >
          인원 변경
        </Button>
      </div>
    )
  }
  return (
    <form
      className={styles.form}
      onSubmit={(event) => {
        event.preventDefault()
        submit()
      }}
    >
      <div className={styles.label}>
        <label htmlFor={id}>예약 인원</label>
        <span id={id + "-limit"}>최대 4명</span>
      </div>
      <Input
        id={id}
        ref={input}
        inputMode="numeric"
        autoComplete="off"
        aria-required
        aria-invalid={!!error}
        aria-describedby={id + (error ? "-error" : "-limit")}
        value={value}
        onChange={(event) => {
          setValue(event.currentTarget.value)
          setError("")
        }}
      />
      <Button type="submit" variant="fill" color="dark" size="md">
        확인
      </Button>
      {error && (
        <p id={id + "-error"} role="alert" className={styles.error}>
          {error}
        </p>
      )}
    </form>
  )
}

export function ValidationArticle() {
  const { contrast, style } = useAppearance()
  return (
    <div
      className={common.article}
      style={contrast ? style : undefined}
      data-contrast={contrast}
    >
      <section>
        <h2 id="example">입력값 확인하기</h2>
        <p>
          ‘확인’을 눌러 보세요. 입력한 5명은 그대로 두고, 입력칸 아래에 고칠
          방법을 알려줘요.
        </p>
        <div className={common.demo} data-direction="1">
          <Reservation />
        </div>
      </section>
      <section>
        <h2 id="rules">안내하는 시점</h2>
        <dl className={common.rules}>
          <div>
            <dt>입력 전</dt>
            <dd>인원 제한이나 파일 용량처럼 미리 알아야 할 조건을 보여줘요.</dd>
          </div>
          <div>
            <dt>입력 중</dt>
            <dd>
              글자 수는 바로 보여주고, 날짜처럼 끝까지 입력해야 알 수 있는
              오류는 확정할 때 알려줘요.
            </dd>
          </div>
          <div>
            <dt>확인 후</dt>
            <dd>
              고칠 항목에 초점을 옮기고, 바꿔야 할 값과 허용 범위를 안내해요.
            </dd>
          </div>
        </dl>
      </section>
      <section>
        <h2 id="check">다시 시도하기</h2>
        <p>
          파일 하나가 용량을 초과해도 나머지 파일은 그대로 둬요. 해당 파일 옆에
          제한을 알려주고 그 파일만 바꿀 수 있게 해요.
        </p>
      </section>
    </div>
  )
}
