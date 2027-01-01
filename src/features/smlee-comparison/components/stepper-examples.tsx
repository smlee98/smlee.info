"use client"

import { useId, useState } from "react"

import { Input } from "../controls/input"
import { Stepper } from "../controls/stepper"
import { Specimen } from "./specimen"
import styles from "./stepper-examples.module.css"

export function StepperPreview() {
  return (
    <Stepper
      compact
      label="신청 단계"
      steps={[
        { label: "신청", content: "독서 모임" },
        { label: "확인", content: "토요일 오전 10시" },
        { label: "완료", content: "신청 정보 확인" },
      ]}
      summary="신청을 마쳤어요."
    />
  )
}

const examples = {
  signup: {
    label: "모임 신청",
    labels: ["이름", "모임"],
    initial: ["이승민", "독서 모임"],
  },
  editing: {
    label: "예약 변경",
    labels: ["장소", "시간"],
    initial: ["도서관", "오전 10시"],
  },
  required: {
    label: "방문 신청",
    labels: ["이름", "방문일"],
    initial: ["", "토요일"],
  },
}

function FormExample({ kind }: { kind: keyof typeof examples }) {
  const { label, labels, initial } = examples[kind]
  const [values, setValues] = useState(initial)
  const id = useId()
  const summary = (
    <dl className={styles.summary}>
      {labels.map((name, index) => (
        <div key={name}>
          <dt>{name}</dt>
          <dd>{values[index]}</dd>
        </div>
      ))}
    </dl>
  )
  const steps = labels.map((name, index) => ({
    label: name,
    ready: !!values[index].trim(),
    hideHeading: true,
    content: (
      <div className={styles.field}>
        <label htmlFor={id + index}>{name} 입력</label>
        <Input
          id={id + index}
          aria-describedby={
            values[index].trim() ? undefined : id + index + "-hint"
          }
          value={values[index]}
          autoComplete="off"
          required
          onChange={(event) => {
            const value = event.target.value
            setValues((current) =>
              current.map((item, i) => (i === index ? value : item))
            )
          }}
        />
        {!values[index].trim() && (
          <span id={id + index + "-hint"}>
            다음 단계로 가려면 입력해 주세요.
          </span>
        )}
      </div>
    ),
  }))
  const source = `"use client"

import { useId, useState } from "react"
import { Input } from "@/features/smlee-comparison/controls/input"
import { Stepper } from "@/features/smlee-comparison/controls/stepper"
import { PreviewSurface } from "@/features/smlee-comparison/components/specimen"
import styles from "@/features/smlee-comparison/components/stepper-examples.module.css"

export function StepperExample() {
  const labels = ${JSON.stringify(labels)}
  const initial = ${JSON.stringify(initial)}
  const [values, setValues] = useState(${JSON.stringify(values)})
  const id = useId()
  const summary = (
    <dl className={styles.summary}>
      {labels.map((name, index) => (
        <div key={name}><dt>{name}</dt><dd>{values[index]}</dd></div>
      ))}
    </dl>
  )
  const steps = labels.map((name, index) => ({
    label: name,
    ready: !!values[index].trim(),
    hideHeading: true,
    content: (
      <div className={styles.field}>
        <label htmlFor={id + index}>{name} 입력</label>
        <Input id={id + index} aria-describedby={values[index].trim() ? undefined : id + index + "-hint"}
          value={values[index]} autoComplete="off" required
          onChange={(event) => {
            const value = event.target.value
            setValues((current) => current.map((item, i) => i === index ? value : item))
          }} />
        {!values[index].trim() && (
          <span id={id + index + "-hint"}>다음 단계로 가려면 입력해 주세요.</span>
        )}
      </div>
    ),
  }))
  return (
    <PreviewSurface>
      <Stepper label="${label}"
        steps={[...steps, { label: "확인", content: summary }]}
        summary={summary} onReset={() => setValues(initial)} />
    </PreviewSurface>
  )
}`
  return (
    <Specimen source={source}>
      <Stepper
        label={label}
        steps={[...steps, { label: "확인", content: summary }]}
        summary={summary}
        onReset={() => setValues(initial)}
      />
    </Specimen>
  )
}

export function StepperExamples() {
  return (
    <>
      <section>
        <h2 id="example">단계별 진행</h2>
        <p>
          이름과 모임을 확인하고 다음 단계로 넘어가요. 완료한 단계에는 체크가
          표시돼요.
        </p>
        <FormExample kind="signup" />
      </section>
      <section>
        <h2 id="usage">이전 단계 수정</h2>
        <p>
          확인 단계에서 장소를 눌러 수정해 보세요. 다시 확인으로 돌아와도 시간은
          그대로 남아요.
        </p>
        <FormExample kind="editing" />
      </section>
      <section>
        <h2 id="disabled">이동할 수 없는 단계</h2>
        <p>
          이름이 비어 있으면 다음 단계로 이동할 수 없어요. 이름을 입력하면 다음
          버튼을 사용할 수 있어요.
        </p>
        <FormExample kind="required" />
      </section>
    </>
  )
}
