"use client"

import { useId, useRef } from "react"

import { CopyButton } from "../controls/copy-button"
import { Input } from "../controls/input"
import styles from "./copy-button-examples.module.css"
import { Field } from "./field-examples"
import { Specimen } from "./specimen"

const address = "https://smlee.info"
const code =
  "const minutes = 45\nconst rest = 10\n\nconst total = minutes + rest"
const answer =
  "여의나루역에서 물빛광장까지는 걸어서 약 30분이에요. 노을을 보려면 해가 지기 한 시간 전에 출발해 보세요."

function source(name: string, body: string) {
  const isLink = name === "CopyLink"
  return `"use client"

import { ${isLink ? "useId, useRef" : "useRef"} } from "react"
import { CopyButton } from "@/features/smlee-comparison/controls/copy-button"
${
  isLink
    ? `import { Input } from "@/features/smlee-comparison/controls/input"
import { Field } from "@/features/smlee-comparison/components/field-examples"
`
    : ""
}import { PreviewSurface } from "@/features/smlee-comparison/components/specimen"
import styles from "@/features/smlee-comparison/components/copy-button-examples.module.css"

export function ${name}() {
${body}
}`
}

export function CopyButtonPreview() {
  const id = useId()
  const target = useRef<HTMLInputElement>(null)
  return (
    <div className={styles.link}>
      <Field id={id} label="공유 링크">
        <div className={styles.row}>
          <Input id={id} ref={target} value={address} readOnly />
          <CopyButton text={address} label="링크 복사" targetRef={target} />
        </div>
      </Field>
    </div>
  )
}

function CopyCode() {
  const target = useRef<HTMLElement>(null)
  const snippet = source(
    "CopyCode",
    `  const target = useRef<HTMLElement>(null)
  const code = ${JSON.stringify(code)}
  return (
    <PreviewSurface>
      <div className={styles.panel}>
        <div className={styles.header}>
          <span>JavaScript</span>
          <CopyButton text={code} label="코드 복사" targetRef={target} size="icon-sm" />
        </div>
        <pre><code ref={target}>{code}</code></pre>
      </div>
    </PreviewSurface>
  )`
  )
  return (
    <Specimen source={snippet}>
      <div className={styles.panel}>
        <div className={styles.header}>
          <span>JavaScript</span>
          <CopyButton
            text={code}
            label="코드 복사"
            targetRef={target}
            size="icon-sm"
          />
        </div>
        <pre>
          <code ref={target}>{code}</code>
        </pre>
      </div>
    </Specimen>
  )
}

function CopyAnswer() {
  const target = useRef<HTMLParagraphElement>(null)
  const snippet = source(
    "CopyAnswer",
    `  const target = useRef<HTMLParagraphElement>(null)
  const answer = ${JSON.stringify(answer)}
  return (
    <PreviewSurface>
      <div className={styles.panel}>
        <p ref={target}>{answer}</p>
        <div className={styles.actions}>
          <CopyButton text={answer} label="답변 복사" targetRef={target} size="icon-sm" />
        </div>
      </div>
    </PreviewSurface>
  )`
  )
  return (
    <Specimen source={snippet}>
      <div className={styles.panel}>
        <p ref={target}>{answer}</p>
        <div className={styles.actions}>
          <CopyButton
            text={answer}
            label="답변 복사"
            targetRef={target}
            size="icon-sm"
          />
        </div>
      </div>
    </Specimen>
  )
}

export function CopyButtonExamples() {
  return (
    <>
      <section>
        <h2 id="example">링크 복사</h2>
        <p>복사가 끝나면 아이콘이 잠시 체크 표시로 바뀌어요.</p>
        <Specimen
          source={source(
            "CopyLink",
            `  const id = useId()
  const target = useRef<HTMLInputElement>(null)
  const address = "${address}"
  return (
    <PreviewSurface>
      <div className={styles.link}>
        <Field id={id} label="공유 링크">
          <div className={styles.row}>
            <Input id={id} ref={target} value={address} readOnly />
            <CopyButton text={address} label="링크 복사" targetRef={target} />
          </div>
        </Field>
      </div>
    </PreviewSurface>
  )`
          )}
        >
          <CopyButtonPreview />
        </Specimen>
      </section>
      <section>
        <h2 id="usage">코드 복사</h2>
        <p>복사가 차단되면 코드만 선택해 직접 복사할 수 있게 해요.</p>
        <CopyCode />
      </section>
      <section>
        <h2 id="navigation">답변 복사</h2>
        <p>긴 답변은 줄바꿈과 관계없이 원문 그대로 복사해요.</p>
        <CopyAnswer />
      </section>
    </>
  )
}
